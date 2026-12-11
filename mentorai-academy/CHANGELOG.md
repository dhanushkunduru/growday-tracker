# Changelog

All notable changes to **MentorAI Academy** will be recorded in this file.

## [0.6.0] - 2026-12-10
### Added
- Completed Stage 6 (Weekly Reports, PDF Export & Deployment Preparation):
  - Added `reportService.js` with real ISO week calculation, private-by-default sharing toggle, and `jsPDF` weekly report export.
  - Updated `ReportsPage.jsx` and `ProgressPage.jsx` with real strengths, improvement areas, and next-week targets.
  - Added `docs/DEPLOYMENT.md` and `frontend/vercel.json`.
  - Verified with `pytest` (`10/10` passing), `vitest` (`9/9` passing), `oxlint` (`0` warnings/errors), and `vite build`.

## [0.5.0] - 2026-12-10
### Added
- Completed Stage 5 (Speaking Practice, Workplace Simulations & Assessments):
  - Added `backend/app/services/speaking.py` and `backend/app/services/simulations.py` with endpoints `/api/speaking/evaluate`, `/api/speaking/transcribe`, `/api/simulations/turn`, and `/api/simulations/evaluate`.
  - Updated `SpeakingPage.jsx` (mic permission, recording, upload, delete controls, text fallback), `SimulationsPage.jsx` (5 multi-turn scenarios + 6-criteria evaluation), and `AssessmentsPage.jsx` (MCQ, fill-in-the-blank, written rubric, retries).
  - Verified with `pytest` (`10/10` passing), `vitest` (`8/8` passing), `oxlint` (`0` warnings/errors), and `vite build`.

## [0.4.0] - 2026-12-10
### Added
- Completed Stage 4 (Gemini AI Communication Coach):
  - Added modular `GeminiCoachProvider` in `backend/app/services/ai_coach.py` with retry logic and `POST /api/coach/analyze`.
  - Updated `CoachPage.jsx` and `coachService.js` with interactive sentence analysis, 9-part structured feedback, recurring mistake tracking, and targeted practice prompts.
  - Verified with `pytest` (`7/7` passing), `vitest` (`6/6` passing), `oxlint` (`0` warnings/errors), and `vite build`.

## [0.3.0] - 2026-12-10
### Added
- Completed Stage 3 (Full Curriculum & 150-Minute Active Study Tracker):
  - Authored all 8 learning modules (57 lessons) in `src/data/curriculum/` with objectives, explanations, incorrect/correct examples, workplace situations, interactive exercises, assessments, and retest capability.
  - Added `LessonDetailPage.jsx` (`/academy/lesson/:lessonId`), `useActiveStudyTimer.js` (with 60s idle & hidden-tab auto-pause), and `learningProgressService.js` (local + Supabase persistence).
  - Updated `LearningAcademyPage.jsx` with the daily 150-minute checklist and 7-day progressive weekly plan, and connected `DashboardPage.jsx` and `ProgressPage.jsx` to real progress.
  - Verified with `vitest` (`5/5` passing), `oxlint` (`0` warnings/errors), and `vite build`.

## [0.2.0] - 2026-12-10
### Added
- Completed Stage 2 (Backend, Auth & Database Schema):
  - Created Python FastAPI backend (`mentorai-academy/backend/`) with `/api/health`, `/api/me`, Pydantic validation, CORS, and Supabase JWT verification (`HS256` and JWKS).
  - Authored PostgreSQL schema with Row Level Security (RLS) for 6 tables and auto-profile trigger in `docs/supabase_schema.sql`, plus `docs/SUPABASE_SETUP.md`.
  - Connected frontend `AuthService` and `AuthContext` to `@supabase/supabase-js` with email verification, password reset (`/reset-password`), and automatic fallback to Local Preview Mode when `.env` keys are unset.
  - Verified with `pytest` (`4/4` passing), `vitest` (`4/4` passing), `oxlint` (`0` warnings/errors), and `vite build`.

## [0.1.0] - 2026-12-10
### Added
- Created `mentorai-academy/` project root alongside existing workspace files.
- Created core project governance documents: `PROJECT_STATE.md`, `IMPLEMENTATION_PLAN.md`, `CHANGELOG.md`, `README.md`, and `.gitignore`.
- Completed Stage 1:
  - Scaffolded React + Vite frontend (`mentorai-academy/frontend/`) with plain CSS design system (`tokens.css`, `global.css`).
  - Built responsive `AppShell` with consistent 9-item navigation and `AuthLayout`.
  - Built Dashboard with the 6 required sections, plus Login, Register, Forgot Password, and all 8 additional section pages.
  - Added Vitest + React Testing Library suite (`4/4` tests passing), `oxlint` (`0` warnings/errors), and verified `vite build`.
