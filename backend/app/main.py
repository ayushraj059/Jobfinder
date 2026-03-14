from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime
import uvicorn
import os

from app.config import config
from app.services.job_api_service import JobAPIService
from app.services.recommendation_engine import RecommendationEngine
from app.models.job import JobModel, SearchHistoryModel
from pymongo import MongoClient
from app.services.cache_service import CacheService
from app.routes import resume
from app.routes import jobs_search

# Initialize FastAPI app
app = FastAPI(
    title=config.API_TITLE,
    version=config.API_VERSION,
    docs_url="/api/docs",
    redoc_url="/api/redoc"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection
try:
    mongodb_client = MongoClient(config.MONGODB_URL, serverSelectionTimeoutMS=5000)
    db = mongodb_client[config.DATABASE_NAME]
    jobs_collection = db["jobs"]
    search_history_collection = db["search_history"]
    print("Connected to MongoDB")
except Exception as e:
    print(f"Failed to connect to MongoDB: {e}")
    # We might continue without DB for some features if needed, but here we assume it works
    jobs_collection = None
    search_history_collection = None

# Services
job_api_service = JobAPIService()
recommendation_engine = RecommendationEngine()

# Request/Response models
class SearchRequest(BaseModel):
    query: str
    location: Optional[str] = None
    skills: Optional[List[str]] = None
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None
    
class JobResponse(BaseModel):
    jobs: List[dict]
    total: int
    page: int
    query: str

class RecommendationRequest(BaseModel):
    skills: List[str]
    preferred_location: Optional[str] = None
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None


def clean_skill_list(skills: Optional[List[str]]) -> List[str]:
    seen = set()
    cleaned = []
    for skill in skills or []:
        if not skill:
            continue
        normalized = skill.strip().lower()
        if not normalized:
            continue
        if normalized in seen:
            continue
        seen.add(normalized)
        cleaned.append(normalized)
    return cleaned


def build_skill_query(skills: List[str]) -> str:
    if not skills:
        return "software developer"
    top_terms = skills[:8]
    return f"{' '.join(top_terms)} developer"

# API Routes
@app.get("/")
async def root():
    return {"message": "Welcome to Smart JobFinder API", "version": config.API_VERSION}

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow()}

app.include_router(resume.router, prefix="/api/resume", tags=["Resume"])
app.include_router(jobs_search.router, prefix="/api/jobs", tags=["Jobs"])


class AnalyzeResumeRequest(BaseModel):
    resumeData: Optional[dict] = None
    extractedSkills: Optional[List[str]] = None
    location: Optional[str] = None

@app.post("/api/search", response_model=JobResponse)
async def search_jobs(request: SearchRequest):
    """Search for jobs based on query and filters"""
    try:
        smart_query = request.query or "software developer"
        if request.skills:
            trimmed_skills = [skill.strip() for skill in request.skills if skill and skill.strip()]
            if trimmed_skills:
                smart_query = f"{smart_query} {' '.join(trimmed_skills[:8])}"

        # Fetch jobs from external API
        jobs = await job_api_service.get_jobs(smart_query, request.location or "")
        
        if not jobs:
            return JobResponse(jobs=[], total=0, page=1, query=request.query)
        
        # Save search history if DB is available
        if search_history_collection is not None:
            search_history = SearchHistoryModel(
                query=request.query,
                location=request.location,
                skills=request.skills or [],
                results_count=len(jobs)
            )
            try:
                search_history_collection.insert_one(search_history.dict(by_alias=True))
            except Exception as e:
                print(f"Error saving history: {e}")
        
        # Apply filters
        filtered_jobs = jobs
        
        # Salary filter
        if request.salary_min is not None or request.salary_max is not None:
            filtered_jobs = []
            for job in jobs:
                j_min = job.get("salary_min")
                j_max = job.get("salary_max")
                # Normalize None to handle comparison
                if j_min is None: j_min = 0.0
                if j_max is None: j_max = float('inf')
                
                req_min = request.salary_min if request.salary_min is not None else 0.0
                req_max = request.salary_max if request.salary_max is not None else float('inf')
                
                if j_max >= req_min and j_min <= req_max:
                    filtered_jobs.append(job)
        
        # Save jobs to database if available
        if jobs_collection is not None:
            for job in filtered_jobs:
                try:
                    existing_job = jobs_collection.find_one({"external_id": job["external_id"]})
                    if not existing_job:
                        job_model = JobModel(**job)
                        jobs_collection.insert_one(job_model.dict(by_alias=True))
                except Exception as e:
                    print(f"Error saving job: {e}")

        # Provide stable frontend identifier even when DB _id is unavailable.
        for job in filtered_jobs:
            if "id" not in job or not job.get("id"):
                job["id"] = job.get("_id") or job.get("external_id")
        
        return JobResponse(
            jobs=filtered_jobs,
            total=len(filtered_jobs),
            page=1,
            query=smart_query
        )
        
    except Exception as e:
        print(f"Search API Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/analyze-resume")
async def analyze_resume_and_search(request: AnalyzeResumeRequest):
    """
    Compatibility endpoint mirroring the requested analyze-resume flow:
    - uses extracted skills to build a smart query
    - fetches jobs from JSearch
    - returns jobs with direct apply link statistics
    """
    try:
        user_skills = request.extractedSkills or []
        cleaned_skills = clean_skill_list(user_skills)

        search_query = build_skill_query(cleaned_skills)
        jobs = await job_api_service.get_jobs(search_query, request.location or "")

        filtered_jobs = []
        for job in jobs:
            description = (job.get("description") or "").lower()
            required_skills = [skill.lower() for skill in (job.get("required_skills") or [])]
            matches = [
                skill for skill in cleaned_skills
                if skill.lower() in description
                or any(skill.lower() in required for required in required_skills)
            ]
            if not cleaned_skills or matches:
                filtered_jobs.append(job)

        print(
            "[Analyze Resume]",
            {
                "skills_count": len(cleaned_skills),
                "search_query": search_query,
                "total_jobs": len(jobs),
                "filtered_jobs": len(filtered_jobs),
                "jobs_with_direct_links": sum(
                    1 for job in filtered_jobs if job.get("direct_apply_url")
                ),
            },
        )

        return {
            "success": True,
            "analysis": {
                "skillsFound": cleaned_skills,
                "jobMatches": len(filtered_jobs),
            },
            "jobs": filtered_jobs,
            "stats": {
                "withDirectLinks": sum(
                    1 for job in filtered_jobs if job.get("direct_apply_url")
                ),
                "withMultipleOptions": sum(
                    1 for job in filtered_jobs if len(job.get("apply_options", [])) > 1
                ),
            },
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))

@app.post("/api/recommendations")
async def get_recommendations(request: RecommendationRequest):
    """Get personalized job recommendations based on skills - ALWAYS returns jobs"""
    try:
        user_skills = clean_skill_list(request.skills)
        location = request.preferred_location or ""

        base_query = build_skill_query(user_skills)
        fallback_query = "software developer"

        primary_jobs = await job_api_service.get_jobs(query=base_query, location=location)
        fallback_jobs = []
        if base_query.lower() != fallback_query:
            fallback_jobs = await job_api_service.get_jobs(query=fallback_query, location=location)

        # Merge and deduplicate by external_id so ranking sees a richer but stable pool.
        unique_jobs = {}
        for job in (primary_jobs + fallback_jobs):
            key = job.get("external_id") or job.get("id") or f"{job.get('title')}|{job.get('company')}|{job.get('location')}"
            if key not in unique_jobs:
                unique_jobs[key] = job
        jobs = list(unique_jobs.values())

        # Get recommendations with skill matching
        recommended_jobs = recommendation_engine.rank_jobs(
            jobs=jobs,
            user_skills=user_skills,
            preferred_location=location,
            salary_range=(request.salary_min, request.salary_max) if request.salary_min or request.salary_max else None,
            search_query=base_query if user_skills else None,
            filter_by_skills=bool(user_skills),
        )
        
        # Get skill gap analysis
        skill_analysis = recommendation_engine.get_skill_gap_analysis(
            user_skills=user_skills,
            jobs=recommended_jobs
        )
        
        return {
            "success": True,
            "recommendations": recommended_jobs[:50],  # Top 50 recommendations
            "total": len(recommended_jobs),
            "analysis": {
                "user_skills": user_skills,
                "skills_detected": len(user_skills) > 0,
                "skill_analysis": skill_analysis,
                "message": get_recommendation_message(len(recommended_jobs), user_skills),
                "search_query_used": base_query,
            }
        }
        
    except Exception as e:
        # Even on error, return some jobs
        print(f"Recommendations error: {str(e)}")
        
        # Try to get any jobs
        try:
            fallback_jobs = await job_api_service.get_jobs()
            return {
                "success": True,
                "recommendations": fallback_jobs[:20],
                "total": len(fallback_jobs),
                "analysis": {
                    "user_skills": request.skills or [],
                    "skills_detected": False,
                    "message": "Showing general job listings. Add skills for personalized matches."
                }
            }
        except:
            return {
                "success": False,
                "recommendations": [],
                "total": 0,
                "analysis": {
                    "message": "Unable to fetch jobs at the moment. Please try again later."
                }
            }

def get_recommendation_message(job_count: int, skills: List[str]) -> str:
    """Generate appropriate message based on results"""
    if job_count == 0:
        return "No jobs found matching your criteria. Try broadening your search."
    
    if not skills:
        return f"Found {job_count} jobs. Add your skills to get personalized matches!"
    
    if job_count < 5:
        return f"Found {job_count} jobs. Consider adding more skills to see more matches."
    
    if job_count > 20:
        return f"Found {job_count} relevant jobs based on your skills!"
    
    return f"Found {job_count} jobs matching your profile."

@app.get("/api/jobs/{job_id}")
async def get_job_details(job_id: str):
    """Get detailed information about a specific job"""
    try:
        from bson.objectid import ObjectId
        
        if jobs_collection is None:
             raise HTTPException(status_code=503, detail="Database unavailable")

        # Try searching by _id first, then external_id
        try:
            job = jobs_collection.find_one({"_id": ObjectId(job_id)})
        except:
            job = jobs_collection.find_one({"external_id": job_id})
            
        if job:
            job["_id"] = str(job["_id"])
            return job
        
        raise HTTPException(status_code=404, detail="Job not found")
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/search/history")
async def get_search_history(limit: int = Query(10, ge=1, le=50)):
    """Get user search history"""
    try:
        if search_history_collection is None:
            return {"history": []}
            
        history = list(search_history_collection
                      .find()
                      .sort("searched_at", -1)
                      .limit(limit))
        
        for item in history:
            item["_id"] = str(item["_id"])
        
        return {"history": history}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
