# ServHub

**Find. Book. Fix.** — A full-stack local service booking platform with React/Vite, Express/Socket.IO, PostgreSQL (with in-memory fallback), and Capacitor Android packaging.

## Structure
- `frontend/` — React 18, TypeScript, Vite, Tailwind CSS, Leaflet maps, Zustand
- `backend/` — Express, Socket.IO, JWT auth with Gmail SMTP OTP verification, PostgreSQL / in-memory DB
- `android/` — Capacitor Android project
- `docker-compose.yml` — Local PostgreSQL 15 setup

## Getting Started
1. Copy `.env.example` to `backend/.env` and fill in your JWT secrets and Gmail SMTP App Password.
2. Start backend: `cd backend && npm install && npm run dev`
3. Start frontend: `cd frontend && npm install && npm run dev`
