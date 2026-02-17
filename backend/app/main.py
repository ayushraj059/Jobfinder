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

# API Routes
@app.get("/")
async def root():
    return {"message": "Welcome to Smart JobFinder API", "version": config.API_VERSION}

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow()}

@app.post("/api/search", response_model=JobResponse)
async def search_jobs(request: SearchRequest):
    """Search for jobs based on query and filters"""
    try:
        # Fetch jobs from external API
        jobs = await job_api_service.get_jobs(request.query, request.location or "")
        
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
        
        return JobResponse(
            jobs=filtered_jobs,
            total=len(filtered_jobs),
            page=1,
            query=request.query
        )
        
    except Exception as e:
        print(f"Search API Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/recommendations")
async def get_recommendations(request: RecommendationRequest):
    """Get personalized job recommendations based on skills - ALWAYS returns jobs"""
    try:
        # Always fetch jobs, even if no skills provided
        jobs = await job_api_service.get_jobs(
            query="software developer",  # Default search
            location=request.preferred_location or ""
        )
        
        # Get recommendations with skill matching
        recommended_jobs = recommendation_engine.rank_jobs(
            jobs=jobs,
            user_skills=request.skills or [],  # Empty list if no skills
            preferred_location=request.preferred_location,
            salary_range=(request.salary_min, request.salary_max) if request.salary_min or request.salary_max else None,
            search_query=" ".join(request.skills) if request.skills else None
        )
        
        # Get skill gap analysis
        skill_analysis = recommendation_engine.get_skill_gap_analysis(
            user_skills=request.skills or [],
            jobs=recommended_jobs
        )
        
        return {
            "success": True,
            "recommendations": recommended_jobs[:50],  # Top 50 recommendations
            "total": len(recommended_jobs),
            "analysis": {
                "user_skills": request.skills or [],
                "skills_detected": len(request.skills or []) > 0,
                "skill_analysis": skill_analysis,
                "message": get_recommendation_message(len(recommended_jobs), request.skills)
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
