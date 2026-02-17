import asyncio
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv(dotenv_path="backend/.env")

# Mock the Config to avoid needing the full app structure if possible, 
# but better to import from app.config if PYTHONPATH is set correctly.
# We will assume we run this from the root.

import sys
sys.path.append(os.path.join(os.getcwd(), 'backend'))

try:
    from app.config import Config
    from app.services.job_api_service import JobAPIService
    from app.services.cache_service import CacheService
except ImportError as e:
    print(f"Error importing app modules: {e}")
    print("Ensure you are running this script from the root directory and 'backend' is in PYTHONPATH.")
    sys.exit(1)

async def test_job_fetch():
    print("--- Starting Backend Test ---")
    
    # Check API Keys
    print(f"Adzuna App ID: {'Present' if Config.ADZUNA_APP_ID else 'Missing'}")
    print(f"Adzuna API Key: {'Present' if Config.ADZUNA_API_KEY else 'Missing'}")
    
    if not Config.ADZUNA_APP_ID or not Config.ADZUNA_API_KEY:
        print("Error: Adzuna API credentials are missing in backend/.env")
        return

    # Initialize Service
    service = JobAPIService()
    
    # query
    query = "Python Developer"
    location = "India"
    
    print(f"\nFetching jobs for query='{query}', location='{location}'...")
    
    try:
        jobs = await service.get_jobs(query, location)
        
        if jobs:
            print(f"\nSuccess! Found {len(jobs)} jobs.")
            print("\nTop 3 Jobs:")
            for i, job in enumerate(jobs[:3]):
                print(f"{i+1}. {job.get('title')} at {job.get('company')}")
                print(f"   Location: {job.get('location')}")
                print(f"   Salary: {job.get('salary_min')} - {job.get('salary_max')}")
                print("-" * 30)
        else:
            print("\nNo jobs found. This could be due to:")
            print("1. Invalid API credentials")
            print("2. API rate or country limit")
            print("3. No matching jobs for the query")
            
    except Exception as e:
        print(f"\nError during fetch: {str(e)}")

if __name__ == "__main__":
    asyncio.run(test_job_fetch())
