# Job Candidate Selection System

An AI-powered candidate filtering and selection system built with FastAPI backend and Next.js frontend. The system uses Gemini embeddings for semantic similarity search and implements multi-stage filtering with priority ordering.

## Features

- **Multi-stage Filtering**: 
  1. Job Title similarity (top 50 candidates)
  2. Skills/Job Description similarity (top 30 from stage 1)
  3. Years of experience filter
  4. Work availability filter
  5. Salary range filter and sorting

- **AI-Powered Search**: Uses Google Gemini embeddings for semantic similarity
- **Robust Data Handling**: Handles missing/broken data gracefully
- **Email Integration**: Send interview invitations to candidates
- **Responsive UI**: Modern, expandable candidate cards with pagination
- **Real-time Search**: Instant filtering and results

## Tech Stack

### Backend
- **FastAPI**: Modern Python web framework
- **SQLAlchemy**: ORM for database operations
- **SQLite**: Database for storing candidates and embeddings
- **Google Gemini**: AI embeddings for similarity search
- **FastAPI-Mail**: Email service integration

### Frontend
- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **Axios**: HTTP client for API calls
- **React Hot Toast**: User notifications

## Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 16+
- Google Gemini API key
- Email credentials (Gmail recommended)

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Create virtual environment**:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Environment configuration**:
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` with your credentials:
   ```
   GEMINI_API_KEY=your_gemini_api_key_here
   EMAIL_USERNAME=your_email@gmail.com
   EMAIL_PASSWORD=your_app_password
   EMAIL_FROM=your_email@gmail.com
   EMAIL_PORT=587
   EMAIL_SERVER=smtp.gmail.com
   ```

5. **Start the backend server**:
   ```bash
   python main.py
   ```
   
   The API will be available at `http://localhost:8000`

6. **Load sample data** (in a new terminal):
   ```bash
   cd backend
   python load_sample_data.py
   ```

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```
   
   The application will be available at `http://localhost:3000`

## API Documentation

Once the backend is running, visit `http://localhost:8000/docs` for interactive API documentation.

### Key Endpoints

- `POST /candidates/bulk` - Upload multiple candidates
- `POST /candidates/search` - Search candidates with filters
- `GET /candidates/{id}` - Get candidate details
- `POST /candidates/{id}/email` - Send interview invitation

## Data Structure

### Candidate Data Format
```json
{
  "name": "Candidate Name",
  "email": "email@example.com",
  "phone": "1234567890",
  "location": "Country/City",
  "submitted_at": "2025-01-29 01:36:50.000000",
  "work_availability": ["full-time", "part-time"],
  "annual_salary_expectation": {
    "full-time": "$50000"
  },
  "work_experiences": [
    {
      "company": "Company Name",
      "roleName": "Job Title"
    }
  ],
  "education": {
    "highest_level": "Bachelor's Degree",
    "degrees": [
      {
        "degree": "Bachelor's Degree",
        "subject": "Computer Science",
        "school": "University Name",
        "endDate": "2020"
      }
    ]
  },
  "skills": ["Skill1", "Skill2", "Skill3"]
}
```

## Search Filters

The system supports the following filters with priority ordering:

1. **Job Title** (String): Semantic similarity search on work experience roles
2. **Job Description/Skills** (String): Semantic similarity search on candidate skills
3. **Years of Experience** (Integer): Minimum years calculated from degree completion
4. **Work Availability** (Array): ["full-time", "part-time"]
5. **Salary Range** (Numbers): Min and max salary expectations

## Usage

1. Start both backend and frontend servers
2. Open `http://localhost:3000` in your browser
3. Use the search filters to find candidates
4. View candidate details by expanding cards
5. Send interview invitations via email button

## Notes

- The system handles broken/missing data gracefully
- Salary expectations are parsed automatically (removes $ signs)
- Years of experience calculated from latest degree completion to current year
- Embeddings are created automatically when candidates are uploaded
- Email service requires proper SMTP configuration

## Troubleshooting

- **Gemini API errors**: Ensure your API key is valid and has quota
- **Email issues**: Use Gmail app passwords for authentication
- **Database issues**: Delete `candidates.db` to reset the database
- **CORS errors**: Ensure backend CORS is configured for your frontend URL
