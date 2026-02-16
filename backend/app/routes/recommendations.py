from fastapi import APIRouter, HTTPException
from app.services.job_api_service import JobAPIService
from app.services.recommendation_engine import RecommendationEngine
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter()
job_service = JobAPIService()
recommendation_engine = RecommendationEngine()

class UserSkills(BaseModel):
    skills: List[str]
    preferred_role: str = "Software Engineer"  # Default role if not provided
    location: Optional[str] = "Remote"
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None

@router.post("/")
async def get_recommendations(user: UserSkills):
    try:
        # Use provided role or default
        query = user.preferred_role or "Software Engineer"
        location = user.location or "Remote"
        
        # 1. Fetch base pool of jobs
        # We fetch a good number of jobs to then rank them
        base_jobs = await job_service.get_jobs(query=query, location=location)
        
        # If no jobs found for specific query, try a broader search or fallback
        if not base_jobs:
            # Fallback search for general tech jobs
            print(f"No jobs found for {query}, trying fallback search...")
            base_jobs = await job_service.get_jobs(query="Developer", location=location)

        # 2. Rank jobs using our recommendation engine
        # Prepare salary range if provided
        salary_range = None
        if user.salary_min is not None and user.salary_max is not None:
             salary_range = (user.salary_min, user.salary_max)
        
        # Rank the jobs
        # The engine will add analysis like match score, missing skills etc.
        recommendations = recommendation_engine.rank_jobs(
            jobs=base_jobs,
            user_skills=user.skills,
            preferred_location=location,
            salary_range=salary_range
        )
        
        # Return the enriched job list
        # We return ALL jobs, sorted by relevance. This ensures we "show them jobs" even if match is low.
        return {"recommendations": recommendations}

    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Recommendation error: {str(e)}")
