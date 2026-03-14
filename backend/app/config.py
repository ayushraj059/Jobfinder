import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    # MongoDB
    MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017/")
    DATABASE_NAME = "smart_jobfinder"
    
    # JSearch API
    RAPIDAPI_KEY = os.getenv("RAPIDAPI_KEY")
    RAPIDAPI_HOST = os.getenv("RAPIDAPI_HOST", "jsearch.p.rapidapi.com")
    
    # Cache settings
    CACHE_EXPIRY_HOURS = 24
    
    # API Settings
    API_TITLE = "Smart JobFinder API"
    API_VERSION = "1.0.0"
    
config = Config()
