import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface WorkExperience {
  company?: string;
  roleName?: string;
}

export interface Degree {
  degree?: string;
  subject?: string;
  school?: string;
  gpa?: string;
  startDate?: string;
  endDate?: string;
  originalSchool?: string;
  isTop50?: boolean;
}

export interface Education {
  highest_level?: string;
  degrees?: Degree[];
}

export interface Candidate {
  id: number;
  name: string;
  email: string;
  phone?: string;
  location?: string;
  submitted_at?: string;
  work_availability?: string[];
  annual_salary_expectation?: Record<string, string>;
  work_experiences?: WorkExperience[];
  education?: Education;
  skills?: string[];
  years_of_experience?: number;
  full_time_salary?: number;
  part_time_salary?: number;
}

export interface SearchFilters {
  job_title?: string;
  job_description_skills?: string;
  min_years_experience?: number;
  work_availability?: string[];
  salary_range_min?: number;
  salary_range_max?: number;
}

export const candidateApi = {
  searchCandidates: async (filters: SearchFilters, page = 1, pageSize = 10): Promise<Candidate[]> => {
    const response = await api.post(`/candidates/search?page=${page}&page_size=${pageSize}`, filters);
    return response.data;
  },

  getCandidate: async (id: number): Promise<Candidate> => {
    const response = await api.get(`/candidates/${id}`);
    return response.data;
  },

};

export default api;
