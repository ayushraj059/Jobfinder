
import sys
import os
import asyncio
from dotenv import load_dotenv

# Add the current directory to sys.path so we can import app modules
# Assuming this script is running from backend/ directory
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Load env before importing app config
load_dotenv()

from app.services.job_api_service import JobAPIService

async def main():
    print("Testing Adzuna API Integration...")
    service = JobAPIService()
    
    query = input("Enter job title (default: python developer): ") or "python developer"
    location = input("Enter location (default: India): ") or "India"
    
    print(f"\nFetching jobs for '{query}' in '{location}'...")
    try:
        jobs = await service.fetch_jobs_adzuna(query, location)
        
        if not jobs:
            print("No jobs found or an error occurred.")
        else:
            print(f"\nJobs found: {len(jobs)}\n")
            for j in jobs[:5]:
                print("Title:", j["title"])
                print("Company:", j["company"])
                print("Location:", j["location"])
                print("Apply:", j["url"])
                print("-" * 40)
                
    except Exception as e:
        print(f"An error occurred: {e}")

if __name__ == "__main__":
    asyncio.run(main())
