from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict, BeforeValidator
from typing import Optional, List, Union, Annotated
from bson import ObjectId

# Pydantic v2 compatible ObjectId
PyObjectId = Annotated[str, BeforeValidator(str)]

class JobModel(BaseModel):
    id: Optional[PyObjectId] = Field(default=None, alias="_id")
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
    direct_apply_url: Optional[str] = None
    fallback_apply_url: Optional[str] = None
    is_direct_apply: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    source: str
    external_id: str

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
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
    id: Optional[PyObjectId] = Field(default=None, alias="_id")
    query: str
    location: Optional[str] = None
    skills: List[str] = []
    results_count: int
    searched_at: datetime = Field(default_factory=datetime.utcnow)
    
    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True
    )
