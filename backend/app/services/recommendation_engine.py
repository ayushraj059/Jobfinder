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
        self.common_skills = {
            "python", "java", "javascript", "react", "node", "sql", "mongodb",
            "aws", "docker", "kubernetes", "machine learning", "data science",
            "frontend", "backend", "fullstack", "devops", "agile", "scrum",
            "c++", "c#", "ruby", "php", "swift", "kotlin", "go", "rust",
            "typescript", "angular", "vue", "django", "flask", "spring",
            "postgresql", "mysql", "redis", "elasticsearch", "kafka",
            "jenkins", "gitlab", "github", "azure", "gcp", "linux",
            "html", "css", "sass", "less", "webpack", "babel",
            "pandas", "numpy", "scikit-learn", "tensorflow", "pytorch"
        }
    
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
            # Return zeros if vocabulary is empty or other errors
            return np.zeros(len(job_descriptions))
    
    def extract_skills_from_text(self, text: str) -> List[str]:
        """Extract known skills from text"""
        text_lower = text.lower()
        found_skills = []
        for skill in self.common_skills:
            # Simple word boundary check could be better, but keeping it simple for now
            if f" {skill} " in f" {text_lower} ":
                found_skills.append(skill)
        return found_skills

    def rank_jobs(self, jobs: List[Dict], user_skills: List[str], 
                  preferred_location: str = None, 
                  salary_range: tuple = None) -> List[Dict]:
        """Rank jobs based on multiple factors including skill gap analysis"""
        if not jobs:
            return []
        
        # Extract job descriptions
        job_descriptions = [str(job.get("description", "")) for job in jobs]
        
        # Calculate base content similarity
        if user_skills and job_descriptions:
            similarities = self.calculate_similarity(user_skills, job_descriptions)
        else:
            similarities = np.zeros(len(jobs))
        
        # Process each job
        scored_jobs = []
        user_skills_set = set(skill.lower() for skill in user_skills) if user_skills else set()

        for i, job in enumerate(jobs):
            stats_idx = i if i < len(similarities) else 0
            base_score = similarities[stats_idx] * 100
            
            # --- Enhanced Skill Gap Analysis ---
            # Get job skills (either from field or extracted)
            job_skills_raw = job.get('skills', [])
            if not job_skills_raw:
                # Try to extract from description/title if empty
                text_to_scan = f"{job.get('title', '')} {job.get('description', '')}"
                job_skills_raw = self.extract_skills_from_text(text_to_scan)
            
            job_skills_set = set(skill.lower() for skill in job_skills_raw)
            
            # Calculate intersection and difference
            if job_skills_set and user_skills_set:
                matched_skills = job_skills_set.intersection(user_skills_set)
                missing_skills = job_skills_set.difference(user_skills_set)
                
                # Skill Match Percentage
                skill_match_pct = (len(matched_skills) / len(job_skills_set)) * 100
            else:
                matched_skills = set()
                missing_skills = job_skills_set
                skill_match_pct = 0.0
            
            # Boost score based on explicit skill match percentage
            score = base_score * 0.4 + skill_match_pct * 0.6  # Weighted average
            
            # Location boost
            if preferred_location and preferred_location.lower() in str(job.get("location", "")).lower():
                score += 15
            
            # Salary boost
            if salary_range:
                min_salary, max_salary = salary_range
                job_salary_min = job.get("salary_min", 0) or 0
                job_salary_max = job.get("salary_max", float('inf')) or float('inf')
                
                # Handle None values
                if min_salary is None: min_salary = 0
                if max_salary is None: max_salary = float('inf')

                if job_salary_max >= min_salary and job_salary_min <= max_salary:
                    score += 10

            # Update Job Object with analysis
            job_copy = job.copy()
            job_copy["relevance_score"] = round(float(min(score, 100)), 1)
            job_copy["skill_match_score"] = round(float(skill_match_pct), 1)
            job_copy["missing_skills"] = list(missing_skills)
            job_copy["matched_skills"] = list(matched_skills)
            
            # Ensure skills field is populated for frontend display
            if not job_copy.get("skills"):
                 job_copy["skills"] = list(job_skills_set)

            scored_jobs.append(job_copy)
        
        # Sort by updated relevance score
        ranked_jobs = sorted(scored_jobs, key=lambda x: x["relevance_score"], reverse=True)
        
        return ranked_jobs
    
    def extract_skills_from_query(self, query: str) -> List[str]:
        """Extract potential skills from search query"""
        return self.extract_skills_from_text(query)
