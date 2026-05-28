import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON, Boolean
from sqlalchemy.orm import relationship
from database.db import Base

class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String, nullable=False)
    language = Column(String, nullable=False)
    code_content = Column(Text, nullable=False)
    ai_feedback = Column(JSON, nullable=False)
    score = Column(Integer, nullable=False)
    bugs_found = Column(Integer, default=0)
    suggestions = Column(Integer, default=0)
    security_issues = Column(Integer, default=0)
    is_bookmarked = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="reviews")
