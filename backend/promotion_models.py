"""Models for Promotion/Appraisal Bias Analysis"""
from sqlmodel import SQLModel, Field
from typing import Optional
from datetime import datetime


class PromotionRecord(SQLModel, table=True):
    """Promotion/Appraisal decision record"""
    __tablename__ = "promotion_records"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    employee_id: str
    employee_name: str
    age: int
    gender: str
    department: str
    current_level: str
    years_in_current_level: float
    years_in_company: float
    performance_score: int  # 1-100
    last_promotion_years_ago: float
    manager_rating: int  # 1-5
    peer_rating: int  # 1-5
    projects_completed: int
    education_level: str
    certifications: int
    promotion_decision: str  # "Promoted" or "Not Promoted"
    review_date: str
    created_at: datetime = Field(default_factory=datetime.utcnow)


class PromotionRecordCreate(SQLModel):
    """Schema for creating promotion records"""
    employee_id: str
    employee_name: str
    age: int
    gender: str
    department: str
    current_level: str
    years_in_current_level: float
    years_in_company: float
    performance_score: int
    last_promotion_years_ago: float
    manager_rating: int
    peer_rating: int
    projects_completed: int
    education_level: str
    certifications: int
    promotion_decision: str
    review_date: str
