# Kundli — वैदिक जन्म पत्रिका (Vedic Janma Patrika)

Full-stack Vedic Kundli web application built with **React (TypeScript + Vite)**, **FastAPI**, and **Docker**.

## Project Structure

- `backend/` — FastAPI service (`/api/health`, `/api/kundli`) powered by LangChain & Groq
- `frontend/` — React + TypeScript editorial Panchang UI with North Indian Lagna Kundli SVG chart & print layout
- `docker-compose.yml` — Multi-container setup (FastAPI backend + Nginx-served React frontend)
- `Kundaly.py` — Original CLI script (preserved)

## Run with Docker

1. Ensure `.env` exists in the project root with your `GROQ_API_KEY` (see `.env.example`).
2. Build and start both containers:

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend API Docs: http://localhost:8000/docs

## Run Locally (Without Docker)

### Backend
```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend dev server runs at http://localhost:5173 and proxies `/api/*` to `http://127.0.0.1:8000`.
#
