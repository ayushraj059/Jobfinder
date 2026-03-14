from typing import Dict, List

from app.config import config
from app.services.cache_service import CacheService
from app.services.jsearch_service import JSearchService


class JobAPIService:
    """
    Unified job service used by API routes.
    Adzuna has been removed; this service now uses JSearch only.
    """

    def __init__(self):
        self.cache_service = CacheService()
        self.jsearch_service = JSearchService()

    async def get_jobs(self, query: str = "", location: str = "") -> List[Dict]:
        final_query = query or "software developer"
        if location:
            final_query = f"{final_query} in {location}"

        cache_key = f"jobs:jsearch:{final_query.lower()}"
        cached_jobs = await self.cache_service.get(cache_key)
        if cached_jobs:
            return cached_jobs

        jobs = await self.jsearch_service.search_jobs(
            query=final_query,
            page=1,
            num_pages=1,
            country="us",
            date_posted="all",
        )

        if jobs:
            await self.cache_service.set(
                cache_key,
                jobs,
                expiry_hours=config.CACHE_EXPIRY_HOURS,
            )
        return jobs
