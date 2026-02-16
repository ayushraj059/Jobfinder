from fastapi import APIRouter, HTTPException
from app.services.job_api_service import JobAPIService
from app.services.recommendation_engine import RecommendationEngine
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter()
job_service = JobAPIService()
recommendation_engine = RecommendationEngine()

class SearchQuery(BaseModel):
    query: str
    location: Optional[str] = ""
    skills: Optional[List[str]] = []
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None

@router.post("/")
async def search_jobs(search: SearchQuery):
    try:
        # 1. Fetch jobs
        jobs = await job_service.get_jobs(query=search.query, location=search.location)
        
        # 2. If skills are provided, rank the jobs!
        # Even for search, showing a match score is valuable if we know the user's skills.
        if search.skills and len(search.skills) > 0:
            salary_range = None
            if search.salary_min is not None and search.salary_max is not None:
                salary_range = (search.salary_min, search.salary_max)
                
            jobs = recommendation_engine.rank_jobs(
                jobs=jobs,
                user_skills=search.skills,
                preferred_location=search.location,
                salary_range=salary_range
            )
        
        # 3. If no skills, we can still process them to ensure consistent format
        # but rank_jobs handles empty skills gracefully (returns 0 match).
        # So we can just run it always if we want normalized fields, 
        # but to save compute, we might skip.
        # However, frontend expects 'relevance_score' etc. for layout?
        # My updated JobCard checks for undefined. So it's fine.
        
        # Let's run rank_jobs always to ensure we populate 'skills' field from description if missing
        # and get consistent structure.
        jobs = recommendation_engine.rank_jobs(
            jobs=jobs,
            user_skills=search.skills or [],
            preferred_location=search.location,
            salary_range=None
        )

        return {"jobs": jobs}

    except Exception as e:
        print(f"Search error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
