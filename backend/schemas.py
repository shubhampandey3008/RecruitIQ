from pydantic import BaseModel, EmailStr
from typing import List, Optional, Dict, Any, Union
from datetime import datetime

class WorkExperience(BaseModel):
    company: Optional[str] = None
    roleName: Optional[str] = None

class Degree(BaseModel):
    degree: Optional[str] = None
    subject: Optional[str] = None
    school: Optional[str] = None
    gpa: Optional[str] = None
    startDate: Optional[str] = None
    endDate: Optional[str] = None
    originalSchool: Optional[str] = None
    isTop50: Optional[bool] = False

class Education(BaseModel):
    highest_level: Optional[str] = None
    degrees: Optional[List[Degree]] = []

class CandidateCreate(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    location: Optional[str] = None
    submitted_at: Optional[str] = None
    work_availability: Optional[List[str]] = []
    annual_salary_expectation: Optional[Dict[str, str]] = {}
    work_experiences: Optional[List[WorkExperience]] = []
    education: Optional[Education] = None
    skills: Optional[List[str]] = []

class CandidateResponse(BaseModel):
    id: int
    name: str
    email: str
    phone: Optional[str]
    location: Optional[str]
    submitted_at: Optional[datetime]
    work_availability: Optional[List[str]]
    annual_salary_expectation: Optional[Dict[str, str]]
    work_experiences: Optional[List[WorkExperience]]
    education: Optional[Education]
    skills: Optional[List[str]]
    years_of_experience: Optional[int]
    full_time_salary: Optional[float]
    part_time_salary: Optional[float]

    class Config:
        from_attributes = True

class SearchFilters(BaseModel):
    job_title: Optional[str] = None
    job_description_skills: Optional[str] = None
    min_years_experience: Optional[int] = None
    work_availability: Optional[List[str]] = []  # ["full-time", "part-time"]
    salary_range_min: Optional[float] = None
    salary_range_max: Optional[float] = None

class EmailRequest(BaseModel):
    candidate_id: int
    subject: Optional[str] = "Interview Invitation"
    message: Optional[str] = None
