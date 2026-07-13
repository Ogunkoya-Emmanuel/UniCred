# UniCred

Verified skill and reputation network for university students — built for SEES Hackathon '26.

Students create verified profiles (skills, portfolio, faculty), get discovered by others
searching for tutors, designers, programmers, and other campus talent, and build a track
record through reviews and endorsements instead of relying on word-of-mouth WhatsApp groups.

## Project structure
unicred/
├── backend/      FastAPI backend (Python)
├── frontend/      React frontend (Vite)
└── README.md

## Quick start

You need both running at the same time — backend first.

### 1. Backend
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload

Runs at `http://127.0.0.1:8000`. Interactive API docs at `http://127.0.0.1:8000/docs`.

### 2. Frontend

In a second terminal:
cd frontend
npm install
npm run dev

Opens at `http://localhost:5173`.

The frontend points at `http://127.0.0.1:8000` by default — see `frontend/README.md` for
how to change this once the backend is deployed.

## Tech stack

- **Backend:** FastAPI, SQLAlchemy, SQLite (swappable to Postgres via `DATABASE_URL`), JWT auth
- **Frontend:** React (Vite), plain CSS, no router (state-based navigation)

## Features

- Verified student profiles (skills, portfolio, bio, faculty)
- Search/filter by skill or faculty, ranked by rating
- Reviews and star ratings
- Lightweight skill endorsements
- Skill request board (post a need, get matched to profiles)
- Faculty leaderboard

## Team

Team UniCred


## Deployment

- Backend: deploy `backend/` to Render or Railway (see `backend/README.md`)
- Frontend: deploy `frontend/` to Vercel or Netlify, pointing `VITE_API_BASE` at the deployed backend URL