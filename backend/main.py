from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
import os
from dotenv import load_dotenv

from database import get_db, engine
from models import Base, Candidate
from schemas import CandidateResponse, SearchFilters, CandidateCreate
from services.candidate_service import CandidateService

load_dotenv()

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Job Candidate Selection API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Next.js default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

candidate_service = CandidateService()

@app.get("/")
async def root():
    return {"message": "Job Candidate Selection API"}

@app.post("/candidates/bulk", response_model=List[CandidateResponse])
async def create_candidates_bulk(
    candidates: List[CandidateCreate],
    db: Session = Depends(get_db)
):
    """Create multiple candidates from JSON data"""
    return candidate_service.create_candidates_bulk(candidates, db)

@app.post("/candidates/search", response_model=List[CandidateResponse])
async def search_candidates(
    filters: SearchFilters,
    page: int = 1,
    page_size: int = 10,
    db: Session = Depends(get_db)
):
    """Search and filter candidates with pagination"""
    return candidate_service.search_candidates(filters, page, page_size, db)

@app.get("/candidates/{candidate_id}", response_model=CandidateResponse)
async def get_candidate(candidate_id: int, db: Session = Depends(get_db)):
    """Get detailed candidate information"""
    candidate = candidate_service.get_candidate_by_id(candidate_id, db)
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    return candidate


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
