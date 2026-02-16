from typing import Any, Optional
from datetime import datetime, timedelta
import json
from pymongo import MongoClient
from app.config import config

class CacheService:
    def __init__(self):
        self.client = MongoClient(config.MONGODB_URL)
        self.db = self.client[config.DATABASE_NAME]
        self.cache_collection = self.db["cache"]
        
        # Create TTL index for automatic cache expiration
        self.cache_collection.create_index("expires_at", expireAfterSeconds=0)
    
    async def get(self, key: str) -> Optional[Any]:
        """Get cached value by key"""
        cache_entry = self.cache_collection.find_one({"key": key})
        
        if cache_entry:
            # Check if cache is still valid
            if cache_entry["expires_at"] > datetime.utcnow():
                return cache_entry["value"]
            else:
                # Delete expired cache
                self.cache_collection.delete_one({"key": key})
        
        return None
    
    async def set(self, key: str, value: Any, expiry_hours: int = 24) -> None:
        """Set cache value with expiration"""
        expires_at = datetime.utcnow() + timedelta(hours=expiry_hours)
        
        self.cache_collection.update_one(
            {"key": key},
            {"$set": {
                "value": value,
                "expires_at": expires_at,
                "created_at": datetime.utcnow()
            }},
            upsert=True
        )
    
    async def delete(self, key: str) -> None:
        """Delete cache entry"""
        self.cache_collection.delete_one({"key": key})
    
    async def clear_expired(self) -> None:
        """Clear all expired cache entries"""
        self.cache_collection.delete_many({
            "expires_at": {"$lt": datetime.utcnow()}
        })
