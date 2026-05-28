from pydantic import BaseModel
from typing import Optional, Dict, Any
from datetime import datetime

class ReviewCreate(BaseModel):
    title: str
    language: str
    code_content: str

class ReviewUpdateTitle(BaseModel):
    title: str

class ReviewOut(BaseModel):
    id: int
    user_id: int
    title: str
    language: str
    code_content: str
    ai_feedback: Dict[str, Any]
    score: int
    bugs_found: int
    suggestions: int
    security_issues: int
    is_bookmarked: bool
    created_at: datetime

    class Config:
        from_attributes = True
