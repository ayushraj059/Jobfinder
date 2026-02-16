from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List
from bson import ObjectId

class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v, values):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid objectid")
        return ObjectId(v)

    @classmethod
    def __modify_schema__(cls, field_schema):
        field_schema.update(type="string")

class JobModel(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    title: str
    company: str
    location: str
    description: str
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None
    salary_currency: Optional[str] = "USD"
    job_type: Optional[str] = None
    category: Optional[str] = None
    skills: List[str] = []
    url: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    source: str
    external_id: str

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_encoders={ObjectId: str},
        json_schema_extra={
            "example": {
                "title": "Senior Python Developer",
                "company": "Tech Corp",
                "location": "San Francisco, CA",
                "description": "Looking for an experienced Python developer...",
                "skills": ["Python", "FastAPI", "MongoDB"]
            }
        }
    )

class SearchHistoryModel(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    query: str
    location: Optional[str] = None
    skills: List[str] = []
    results_count: int
    searched_at: datetime = Field(default_factory=datetime.utcnow)
    
    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_encoders={ObjectId: str}
    )
