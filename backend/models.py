from sqlalchemy import Column, Integer, String, DateTime, JSON, Float, Text
from sqlalchemy.sql import func
from database import Base

class Candidate(Base):
    __tablename__ = "candidates"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    phone = Column(String, nullable=True)
    location = Column(String, nullable=True)
    submitted_at = Column(DateTime, nullable=True)
    
    # Work availability as JSON array
    work_availability = Column(JSON, nullable=True)
    
    # Salary expectations as JSON object
    annual_salary_expectation = Column(JSON, nullable=True)
    
    # Work experiences as JSON array
    work_experiences = Column(JSON, nullable=True)
    
    # Education as JSON object
    education = Column(JSON, nullable=True)
    
    # Skills as JSON array
    skills = Column(JSON, nullable=True)
    
    # Embeddings for similarity search
    job_titles_embedding = Column(Text, nullable=True)  # Stored as comma-separated floats
    skills_embedding = Column(Text, nullable=True)  # Stored as comma-separated floats
    
    # Computed fields for filtering
    years_of_experience = Column(Integer, nullable=True)
    full_time_salary = Column(Float, nullable=True)
    part_time_salary = Column(Float, nullable=True)
    
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
