from typing import List, Dict, Any
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np
from app.utils.text_processing import preprocess_text

class RecommendationEngine:
    def __init__(self):
        self.vectorizer = TfidfVectorizer(
            max_features=1000,
            stop_words='english',
            preprocessor=preprocess_text
        )
    
    def calculate_similarity(self, user_skills: List[str], job_descriptions: List[str]) -> np.ndarray:
        """Calculate TF-IDF similarity between user skills and job descriptions"""
        if not user_skills or not job_descriptions:
            return np.zeros(len(job_descriptions))

        # Combine user skills into a single query
        user_query = " ".join(user_skills)
        
        # Prepare documents for vectorization
        documents = [user_query] + job_descriptions
        
        try:
            # Transform documents to TF-IDF matrix
            tfidf_matrix = self.vectorizer.fit_transform(documents)
            
            # Calculate cosine similarity between user query and each job
            similarities = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:]).flatten()
            return similarities
        except ValueError:
            # Handle cases with empty vocabulary or other scikit-learn issues
            return np.zeros(len(job_descriptions))
    
    def rank_jobs(self, jobs: List[Dict], user_skills: List[str], 
                  preferred_location: str = None, 
                  salary_range: tuple = None) -> List[Dict]:
        """Rank jobs based on multiple factors"""
        if not jobs:
            return []
        
        # Extract job descriptions
        job_descriptions = [job.get("description", "") or "" for job in jobs]
        
        # Calculate skill similarity
        if user_skills:
            similarities = self.calculate_similarity(user_skills, job_descriptions)
        else:
            similarities = np.ones(len(jobs)) * 0.5 # Default score if no skills provided
        
        # Calculate scores for each job
        scored_jobs = []
        for i, job in enumerate(jobs):
            score = similarities[i] * 100  # Base score from skill similarity
            
            # Location boost
            if preferred_location and job.get("location") and preferred_location.lower() in job.get("location", "").lower():
                score += 20
            
            # Salary boost
            if salary_range:
                min_salary, max_salary = salary_range
                job_salary_min = job.get("salary_min")
                job_salary_max = job.get("salary_max")
                
                # Check cleanliness of data
                if job_salary_min is None: job_salary_min = 0
                if job_salary_max is None: job_salary_max = float('inf')
                if min_salary is None: min_salary = 0
                if max_salary is None: max_salary = float('inf')

                if job_salary_max >= min_salary and job_salary_min <= max_salary:
                    score += 30
            
            # Keyword matching boost (simple)
            if user_skills:
                job_text = f"{job.get('title', '')} {job.get('description', '')}".lower()
                matching_skills = sum(1 for skill in user_skills if skill.lower() in job_text)
                score += matching_skills * 10
            
            job_copy = job.copy()
            job_copy["relevance_score"] = round(min(score, 100), 2)
            scored_jobs.append(job_copy)
        
        # Sort by relevance score
        ranked_jobs = sorted(scored_jobs, key=lambda x: x["relevance_score"], reverse=True)
        
        return ranked_jobs
    
    def extract_skills_from_query(self, query: str) -> List[str]:
        """Extract potential skills from search query"""
        # This could be enhanced with NLP or skill database
        common_skills = [
            "python", "java", "javascript", "react", "node", "sql", "mongodb",
            "aws", "docker", "kubernetes", "machine learning", "data science",
            "frontend", "backend", "fullstack", "devops", "agile", "scrum"
        ]
        
        query_lower = query.lower()
        extracted_skills = []
        
        for skill in common_skills:
            if skill in query_lower:
                extracted_skills.append(skill)
        
        return extracted_skills
