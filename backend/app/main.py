from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional, Any, Dict
from pydantic import BaseModel
from datetime import datetime
import uvicorn

from app.config import config
from app.services.job_api_service import JobAPIService
from app.services.recommendation_engine import RecommendationEngine
from app.models.job import JobModel, SearchHistoryModel
from pymongo import MongoClient

# Initialize FastAPI app
app = FastAPI(
    title=config.API_TITLE,
    version=config.API_VERSION,
    docs_url="/api/docs",
    redoc_url="/api/redoc"
)

from app.routes import jobs
app.include_router(jobs.router, prefix="/api/jobs", tags=["Jobs"])

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection
try:
    mongodb_client = MongoClient(config.MONGODB_URL)
    db = mongodb_client[config.DATABASE_NAME]
    jobs_collection = db["jobs"]
    search_history_collection = db["search_history"]
except Exception as e:
    print(f"Warning: MongoDB connection failed: {e}")
    # Continue running but DB features will fail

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
    jobs: List[Dict[str, Any]]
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
    """Search for jobs and rank them if skills are provided"""
    try:
        # Fetch jobs
        query = request.query
        location = request.location or ""
        jobs = await job_api_service.get_jobs(query, location)
        
        # Save search history
        try:
            search_history = SearchHistoryModel(
                query=query,
                location=location,
                skills=request.skills or [],
                results_count=len(jobs) or 0
            )
            search_history_collection.insert_one(search_history.model_dump(by_alias=True))
        except Exception as e:
            print(f"History save error: {e}")

        # If we have skills, use them to rank/enhance the jobs!
        salary_range = None
        if request.salary_min is not None and request.salary_max is not None:
             salary_range = (request.salary_min, request.salary_max)

        # Always run ranking to ensure consistent fields (skill_match_score, etc.)
        # even if skills list is empty (score will be 0)
        enriched_jobs = recommendation_engine.rank_jobs(
            jobs=jobs or [],
            user_skills=request.skills or [],
            preferred_location=location,
            salary_range=salary_range
        )
        
        # Save enriched jobs to database
        try:
            for job in enriched_jobs:
                # Use external_id as unique identifier
                filter_query = {"external_id": job.get("external_id")}
                update_doc = {k: v for k, v in job.items() if v is not None}
                
                # Update or insert
                jobs_collection.update_one(
                    filter_query, 
                    {"$set": update_doc}, 
                    upsert=True
                )
        except Exception as e:
            print(f"job save error: {e}")
        
        return JobResponse(
            jobs=enriched_jobs,
            total=len(enriched_jobs),
            page=1,
            query=query
        )
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/recommendations")
async def get_recommendations(request: RecommendationRequest):
    """Get personalized job recommendations based on skills"""
    try:
        # 1. Fetch relevant jobs
        # If user has no preferred location, use empty string
        location = request.preferred_location or ""
        
        # We need a query to fetch jobs. 
        # Strategy: Use top skills as query or a generic "Software Engineer" if nothing matches
        # For now, let's use "Software Engineer" as a reliable fallback until we have better keyword extraction
        query = "Software Engineer"
        if request.skills and len(request.skills) > 0:
            # Maybe use the first skill? or top 2?
            # query = " ".join(request.skills[:2]) 
            # Keeping it simple for now to ensure we get results
            pass

        jobs = await job_api_service.get_jobs(query, location)
        
        if not jobs:
             # Retry with broader query if specific location failed or query failed
             jobs = await job_api_service.get_jobs("Developer", "")
        
        # 2. Rank and Enrich
        salary_range = None
        if request.salary_min is not None or request.salary_max is not None:
            salary_range = (request.salary_min, request.salary_max)

        recommended_jobs = recommendation_engine.rank_jobs(
            jobs=jobs or [],
            user_skills=request.skills,
            preferred_location=location,
            salary_range=salary_range
        )
        
        return {
            "recommendations": recommended_jobs, # Return all, sorted by relevance
            "total": len(recommended_jobs),
            "based_on": {
                "skills": request.skills,
                "location": location
            }
        }
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/search/history")
async def get_search_history(limit: int = Query(10, ge=1, le=50)):
    """Get user search history"""
    try:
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
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
