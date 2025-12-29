from sqlmodel import SQLModel, Field
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, field_validator

class HiringRecordBase(SQLModel):
    candidate_name: str = Field(index=True)
    age: int = Field(ge=18, le=70)
    gender: str = Field(index=True)
    email: str
    phone: str
    
    role_applied: str = Field(index=True)
    department: str = Field(index=True)
    years_of_experience: float = Field(ge=0)
    
    education_level: str = Field(index=True)
    college_name: str
    college_tier: int = Field(ge=1, le=3)
    major: str
    
    technical_skills_score: int = Field(ge=0, le=100)
    communication_score: int = Field(ge=0, le=100)
    problem_solving_score: int = Field(ge=0, le=100)
    cultural_fit_score: int = Field(ge=0, le=100)
    overall_interview_score: float = Field(ge=0, le=10)
    
    referral_source: str = Field(index=True)
    previous_company: Optional[str] = None
    current_salary: Optional[int] = None
    expected_salary: int
    
    interviewer_name: str
    interview_date: str
    
    decision: str = Field(index=True)
    decision_notes: Optional[str] = None

class HiringRecord(HiringRecordBase, table=True):
    __tablename__ = "hiring_records"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=datetime.now, index=True)

class HiringRecordCreate(HiringRecordBase):
    created_at: Optional[str] = None
    
    @field_validator('created_at')
    @classmethod
    def validate_created_at(cls, v):
        if v is not None:
            try:
                datetime.fromisoformat(v.replace('Z', '+00:00'))
            except ValueError:
                raise ValueError('Invalid ISO datetime format')
        return v

class RecordFilters(BaseModel):
    role: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    decision: Optional[str] = None
