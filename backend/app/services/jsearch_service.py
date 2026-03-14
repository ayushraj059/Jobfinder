import httpx
from datetime import datetime
from typing import Any, Dict, List, Optional
from urllib.parse import quote_plus

from app.config import config


class JSearchService:
    def __init__(self):
        self.base_url = "https://jsearch.p.rapidapi.com"
        self.search_endpoint = "/search"

    async def search_jobs(
        self,
        query: str,
        page: int = 1,
        num_pages: int = 1,
        country: str = "us",
        date_posted: str = "all",
    ) -> List[Dict[str, Any]]:
        if not config.RAPIDAPI_KEY:
            raise RuntimeError("RAPIDAPI_KEY is not configured")

        params = {
            "query": query or "software developer",
            "page": str(page),
            "num_pages": str(num_pages),
            "country": country,
            "date_posted": date_posted,
        }
        headers = {
            "X-RapidAPI-Key": config.RAPIDAPI_KEY,
            "X-RapidAPI-Host": config.RAPIDAPI_HOST,
        }

        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.base_url}{self.search_endpoint}",
                params=params,
                headers=headers,
                timeout=20.0,
            )
            response.raise_for_status()
            payload = response.json()

        raw_jobs = payload.get("data", []) or []
        jobs = [self._transform_job(job) for job in raw_jobs]

        direct_links = sum(1 for job in jobs if job.get("direct_apply_url"))
        print(
            "[JSearch] search completed",
            {
                "query": params["query"],
                "total_jobs": len(jobs),
                "jobs_with_direct_links": direct_links,
                "jobs_with_apply_options": sum(
                    1 for job in jobs if len(job.get("apply_options", [])) > 0
                ),
            },
        )
        return jobs

    def _transform_job(self, job: Dict[str, Any]) -> Dict[str, Any]:
        apply_options = self._normalize_apply_options(job.get("apply_options"))
        direct_apply_url = self._normalize_url(job.get("job_apply_link"))
        fallback_apply_url = (
            apply_options[0]["link"] if (not direct_apply_url and apply_options) else None
        )

        title = job.get("job_title") or "Unknown Position"
        company = job.get("employer_name") or "Unknown Company"
        location = self._build_location(job)
        description = job.get("job_description") or ""
        extracted_skills = job.get("job_required_skills") or self._extract_skills(description)
        requirements = (job.get("job_highlights") or {}).get("Qualifications") or []
        responsibilities = (job.get("job_highlights") or {}).get("Responsibilities") or []

        if not isinstance(requirements, list):
            requirements = [str(requirements)]
        if not isinstance(responsibilities, list):
            responsibilities = [str(responsibilities)]

        fallback_search_url = self._build_fallback_apply_url(title, company, location)
        url = direct_apply_url or fallback_apply_url or fallback_search_url

        return {
            "id": job.get("job_id"),
            "external_id": job.get("job_id"),
            "title": title,
            "company": company,
            "location": location,
            "description": description,
            "requirements": requirements,
            "responsibilities": responsibilities,
            "skills": extracted_skills if isinstance(extracted_skills, list) else [],
            "required_skills": extracted_skills if isinstance(extracted_skills, list) else [],
            "employment_type": job.get("job_employment_type"),
            "job_type": job.get("job_employment_type") or "Full-time",
            "is_remote": bool(job.get("job_is_remote")),
            "salary_min": job.get("job_min_salary"),
            "salary_max": job.get("job_max_salary"),
            "salary_currency": job.get("job_salary_currency") or "USD",
            "salary_period": job.get("job_salary_period"),
            "employer_logo": job.get("employer_logo"),
            "logo": job.get("employer_logo"),
            "employer_website": job.get("employer_website"),
            "posted_date": job.get("job_posted_at_datetime_utc"),
            "expiration_date": job.get("job_offer_expiration_datetime_utc"),
            "created_at": datetime.utcnow(),
            "url": url,
            "direct_apply_url": direct_apply_url,
            "fallback_apply_url": fallback_apply_url or fallback_search_url,
            "apply_options": apply_options,
            "is_direct_apply": bool(direct_apply_url),
            "source": "jsearch",
        }

    def _normalize_apply_options(self, options: Any) -> List[Dict[str, str]]:
        if not isinstance(options, list):
            return []
        normalized: List[Dict[str, str]] = []
        for option in options:
            if not isinstance(option, dict):
                continue
            link = self._normalize_url(option.get("apply_link"))
            publisher = option.get("publisher")
            if link:
                normalized.append(
                    {
                        "publisher": publisher or "External",
                        "link": link,
                    }
                )
        return normalized

    def _normalize_url(self, value: Optional[str]) -> Optional[str]:
        if not value or not isinstance(value, str):
            return None
        candidate = value.strip()
        if candidate.startswith("http://") or candidate.startswith("https://"):
            return candidate
        return None

    def _build_location(self, job: Dict[str, Any]) -> str:
        parts = [
            job.get("job_city"),
            job.get("job_state"),
            job.get("job_country"),
        ]
        location = ", ".join([part for part in parts if part])
        return location or (job.get("job_location") or "Location not specified")

    def _build_fallback_apply_url(self, title: str, company: str, location: str) -> str:
        parts = [title or "job", company or "", location or "", "apply"]
        query = " ".join([part.strip() for part in parts if part and part.strip()])
        return f"https://www.google.com/search?q={quote_plus(query)}"

    def _extract_skills(self, text: str) -> List[str]:
        common_skills = [
            "python",
            "java",
            "javascript",
            "typescript",
            "react",
            "node",
            "node.js",
            "sql",
            "mongodb",
            "aws",
            "docker",
            "kubernetes",
            "fastapi",
            "django",
            "flask",
            "git",
            "html",
            "css",
        ]
        text_lower = (text or "").lower()
        found = [skill for skill in common_skills if skill in text_lower]
        return found[:10]
