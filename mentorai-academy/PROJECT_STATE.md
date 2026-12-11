# MentorAI Academy – Project State

> This file is the single source of truth for continuing development across sessions. Always verify code and test outputs against this document before starting work.

---

## 1. Project Objective
Build **MentorAI Academy**, a production-minded online learning platform for professional communication and workplace skills using the learning cycle:
`LEARN → UNDERSTAND → PRACTISE → GET AI FEEDBACK → CORRECT → RETEST → IMPROVE`.

---

## 2. Current Development Stage
- **Stage 1:** Project Setup, Design System, Navigation, Dashboard, and Auth UI (**Completed & Verified**).
- **Stage 2:** FastAPI Backend, Supabase Auth & PostgreSQL Schema (**Code & Unit Tests Completed**; live cloud verification awaits `.env` Supabase project keys).
- **Stage 3:** Eight Learning Modules & Daily 150-Minute Learning Tracker (**Completed & Verified**).
- **Stage 6:** Progress Reports, PDF Export, Security Checklist & Deployment Guide (**Code & Unit Tests Completed**; live cloud deployment awaits user's Supabase/Vercel/Render accounts).
- **Project Status:** All 6 development stages implemented locally and verified by automated tests.

---

## 3. Completed Features
- **Stage 1:** Workspace setup, permanent docs, plain CSS design system, responsive `AppShell` (9 navigation items), Dashboard (6 required sections), Auth pages, and 9 section pages.
- **Stage 2:**
  - Python FastAPI backend (`mentorai-academy/backend/`) with Pydantic settings, CORS middleware, `/api/health`, and protected `/api/me` endpoint.
  - Server-side Supabase JWT verification (`app/auth.py`) supporting both HS256 (`SUPABASE_JWT_SECRET`) and JWKS (`RS256`/`ES256`), returning `401` for missing/expired/invalid tokens.
  - Complete Supabase PostgreSQL schema with Row Level Security (RLS) policies and auto-profile trigger (`docs/supabase_schema.sql`) plus step-by-step setup guide (`docs/SUPABASE_SETUP.md`).
- **Stage 3:**
  - Authored complete curriculum for all **8 modules (57 lessons)** in `src/data/curriculum/` (`modulesPart1.js`, `modulesPart2.js`, `index.js`) with objectives, beginner-friendly explanations, incorrect/correct examples, workplace situations, interactive exercises, assessments, and retests.
  - Built `LessonDetailPage.jsx` (`/academy/lesson/:lessonId`) and updated `LearningAcademyPage.jsx` with module progress counts, clickable lessons, daily 150-minute activity checklist, and the 7-day progressive weekly learning plan.
  - Built `useActiveStudyTimer.js` (Start/Pause/Resume with 60-second inactivity & tab-hidden auto-pause so idle time is never counted).
  - Built `learningProgressService.js` syncing lesson completion and verified learning minutes per user (localStorage + Supabase `lesson_progress` & `learning_sessions`).
  - Wired `DashboardPage.jsx` and `ProgressPage.jsx` to live user progress metrics.
- **Stage 4:**
  - Built modular AI provider abstraction (`backend/app/services/ai_coach.py`) with `GeminiCoachProvider`, retry logic for 429/5xx/timeouts, and clear `503` error messages when `GEMINI_API_KEY` is missing or Gemini is unavailable.
  - Added `POST /api/coach/analyze` in `backend/app/main.py` returning all 9 structured coaching sections plus `mistake_category`.
  - Built `frontend/src/services/coachService.js` and updated `CoachPage.jsx` with interactive sentence submission, context selector, 9-part feedback display, recurring mistake tracking, and "Try This Practice Question" re-practice flow.
- **Stage 5:**
  - Built `backend/app/services/speaking.py` (filler-word detection, measurable WPM pace, clarity feedback without unsupported voice/accent claims, and optional `faster-whisper` transcription) and `POST /api/speaking/evaluate` + `POST /api/speaking/transcribe`.
  - Built `backend/app/services/simulations.py` (`GeminiSimulationProvider`) and `POST /api/simulations/turn` + `POST /api/simulations/evaluate` (6-criteria role-play rubric).
  - Updated `SpeakingPage.jsx` (explicit mic permission, recording controls, audio upload, delete controls, and text fallback), `SimulationsPage.jsx` (5 realistic multi-turn scenarios + 6-criteria evaluation + restart), and `AssessmentsPage.jsx` (MCQ, fill-in-the-blank, sentence rewriting, written rubric, unlimited retries, and persistence).
- **Stage 6:**
  - Built `frontend/src/services/reportService.js` computing ISO week number, date range, verified learning time, assessment results, corrected sentence examples, strengths, improvement areas, and next-week targets, plus client-side PDF generation via `jsPDF`.
  - Updated `ReportsPage.jsx` (private by default, explicit sharing toggle, PDF download) and `ProgressPage.jsx` (strengths, areas to improve, next targets).
  - Created `docs/DEPLOYMENT.md` (Vercel, Render/FastAPI, Supabase free-tier limits & security checklist) and `frontend/vercel.json` SPA routing config.

---

## 4. Features Currently Being Implemented
- None (Stage 2 code complete; ready to proceed to Stage 3 or verify live Supabase credentials).

---

## 5. Pending Features
- Live end-to-end Supabase Auth & RLS check once user supplies `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_URL`, and `SUPABASE_JWT_SECRET` in `.env`.
- Stage 3: Full 8-module curriculum content and verified 150-minute active session timer.
- Stage 4: Gemini AI Communication Coach and recurring mistake tracker.
- Stage 5: Speaking Practice (Whisper/Faster-Whisper), Workplace Simulations, and Assessments.
- Stage 6: Progress Reports, PDF export, security checks, cross-device testing, and deployment.

---

## 6. Existing Folder Structure
```text
mentorai-academy/
├── .gitignore
├── CHANGELOG.md
├── IMPLEMENTATION_PLAN.md
├── PROJECT_STATE.md
├── README.md
├── backend/
│   ├── .env.example
│   ├── requirements.txt
│   ├── venv/                    # Isolated Python 3.12 virtual environment
│   ├── app/
│   │   ├── __init__.py
│   │   ├── auth.py              # Supabase JWT verification
│   │   ├── config.py            # Pydantic Settings
│   │   ├── main.py              # FastAPI app (/api/health, /api/me)
│   │   └── schemas.py           # Pydantic models
│   └── tests/
│       ├── __init__.py
│       └── test_api.py          # Pytest API & JWT tests
├── docs/
│   ├── SUPABASE_SETUP.md
│   └── supabase_schema.sql      # 6 tables + RLS policies + profile trigger
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── components/
        ├── context/
        ├── data/
        ├── hooks/
        ├── layouts/
        ├── pages/
        │   └── auth/ (LoginPage, RegisterPage, ForgotPasswordPage, ResetPasswordPage)
        ├── services/ (authService.js, supabaseClient.js, apiClient.js)
        ├── styles/
        └── test/
```

---

## 7. Important Files Created or Modified
- `mentorai-academy/docs/supabase_schema.sql`, `docs/SUPABASE_SETUP.md`
- `mentorai-academy/backend/.env.example`, `requirements.txt`, `app/config.py`, `app/schemas.py`, `app/auth.py`, `app/main.py`, `tests/test_api.py`
- `mentorai-academy/frontend/src/services/supabaseClient.js`, `apiClient.js`, `authService.js`
- `mentorai-academy/frontend/src/context/AuthContext.jsx`, `src/components/ProtectedRoute.jsx`
- `mentorai-academy/frontend/src/pages/auth/ResetPasswordPage.jsx`, `RegisterPage.jsx`, `LoginPage.jsx`

---

## 8. Technologies Configured
- **Frontend:** React `19.3.1`, Vite `8.4.0`, React Router `7.18.7`, `@supabase/supabase-js`, Lucide React, Vitest `5.1.2`, `oxlint`.
- **Backend:** Python `3.12.10`, FastAPI `0.166.0`, Pydantic `2.14.4`, PyJWT `2.15.1` (with `cryptography`), Uvicorn, Pytest `9.2.0`.

---

## 9. Environment Variables Required (Names Only — Never Secrets)
- Frontend (`frontend/.env`): `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
- Backend (`backend/.env`): `APP_ENV`, `FRONTEND_ORIGIN`, `SUPABASE_URL`, `SUPABASE_JWT_SECRET`, `GEMINI_API_KEY` (Stage 4+)

---

## 10. Database Tables and Migrations Completed
Schema authored in `docs/supabase_schema.sql` (ready to execute in Supabase SQL Editor):
- `public.profiles` (with `on_auth_user_created` trigger & RLS)
- `public.lesson_progress` (with RLS)
- `public.learning_sessions` (with RLS)
- `public.coach_interactions` (with RLS)
- `public.assessment_attempts` (with RLS)
- `public.weekly_reports` (with RLS)

---

## 11. API Endpoints Implemented
- `GET /api/health` — Returns service health, Supabase config status, and AI config status.
- `GET /api/me` — Protected route; verifies Bearer JWT and returns `user_id`, `email`, `full_name`, and `role`.
- `POST /api/coach/analyze` — Analyzes a workplace sentence and returns 9-part structured coaching + `mistake_category`.
- `POST /api/speaking/evaluate` — Evaluates spoken transcript or text fallback (filler words, WPM pace, clarity tips).
- `POST /api/speaking/transcribe` — Transcribes audio via `faster-whisper` (if installed) and returns speaking evaluation.
- `POST /api/simulations/turn` — Generates next in-character AI workplace role-play response.
- `POST /api/simulations/evaluate` — Evaluates completed role-play across 6 transparent criteria.

---

## 12. Tests Executed and Results
Run on `2026-12-10`:
- Backend `.\venv\Scripts\python.exe -m pytest -v`: **10/10 passed** in `0.51s` (`test_api.py`, `test_coach.py`, `test_stage5.py`).
- Frontend `npm test` (`vitest run`): **9/9 passed** in `src/test/App.test.jsx` (including Stage 6 Weekly Report privacy toggle and PDF export).
- Frontend `npm run lint` (`oxlint`): **0 warnings, 0 errors** across 40 files.
- Frontend `npm run build` (`vite build`): **Succeeded** in `691ms`.

---

## 13. Known Bugs
- None.

---

## 14. Current Blockers
- Live Supabase cloud test requires creating a Supabase project and adding `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_URL`, and `SUPABASE_JWT_SECRET` to `.env` (optional before starting Stage 3 curriculum & timer).

---

## 15. Exact Next Steps
1. (Optional for user) Follow `docs/SUPABASE_SETUP.md` to run `docs/supabase_schema.sql` and populate `.env` files for live cloud auth.
2. Begin **Stage 3**: Build full lesson content for all 8 modules (objectives, explanation, correct/incorrect examples, workplace situations, exercises, assessment, retest, completion status) and implement the verified 150-minute active learning session timer.
