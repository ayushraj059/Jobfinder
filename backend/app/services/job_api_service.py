import httpx
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
import asyncio
from app.config import config
from app.services.cache_service import CacheService

class JobAPIService:
    def __init__(self):
        self.cache_service = CacheService()
        self.adzuna_base_url = "https://api.adzuna.com/v1/api/jobs"
        self.jsearch_base_url = "https://jsearch.p.rapidapi.com/search"
        
    async def fetch_jobs_adzuna(self, query: str, location: str = "", page: int = 1) -> List[Dict]:
        """Fetch jobs from Adzuna API"""
        try:
            # Defaulting to 'in' (India) if location implies it, or 'us' or user preference. 
            # The prompt snippet used 'in'. I'll make it country-aware or default to 'in' if the user seems to be there 
            # based on the snippet, but standard Adzuna endpoint structure is /{country}/search/
            country = "in" # Defaulting to India based on user's snippet "where=india"
            
            url = f"{self.adzuna_base_url}/{country}/search/{page}"
            
            # If location is provided as a specific city/state, use it.
            # If location is empty, Adzuna might want something or just returns country wide.
            
            params = {
                "app_id": config.ADZUNA_APP_ID,
                "app_key": config.ADZUNA_API_KEY,
                "results_per_page": 20,
                "what": query,
                "where": location if location else "india", # Fallback to india context if empty
                "content-type": "application/json"
            }
            
            async with httpx.AsyncClient() as client:
                response = await client.get(url, params=params, timeout=10.0)
                response.raise_for_status()
                data = response.json()
                
                jobs = []
                for result in data.get("results", []):
                    job = {
                        "title": result.get("title"),
                        "company": result.get("company", {}).get("display_name"),
                        "location": result.get("location", {}).get("display_name"),
                        "description": result.get("description"),
                        "salary_min": result.get("salary_min"),
                        "salary_max": result.get("salary_max"),
                        "salary_currency": result.get("salary_currency", "USD"), # Adzuna might allow others
                        "job_type": result.get("contract_time"), # Adzuna uses contract_time usually
                        "category": result.get("category", {}).get("label"),
                        "url": result.get("redirect_url"),
                        "external_id": str(result.get("id")),
                        "source": "adzuna"
                    }
                    jobs.append(job)
                
                return jobs
                
        except Exception as e:
            print(f"Error fetching from Adzuna: {str(e)}")
            return []
    
    async def fetch_jobs_jsearch(self, query: str, location: str = "") -> List[Dict]:
        """Fetch jobs from JSearch API via RapidAPI"""
        try:
            if not config.RAPIDAPI_KEY:
                return []

            headers = {
                "X-RapidAPI-Key": config.RAPIDAPI_KEY,
                "X-RapidAPI-Host": config.RAPIDAPI_HOST
            }
            
            params = {
                "query": f"{query} in {location}" if location else query,
                "page": "1",
                "num_pages": "1"
            }
            
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    self.jsearch_base_url, 
                    headers=headers, 
                    params=params, 
                    timeout=10.0
                )
                response.raise_for_status()
                data = response.json()
                
                jobs = []
                for result in data.get("data", []):
                    job = {
                        "title": result.get("job_title"),
                        "company": result.get("employer_name"),
                        "location": result.get("job_location"),
                        "description": result.get("job_description"),
                        "salary_min": result.get("job_min_salary"),
                        "salary_max": result.get("job_max_salary"),
                        "salary_currency": result.get("job_salary_currency", "USD"),
                        "job_type": result.get("job_employment_type"),
                        "category": result.get("job_category"),
                        "url": result.get("job_apply_link"),
                        "external_id": result.get("job_id"),
                        "source": "jsearch"
                    }
                    jobs.append(job)
                
                return jobs
                
        except Exception as e:
            print(f"Error fetching from JSearch: {str(e)}")
            return []
    
    async def get_jobs(self, query: str, location: str = "") -> List[Dict]:
        """Get jobs with caching"""
        # Check cache first
        cache_key = f"jobs:{query}:{location}"
        cached_jobs = await self.cache_service.get(cache_key)
        
        if cached_jobs:
            return cached_jobs
        
        # Try Adzuna first
        jobs = await self.fetch_jobs_adzuna(query, location)
        
        # Then JSearch as valid backup if no jobs or configured
        if not jobs and config.RAPIDAPI_KEY:
             jsearch_jobs = await self.fetch_jobs_jsearch(query, location)
             if jsearch_jobs:
                 jobs.extend(jsearch_jobs)
        
        # Cache results
        if jobs:
            await self.cache_service.set(cache_key, jobs, expiry_hours=config.CACHE_EXPIRY_HOURS)
        
        return jobs
