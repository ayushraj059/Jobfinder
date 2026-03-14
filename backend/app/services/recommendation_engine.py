from typing import List, Dict, Tuple
from collections import Counter

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

class RecommendationEngine:
    def __init__(self):
        # Common tech skills for extraction
        self.common_skills = {
            "programming_languages": ["python", "java", "javascript", "typescript", "c++", "c#", "ruby", "php", "swift", "kotlin", "go", "rust", "scala"],
            "frameworks": ["react", "angular", "vue", "django", "flask", "spring", "node.js", "express", "tensorflow", "pytorch", "keras", "fastapi"],
            "databases": ["sql", "mysql", "postgresql", "mongodb", "redis", "elasticsearch", "cassandra", "dynamodb"],
            "cloud": ["aws", "azure", "gcp", "docker", "kubernetes", "jenkins", "terraform", "ansible"],
            "frontend": ["html", "css", "sass", "less", "bootstrap", "tailwind", "webpack", "babel"],
            "data_science": ["machine learning", "data analysis", "nlp", "computer vision", "statistics", "pandas", "numpy", "scikit-learn"],
            "soft_skills": ["leadership", "communication", "teamwork", "problem solving", "critical thinking", "project management"],
        }

        # Flatten skills list
        self.all_skills = [skill.lower() for category in self.common_skills.values() for skill in category]

    def _normalize_skills(self, skills: List[str]) -> List[str]:
        seen = set()
        normalized = []
        for skill in skills or []:
            if not skill:
                continue
            cleaned = str(skill).strip().lower()
            if not cleaned:
                continue
            if cleaned not in seen:
                seen.add(cleaned)
                normalized.append(cleaned)
        return normalized

    def extract_skills_from_text(self, text: str) -> List[str]:
        """Extract skills from text using pattern matching"""
        text_lower = (text or "").lower()
        found_skills = []

        for skill in self.all_skills:
            if skill in text_lower:
                found_skills.append(skill)

        return self._normalize_skills(found_skills)

    def calculate_skill_match(self, user_skills: List[str], job_skills: List[str]) -> Tuple[float, List[str], List[str]]:
        """
        Calculate skill match percentage and return matching and missing skills
        Returns: (match_percentage, matching_skills, missing_skills)
        """
        if not user_skills:
            return 0, [], []

        user_skills_norm = self._normalize_skills(user_skills)
        job_skills_norm = self._normalize_skills(job_skills)

        # Find matching skills
        matching_skills = []
        for user_skill in user_skills_norm:
            for job_skill in job_skills_norm:
                if user_skill in job_skill or job_skill in user_skill:
                    matching_skills.append(user_skill)
                    break

        # Find missing skills (job skills not in user skills)
        missing_skills = []
        for job_skill in job_skills_norm:
            found = False
            for user_skill in user_skills_norm:
                if user_skill in job_skill or job_skill in user_skill:
                    found = True
                    break
            if not found:
                missing_skills.append(job_skill)

        # Calculate match percentage
        if job_skills_norm:
            match_percentage = (len(matching_skills) / max(len(job_skills_norm), 1)) * 100
        else:
            match_percentage = len(matching_skills) * 10  # If job has no skills listed, base on matching count

        return min(match_percentage, 100), matching_skills, missing_skills[:5]

    def _build_job_text(self, job: Dict) -> str:
        text_parts = [
            str(job.get("title") or ""),
            str(job.get("description") or ""),
            " ".join(job.get("skills") or []),
            " ".join(job.get("required_skills") or []),
            " ".join(job.get("requirements") or []),
            " ".join(job.get("responsibilities") or []),
        ]
        return " ".join([part for part in text_parts if part]).strip()

    def _calculate_embedding_similarity(self, user_skills: List[str], job_text: str) -> float:
        if not user_skills or not job_text:
            return 0.0

        user_text = " ".join(user_skills)
        vectorizer = TfidfVectorizer(
            max_features=2000,
            stop_words="english",
            lowercase=True,
            analyzer="word",
            ngram_range=(1, 2),
            token_pattern=r"(?u)\b[\w.+#-]+\b",
        )

        tfidf = vectorizer.fit_transform([user_text, job_text])
        similarity = cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0]
        return float(max(0.0, min(1.0, similarity)))

    def rank_jobs(self, jobs: List[Dict], user_skills: List[str] = None, 
                  preferred_location: str = None, 
                  salary_range: tuple = None,
                  search_query: str = None,
                  filter_by_skills: bool = True) -> List[Dict]:
        """
        Rank jobs based on multiple factors - ALWAYS returns jobs with scores
        """
        if not jobs:
            return []
        
        user_skills = self._normalize_skills(user_skills or [])

        # Extract skills from search query if provided
        query_skills = []
        if search_query:
            query_skills = self.extract_skills_from_text(search_query)
            # Add query skills to user skills for better matching
            user_skills = self._normalize_skills(user_skills + query_skills)

        scored_jobs = []

        for job in jobs:
            job_skills = self._normalize_skills((job.get("skills") or []) + (job.get("required_skills") or []))
            if not job_skills and job.get("description"):
                job_skills = self.extract_skills_from_text(job["description"])

            # Calculate skill match
            match_percentage, matching_skills, missing_skills = self.calculate_skill_match(user_skills, job_skills)

            job_text = self._build_job_text(job)
            embedding_similarity = self._calculate_embedding_similarity(user_skills, job_text)
            embedding_score = embedding_similarity * 100

            if user_skills and filter_by_skills:
                if not matching_skills and embedding_similarity < 0.05:
                    continue

            score = (0.55 * embedding_score) + (0.35 * match_percentage)

            # Title match boost (if search query exists)
            if search_query and job.get("title"):
                title_lower = job["title"].lower()
                query_words = search_query.lower().split()
                title_match = sum(1 for word in query_words if word in title_lower)
                score += title_match * 4

            # Location boost
            location_score = 0
            if preferred_location and job.get("location"):
                if preferred_location.lower() in job["location"].lower():
                    location_score = 15
                elif any(city in job["location"].lower() for city in ["remote", "anywhere", "virtual"]):
                    location_score = 10
            score += location_score

            # Salary boost
            salary_score = 0
            if salary_range and job.get("salary_min") and job.get("salary_max"):
                min_salary, max_salary = salary_range
                job_min = job.get("salary_min", 0)
                job_max = job.get("salary_max", float("inf"))

                if job_max >= min_salary and job_min <= max_salary:
                    # Calculate how well salary matches
                    overlap_min = max(min_salary, job_min)
                    overlap_max = min(max_salary, job_max)
                    if overlap_max > overlap_min:
                        overlap_range = overlap_max - overlap_min
                        total_range = max_salary - min_salary
                        salary_score = (overlap_range / max(total_range, 1)) * 20
            score += salary_score

            if not user_skills:
                score = max(score, 1)

            # Create enhanced job object with match details
            job_copy = job.copy()
            job_copy.update({
                "skills": job_skills,
                "relevance_score": round(min(score, 100), 2),
                "matching_skills": matching_skills[:5],
                "missing_skills": missing_skills[:5],
                "skill_match_percentage": round(match_percentage, 2),
                "embedding_similarity": round(embedding_similarity, 4),
                "location_match": location_score > 0,
                "salary_match": salary_score > 0,
            })

            scored_jobs.append(job_copy)

        if user_skills and filter_by_skills and not scored_jobs:
            return self.rank_jobs(
                jobs=jobs,
                user_skills=user_skills,
                preferred_location=preferred_location,
                salary_range=salary_range,
                search_query=search_query,
                filter_by_skills=False,
            )

        # Sort by relevance score (highest first)
        ranked_jobs = sorted(scored_jobs, key=lambda x: x["relevance_score"], reverse=True)

        return ranked_jobs

    def get_skill_gap_analysis(self, user_skills: List[str], jobs: List[Dict]) -> Dict:
        """
        Analyze skill gaps across all jobs
        """
        if not user_skills or not jobs:
            return {}

        # Collect all missing skills across jobs
        all_missing_skills = []
        for job in jobs:
            if "missing_skills" in job:
                all_missing_skills.extend(job["missing_skills"])

        # Count frequency of missing skills
        skill_counter = Counter(all_missing_skills)

        # Get top missing skills
        top_missing = skill_counter.most_common(10)

        # Group jobs by match percentage
        high_match_jobs = [job for job in jobs if job.get("relevance_score", 0) >= 70]
        medium_match_jobs = [job for job in jobs if 40 <= job.get("relevance_score", 0) < 70]
        low_match_jobs = [job for job in jobs if job.get("relevance_score", 0) < 40]

        return {
            "top_skills_to_learn": [skill for skill, count in top_missing],
            "skill_frequencies": dict(skill_counter.most_common(20)),
            "job_distribution": {
                "high_match": len(high_match_jobs),
                "medium_match": len(medium_match_jobs),
                "low_match": len(low_match_jobs),
            },
            "total_jobs_analyzed": len(jobs),
        }
