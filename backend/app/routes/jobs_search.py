from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional

from app.services.job_api_service import JobAPIService

router = APIRouter()
job_service = JobAPIService()


class JobSearchRequest(BaseModel):
    query: str
    location: Optional[str] = ""
    skills: Optional[List[str]] = []
    country: Optional[str] = "us"


@router.post("/search")
async def search_jobs(request: JobSearchRequest):
    try:
        skills = [skill.strip() for skill in (request.skills or []) if skill and skill.strip()]
        skill_query = " ".join(skills[:8])
        search_query = request.query.strip() if request.query else ""
        if skill_query and search_query:
            search_query = f"{search_query} {skill_query}"
        elif skill_query:
            search_query = f"{skill_query} developer"
        elif not search_query:
            search_query = "software developer"

        jobs = await job_service.get_jobs(query=search_query, location=request.location or "")

        print(
            "[Jobs Search API]",
            {
                "query": search_query,
                "location": request.location or "",
                "total_jobs": len(jobs),
                "with_direct_links": sum(1 for job in jobs if job.get("direct_apply_url")),
            },
        )

        return {
            "success": True,
            "query": search_query,
            "location": request.location or "",
            "jobs": jobs,
            "total": len(jobs),
            "stats": {
                "with_direct_links": sum(1 for job in jobs if job.get("direct_apply_url")),
                "with_apply_options": sum(1 for job in jobs if len(job.get("apply_options", [])) > 0),
            },
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))
