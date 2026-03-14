import asyncio
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv(dotenv_path="backend/.env")

import sys
sys.path.append(os.path.join(os.getcwd(), "backend"))

try:
    from app.config import Config
    from app.services.job_api_service import JobAPIService
except ImportError as e:
    print(f"Error importing app modules: {e}")
    print("Ensure you are running this script from the root directory and 'backend' is in PYTHONPATH.")
    sys.exit(1)


async def test_job_fetch():
    print("--- Starting Backend Test ---")

    print(f"RapidAPI Key: {'Present' if Config.RAPIDAPI_KEY else 'Missing'}")
    print(f"RapidAPI Host: {Config.RAPIDAPI_HOST}")

    if not Config.RAPIDAPI_KEY:
        print("Error: RAPIDAPI_KEY is missing in backend/.env")
        return

    service = JobAPIService()
    query = "Python Developer"
    location = "Chicago"

    print(f"\nFetching jobs for query='{query}', location='{location}'...")
    try:
        jobs = await service.get_jobs(query, location)
        if jobs:
            print(f"\nSuccess! Found {len(jobs)} jobs.")
            print("\nTop 3 Jobs:")
            for index, job in enumerate(jobs[:3], start=1):
                print(f"{index}. {job.get('title')} at {job.get('company')}")
                print(f"   Location: {job.get('location')}")
                print(f"   Direct Apply: {job.get('direct_apply_url')}")
                print(f"   Apply Options: {len(job.get('apply_options', []))}")
                print("-" * 30)
        else:
            print("\nNo jobs found. Check API key, query, and network access.")
    except Exception as exc:
        print(f"\nError during fetch: {str(exc)}")


if __name__ == "__main__":
    asyncio.run(test_job_fetch())
