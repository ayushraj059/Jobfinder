import httpx
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
import asyncio
import random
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
            # If no query provided, use default search
            if not query:
                query = "software developer"
                
            url = f"{self.adzuna_base_url}/us/search/{page}"
            params = {
                "app_id": config.ADZUNA_APP_ID,
                "app_key": config.ADZUNA_API_KEY,
                "results_per_page": 50,  # Increased from 20
                "what": query,
                "where": location if location else "us",
                "content-type": "application/json",
                "sort_by": "relevance"
            }
            
            async with httpx.AsyncClient() as client:
                response = await client.get(url, params=params, timeout=15.0)
                response.raise_for_status()
                data = response.json()
                
                jobs = []
                for result in data.get("results", []):
                    # Extract potential skills from description
                    description = result.get("description", "")
                    skills = self._extract_skills_from_text(description)
                    
                    job = {
                        "title": result.get("title", "Unknown Position"),
                        "company": result.get("company", {}).get("display_name", "Unknown Company"),
                        "location": result.get("location", {}).get("display_name", "Location not specified"),
                        "description": description[:1000] + "..." if len(description) > 1000 else description,
                        "salary_min": result.get("salary_min"),
                        "salary_max": result.get("salary_max"),
                        "salary_currency": result.get("salary_currency", "USD"),
                        "job_type": result.get("contract_type", "Full-time"),
                        "category": result.get("category", {}).get("label", "Technology"),
                        "skills": skills,
                        "url": result.get("redirect_url"),
                        "external_id": str(result.get("id")),
                        "source": "adzuna",
                        "created_at": datetime.utcnow()
                    }
                    jobs.append(job)
                
                return jobs
                
        except Exception as e:
            print(f"Error fetching from Adzuna: {str(e)}")
            # Return mock data if API fails
            return self._get_mock_jobs(query, location)
    
    async def fetch_jobs_jsearch(self, query: str, location: str = "") -> List[Dict]:
        """Fetch jobs from JSearch API via RapidAPI"""
        try:
            if not query:
                query = "software developer"
                
            headers = {
                "X-RapidAPI-Key": config.RAPIDAPI_KEY,
                "X-RapidAPI-Host": config.RAPIDAPI_HOST
            }
            
            search_query = f"{query} in {location}" if location else query
            
            params = {
                "query": search_query,
                "page": "1",
                "num_pages": "1",
                "date_posted": "all"
            }
            
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    self.jsearch_base_url, 
                    headers=headers, 
                    params=params, 
                    timeout=15.0
                )
                response.raise_for_status()
                data = response.json()
                
                jobs = []
                for result in data.get("data", []):
                    # Extract skills from description
                    description = result.get("job_description", "")
                    skills = self._extract_skills_from_text(description)
                    
                    job = {
                        "title": result.get("job_title", "Unknown Position"),
                        "company": result.get("employer_name", "Unknown Company"),
                        "location": result.get("job_location", "Location not specified"),
                        "description": description[:1000] + "..." if len(description) > 1000 else description,
                        "salary_min": result.get("job_min_salary"),
                        "salary_max": result.get("job_max_salary"),
                        "salary_currency": result.get("job_salary_currency", "USD"),
                        "job_type": result.get("job_employment_type", "Full-time"),
                        "category": result.get("job_category", "Technology"),
                        "skills": skills,
                        "url": result.get("job_apply_link"),
                        "external_id": result.get("job_id"),
                        "source": "jsearch",
                        "created_at": datetime.utcnow()
                    }
                    jobs.append(job)
                
                return jobs
                
        except Exception as e:
            print(f"Error fetching from JSearch: {str(e)}")
            # Return mock data if API fails
            return self._get_mock_jobs(query, location)
    
    def _extract_skills_from_text(self, text: str) -> List[str]:
        """Simple skill extraction from text"""
        common_skills = [
            "python", "java", "javascript", "react", "angular", "vue", "node.js",
            "sql", "mongodb", "aws", "docker", "kubernetes", "machine learning",
            "data science", "frontend", "backend", "fullstack", "devops",
            "c++", "c#", "ruby", "php", "swift", "kotlin", "go", "rust",
            "tensorflow", "pytorch", "pandas", "numpy", "scikit-learn",
            "html", "css", "sass", "less", "bootstrap", "tailwind",
            "git", "jenkins", "terraform", "ansible", "linux", "unix"
        ]
        
        text_lower = text.lower()
        found_skills = []
        
        for skill in common_skills:
            if skill in text_lower:
                found_skills.append(skill)
        
        return list(set(found_skills))[:10]  # Limit to 10 skills per job
    
    def _get_mock_jobs(self, query: str, location: str) -> List[Dict]:
        """Return mock job data when API fails"""
        job_titles = [
            "Senior Software Engineer", "Full Stack Developer", "Python Developer",
            "Data Scientist", "Machine Learning Engineer", "Frontend Developer",
            "Backend Developer", "DevOps Engineer", "Cloud Architect",
            "Java Developer", "React Developer", "Node.js Developer",
            "AI Engineer", "Data Analyst", "Product Manager"
        ]
        
        companies = [
            "Google", "Microsoft", "Amazon", "Meta", "Apple", "Netflix",
            "Uber", "Airbnb", "Twitter", "LinkedIn", "Salesforce", "Adobe",
            "Oracle", "IBM", "Intel", "Cisco", "VMware", "Red Hat"
        ]
        
        locations = [
            "San Francisco, CA", "New York, NY", "Seattle, WA", "Austin, TX",
            "Boston, MA", "Chicago, IL", "Los Angeles, CA", "Denver, CO",
            "Remote", "Remote (US)", "Remote (Worldwide)"
        ]
        
        mock_jobs = []
        base_query = query if query else "software developer"
        
        for i in range(20):  # Generate 20 mock jobs
            # Make some jobs more relevant to the query
            if random.random() > 0.3:  # 70% chance of relevant title
                title = random.choice([t for t in job_titles if base_query.lower() in t.lower()]) if any(base_query.lower() in t.lower() for t in job_titles) else random.choice(job_titles)
            else:
                title = random.choice(job_titles)
            
            # Generate skills based on title
            skills = []
            if "python" in title.lower() or "data" in title.lower():
                skills.extend(["python", "pandas", "numpy", "scikit-learn", "tensorflow"])
            if "frontend" in title.lower() or "react" in title.lower():
                skills.extend(["javascript", "react", "html", "css", "typescript"])
            if "backend" in title.lower() or "node" in title.lower():
                skills.extend(["node.js", "express", "mongodb", "sql", "docker"])
            if "devops" in title.lower() or "cloud" in title.lower():
                skills.extend(["aws", "docker", "kubernetes", "jenkins", "terraform"])
            if "fullstack" in title.lower():
                skills.extend(["react", "node.js", "python", "mongodb", "javascript"])
            
            # Ensure at least some skills
            if not skills:
                skills = ["communication", "teamwork", "problem solving"] + random.sample([
                    "python", "javascript", "java", "sql", "git", "agile"
                ], 3)
            
            job_location = location if location else random.choice(locations)
            
            mock_job = {
                "title": title,
                "company": random.choice(companies),
                "location": job_location,
                "description": f"We are looking for a talented {title} to join our team. The ideal candidate will have experience with {', '.join(skills[:5])} and a passion for technology.",
                "salary_min": random.randint(80000, 120000),
                "salary_max": random.randint(130000, 200000),
                "salary_currency": "USD",
                "job_type": random.choice(["Full-time", "Contract", "Remote"]),
                "category": "Technology",
                "skills": skills,
                "url": f"https://example.com/job/{i}",
                "external_id": f"mock_{i}",
                "source": "mock",
                "created_at": datetime.utcnow()
            }
            mock_jobs.append(mock_job)
        
        return mock_jobs
    
    async def get_jobs(self, query: str = "", location: str = "") -> List[Dict]:
        """Get jobs with caching - always returns jobs"""
        # Use default query if empty
        if not query:
            query = "software developer"
        
        # Check cache first
        cache_key = f"jobs:{query}:{location}"
        cached_jobs = await self.cache_service.get(cache_key)
        
        if cached_jobs:
            return cached_jobs
        
        # Try to fetch from APIs
        jobs = []
        
        # Try Adzuna first
        if config.ADZUNA_APP_ID and config.ADZUNA_API_KEY:
            jobs = await self.fetch_jobs_adzuna(query, location)
        
        # Try JSearch if Adzuna failed and we have API key
        if not jobs and config.RAPIDAPI_KEY:
            jobs = await self.fetch_jobs_jsearch(query, location)
        
        # Use mock data if both APIs failed
        if not jobs:
            jobs = self._get_mock_jobs(query, location)
        
        # Cache results
        if jobs:
            await self.cache_service.set(cache_key, jobs, expiry_hours=config.CACHE_EXPIRY_HOURS)
        
        return jobs
