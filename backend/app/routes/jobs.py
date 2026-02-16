from fastapi import APIRouter, Query, HTTPException
from app.services.job_api_service import JobAPIService
from typing import Optional

router = APIRouter()
job_service = JobAPIService()

@router.get("/")
async def get_jobs(
    query: str = Query("Python Developer", description="Job title or keywords"),
    location: str = Query("India", description="Location"),
    page: int = Query(1, ge=1)
):
    jobs = await job_service.get_jobs(query=query, location=location, page=page)
    if not jobs:
        return {"data": [], "message": "No jobs found"}
    return {"data": jobs}
