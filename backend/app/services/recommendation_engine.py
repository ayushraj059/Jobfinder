from typing import List, Dict, Any, Tuple
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np
import re
from collections import Counter

class RecommendationEngine:
    def __init__(self):
        self.vectorizer = TfidfVectorizer(
            max_features=1000,
            stop_words='english',
            lowercase=True,
            analyzer='word',
            token_pattern=r'(?u)\b[A-Za-z]+\b'
        )
        
        # Common tech skills for extraction
        self.common_skills = {
            'programming_languages': ['python', 'java', 'javascript', 'typescript', 'c++', 'c#', 'ruby', 'php', 'swift', 'kotlin', 'go', 'rust', 'scala'],
            'frameworks': ['react', 'angular', 'vue', 'django', 'flask', 'spring', 'node.js', 'express', 'tensorflow', 'pytorch', 'keras'],
            'databases': ['sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch', 'cassandra', 'dynamodb'],
            'cloud': ['aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'terraform', 'ansible'],
            'frontend': ['html', 'css', 'sass', 'less', 'bootstrap', 'tailwind', 'webpack', 'babel'],
            'data_science': ['machine learning', 'data analysis', 'nlp', 'computer vision', 'statistics', 'pandas', 'numpy', 'scikit-learn'],
            'soft_skills': ['leadership', 'communication', 'teamwork', 'problem solving', 'critical thinking', 'project management']
        }
        
        # Flatten skills list
        self.all_skills = [skill.lower() for category in self.common_skills.values() for skill in category]

    def extract_skills_from_text(self, text: str) -> List[str]:
        """Extract skills from text using pattern matching"""
        text_lower = text.lower()
        found_skills = []
        
        for skill in self.all_skills:
            if skill in text_lower:
                found_skills.append(skill)
        
        return list(set(found_skills))  # Remove duplicates

    def calculate_skill_match(self, user_skills: List[str], job_skills: List[str]) -> Tuple[float, List[str], List[str]]:
        """
        Calculate skill match percentage and return matching and missing skills
        Returns: (match_percentage, matching_skills, missing_skills)
        """
        if not user_skills:
            return 0, [], []
        
        # Normalize skills to lowercase
        user_skills_norm = [skill.lower() for skill in user_skills]
        job_skills_norm = [skill.lower() for skill in job_skills]
        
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
        
        return min(match_percentage, 100), matching_skills, missing_skills[:5]  # Return top 5 missing skills

    def rank_jobs(self, jobs: List[Dict], user_skills: List[str] = None, 
                  preferred_location: str = None, 
                  salary_range: tuple = None,
                  search_query: str = None) -> List[Dict]:
        """
        Rank jobs based on multiple factors - ALWAYS returns jobs with scores
        """
        if not jobs:
            return []
        
        if user_skills is None:
            user_skills = []
        
        # Normalize user skills
        user_skills = [skill.lower() for skill in user_skills]
        
        # Extract skills from search query if provided
        query_skills = []
        if search_query:
            query_skills = self.extract_skills_from_text(search_query)
            # Add query skills to user skills for better matching
            user_skills = list(set(user_skills + query_skills))
        
        scored_jobs = []
        
        for job in jobs:
            # Extract skills from job if not present
            job_skills = job.get('skills', [])
            if not job_skills and job.get('description'):
                job_skills = self.extract_skills_from_text(job['description'])
            
            # Calculate skill match
            match_percentage, matching_skills, missing_skills = self.calculate_skill_match(user_skills, job_skills)
            
            # Base score from skill match
            score = match_percentage
            
            # Title match boost (if search query exists)
            if search_query and job.get('title'):
                title_lower = job['title'].lower()
                query_words = search_query.lower().split()
                title_match = sum(1 for word in query_words if word in title_lower)
                score += title_match * 5
            
            # Location boost
            location_score = 0
            if preferred_location and job.get('location'):
                if preferred_location.lower() in job['location'].lower():
                    location_score = 15
                elif any(city in job['location'].lower() for city in ['remote', 'anywhere', 'virtual']):
                    location_score = 10
            score += location_score
            
            # Salary boost
            salary_score = 0
            if salary_range and job.get('salary_min') and job.get('salary_max'):
                min_salary, max_salary = salary_range
                job_min = job.get('salary_min', 0)
                job_max = job.get('salary_max', float('inf'))
                
                if job_max >= min_salary and job_min <= max_salary:
                    # Calculate how well salary matches
                    overlap_min = max(min_salary, job_min)
                    overlap_max = min(max_salary, job_max)
                    if overlap_max > overlap_min:
                        overlap_range = overlap_max - overlap_min
                        total_range = max_salary - min_salary
                        salary_score = (overlap_range / max(total_range, 1)) * 20
            score += salary_score
            
            # Always ensure minimum score for showing job
            score = max(score, 1)  # Minimum score of 1 ensures job is shown
            
            # Create enhanced job object with match details
            job_copy = job.copy()
            job_copy.update({
                'relevance_score': round(min(score, 100), 2),
                'matching_skills': matching_skills[:5],  # Top 5 matching skills
                'missing_skills': missing_skills[:5],    # Top 5 skills to learn
                'skill_match_percentage': round(match_percentage, 2),
                'location_match': location_score > 0,
                'salary_match': salary_score > 0
            })
            
            scored_jobs.append(job_copy)
        
        # Sort by relevance score (highest first)
        ranked_jobs = sorted(scored_jobs, key=lambda x: x['relevance_score'], reverse=True)
        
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
            if 'missing_skills' in job:
                all_missing_skills.extend(job['missing_skills'])
        
        # Count frequency of missing skills
        skill_counter = Counter(all_missing_skills)
        
        # Get top missing skills
        top_missing = skill_counter.most_common(10)
        
        # Group jobs by match percentage
        high_match_jobs = [job for job in jobs if job.get('relevance_score', 0) >= 70]
        medium_match_jobs = [job for job in jobs if 40 <= job.get('relevance_score', 0) < 70]
        low_match_jobs = [job for job in jobs if job.get('relevance_score', 0) < 40]
        
        return {
            'top_skills_to_learn': [skill for skill, count in top_missing],
            'skill_frequencies': dict(skill_counter.most_common(20)),
            'job_distribution': {
                'high_match': len(high_match_jobs),
                'medium_match': len(medium_match_jobs),
                'low_match': len(low_match_jobs)
            },
            'total_jobs_analyzed': len(jobs)
        }
