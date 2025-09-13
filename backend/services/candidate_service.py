from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from typing import List, Optional
from datetime import datetime
import re
from models import Candidate
from schemas import CandidateCreate, CandidateResponse, SearchFilters, WorkExperience, Education
from services.embedding_service import EmbeddingService

class CandidateService:
    def __init__(self):
        self.embedding_service = EmbeddingService()
    
    def _parse_salary(self, salary_str: str) -> Optional[float]:
        """Parse salary string and extract numeric value"""
        try:
            if not salary_str:
                return None
            # Remove dollar sign and any non-numeric characters except decimal point
            clean_salary = re.sub(r'[^\d.]', '', salary_str)
            return float(clean_salary) if clean_salary else None
        except (ValueError, TypeError):
            return None
    
    def _calculate_years_of_experience(self, education_data: dict) -> int:
        """Calculate years of experience based on latest degree completion"""
        try:
            if not education_data or not education_data.get('degrees'):
                return 0
            
            current_year = datetime.now().year
            latest_end_year = 0
            
            for degree in education_data.get('degrees', []):
                end_date = degree.get('endDate', '')
                if end_date and end_date.isdigit():
                    year = int(end_date)
                    if year > latest_end_year:
                        latest_end_year = year
            
            if latest_end_year > 0:
                return max(0, current_year - latest_end_year)
            return 0
        except (ValueError, TypeError):
            return 0
    
    def _create_job_titles_text(self, work_experiences: List[dict]) -> str:
        """Create concatenated string of job titles for embedding"""
        if not work_experiences:
            return ""
        
        job_titles = []
        for exp in work_experiences:
            if exp.get('roleName'):
                job_titles.append(exp['roleName'])
        
        return " ".join(job_titles)
    
    def _create_skills_text(self, skills: List[str]) -> str:
        """Create concatenated string of skills for embedding"""
        if not skills:
            return ""
        return " ".join(skills)
    
    def _parse_submitted_at(self, submitted_at_str: str) -> Optional[datetime]:
        """Parse submitted_at string to datetime"""
        try:
            if not submitted_at_str:
                return None
            # Handle format: "2025-01-29 01:36:50.000000"
            return datetime.strptime(submitted_at_str.split('.')[0], "%Y-%m-%d %H:%M:%S")
        except (ValueError, TypeError):
            return None
    
    def create_candidates_bulk(self, candidates_data: List[CandidateCreate], db: Session) -> List[CandidateResponse]:
        """Create multiple candidates with embeddings"""
        created_candidates = []
        
        for candidate_data in candidates_data:
            try:
                # Parse and validate data
                work_experiences_dict = [exp.dict() if hasattr(exp, 'dict') else exp for exp in (candidate_data.work_experiences or [])]
                education_dict = candidate_data.education.dict() if candidate_data.education else {}
                skills_list = candidate_data.skills or []
                
                # Calculate derived fields
                years_exp = self._calculate_years_of_experience(education_dict)
                
                # Parse salaries
                salary_expectations = candidate_data.annual_salary_expectation or {}
                full_time_salary = self._parse_salary(salary_expectations.get('full-time', ''))
                part_time_salary = self._parse_salary(salary_expectations.get('part-time', ''))
                
                # Create embeddings
                job_titles_text = self._create_job_titles_text(work_experiences_dict)
                skills_text = self._create_skills_text(skills_list)
                
                job_titles_embedding = self.embedding_service.create_embedding(job_titles_text)
                skills_embedding = self.embedding_service.create_embedding(skills_text)
                
                # Create candidate record
                candidate = Candidate(
                    name=candidate_data.name,
                    email=candidate_data.email,
                    phone=candidate_data.phone,
                    location=candidate_data.location,
                    submitted_at=self._parse_submitted_at(candidate_data.submitted_at),
                    work_availability=candidate_data.work_availability,
                    annual_salary_expectation=candidate_data.annual_salary_expectation,
                    work_experiences=work_experiences_dict,
                    education=education_dict,
                    skills=skills_list,
                    years_of_experience=years_exp,
                    full_time_salary=full_time_salary,
                    part_time_salary=part_time_salary,
                    job_titles_embedding=self.embedding_service.embedding_to_string(job_titles_embedding) if job_titles_embedding else None,
                    skills_embedding=self.embedding_service.embedding_to_string(skills_embedding) if skills_embedding else None
                )
                
                db.add(candidate)
                db.commit()
                db.refresh(candidate)
                
                created_candidates.append(self._to_response(candidate))
                
            except Exception as e:
                print(f"Error creating candidate {candidate_data.name}: {e}")
                db.rollback()
                continue
        
        return created_candidates
    
    def search_candidates(self, filters: SearchFilters, page: int, page_size: int, db: Session) -> List[CandidateResponse]:
        """Search candidates using multi-stage filtering with priority"""
        
        # Start with all candidates
        query = db.query(Candidate)
        
        # Stage 1: Job Title Similarity (Top 50)
        candidates_stage1 = []
        if filters.job_title:
            job_title_embedding = self.embedding_service.create_embedding(filters.job_title)
            if job_title_embedding:
                all_candidates = query.all()
                candidates_with_similarity = []
                
                for candidate in all_candidates:
                    if candidate.job_titles_embedding:
                        candidate_embedding = self.embedding_service.string_to_embedding(candidate.job_titles_embedding)
                        if candidate_embedding:
                            similarity = self.embedding_service.calculate_similarity(job_title_embedding, candidate_embedding)
                            candidates_with_similarity.append((candidate, similarity))
                
                # Sort by similarity and take top 50
                candidates_with_similarity.sort(key=lambda x: x[1], reverse=True)
                candidates_stage1 = [c[0] for c in candidates_with_similarity[:100]]
            else:
                candidates_stage1 = query.all()
        else:
            candidates_stage1 = query.all()
        
        # Stage 2: Job Description/Skills Similarity (Top 30 from stage 1)
        candidates_stage2 = []
        if filters.job_description_skills and candidates_stage1:
            skills_embedding = self.embedding_service.create_embedding(filters.job_description_skills)
            if skills_embedding:
                candidates_with_similarity = []
                
                for candidate in candidates_stage1:
                    if candidate.skills_embedding:
                        candidate_embedding = self.embedding_service.string_to_embedding(candidate.skills_embedding)
                        if candidate_embedding:
                            similarity = self.embedding_service.calculate_similarity(skills_embedding, candidate_embedding)
                            candidates_with_similarity.append((candidate, similarity))
                
                # Sort by similarity and take top 30
                candidates_with_similarity.sort(key=lambda x: x[1], reverse=True)
                candidates_stage2 = [c[0] for c in candidates_with_similarity[:30]]
            else:
                candidates_stage2 = candidates_stage1[:30]
        else:
            candidates_stage2 = candidates_stage1
        
        # Stage 3: Years of Experience Filter
        candidates_stage3 = candidates_stage2
        if filters.min_years_experience is not None:
            candidates_stage3 = [
                c for c in candidates_stage2 
                if c.years_of_experience is not None and c.years_of_experience >= filters.min_years_experience
            ]
        
        # Stage 4: Work Availability Filter
        candidates_stage4 = candidates_stage3
        if filters.work_availability:
            candidates_stage4 = []
            for candidate in candidates_stage3:
                if candidate.work_availability:
                    # Check if any of the candidate's availability matches any of the required availability
                    if any(avail in candidate.work_availability for avail in filters.work_availability):
                        candidates_stage4.append(candidate)
        
        # Stage 5: Salary Range Filter and Sorting
        final_candidates = []
        for candidate in candidates_stage4:
            salary_to_check = None
            
            # Determine which salary to use based on availability
            if filters.work_availability:
                if "full-time" in filters.work_availability and candidate.full_time_salary:
                    salary_to_check = candidate.full_time_salary
                elif "part-time" in filters.work_availability and candidate.part_time_salary:
                    salary_to_check = candidate.part_time_salary
            else:
                # Use full-time salary by default, fallback to part-time
                salary_to_check = candidate.full_time_salary or candidate.part_time_salary
            
            # Apply salary range filter
            if salary_to_check is not None:
                if filters.salary_range_min is not None and salary_to_check < filters.salary_range_min:
                    continue
                if filters.salary_range_max is not None and salary_to_check > filters.salary_range_max:
                    continue
            
            final_candidates.append(candidate)
        
        # Apply pagination
        start_index = (page - 1) * page_size
        end_index = start_index + page_size
        paginated_candidates = final_candidates[start_index:end_index]
        
        return [self._to_response(candidate) for candidate in paginated_candidates]
    
    def get_candidate_by_id(self, candidate_id: int, db: Session) -> Optional[CandidateResponse]:
        """Get candidate by ID"""
        candidate = db.query(Candidate).filter(Candidate.id == candidate_id).first()
        if candidate:
            return self._to_response(candidate)
        return None
    
    def _to_response(self, candidate: Candidate) -> CandidateResponse:
        """Convert Candidate model to response schema"""
        # Convert work experiences
        work_experiences = []
        if candidate.work_experiences:
            for exp in candidate.work_experiences:
                work_experiences.append(WorkExperience(**exp))
        
        # Convert education
        education = None
        if candidate.education:
            education = Education(**candidate.education)
        
        return CandidateResponse(
            id=candidate.id,
            name=candidate.name,
            email=candidate.email,
            phone=candidate.phone,
            location=candidate.location,
            submitted_at=candidate.submitted_at,
            work_availability=candidate.work_availability,
            annual_salary_expectation=candidate.annual_salary_expectation,
            work_experiences=work_experiences,
            education=education,
            skills=candidate.skills,
            years_of_experience=candidate.years_of_experience,
            full_time_salary=candidate.full_time_salary,
            part_time_salary=candidate.part_time_salary
        )
