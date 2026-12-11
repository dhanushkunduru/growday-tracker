# MentorAI Academy – Implementation Plan

This checklist tracks all six development stages of MentorAI Academy. Every stage must be verified and tested before advancing.

---

## Stage 1 – Project Setup, Design System, Navigation, Dashboard & Auth UI
- [x] Inspect workspace and initialize `mentorai-academy/` project structure
- [x] Create permanent documentation (`PROJECT_STATE.md`, `IMPLEMENTATION_PLAN.md`, `CHANGELOG.md`, `README.md`, `.gitignore`)
- [x] Initialize React + Vite frontend with `react-router-dom` and plain CSS design system (navy/soft blue/white, clean typography, responsive layout)
- [x] Build shared `AppShell` layout with consistent 9-item navigation across desktop, tablet, and mobile:
  - [x] Dashboard
  - [x] Learning Academy
  - [x] AI Communication Coach
  - [x] Speaking Practice
  - [x] Workplace Simulations
  - [x] Assessments
  - [x] My Progress
  - [x] Weekly Reports
  - [x] Settings
- [x] Build clean Dashboard containing only the 6 required sections:
  1. Welcome message
  2. Today's learning task (150-minute daily plan summary)
  3. Continue Learning button
  4. Simple weekly progress
  5. Completed modules
  6. Main learning sections
- [x] Build Login, Register, and Forgot Password pages with form validation and Stage 1 local preview authentication + protected route wrapper
- [x] Create structured initial pages for all 9 navigation routes with zero broken buttons
- [x] Install and run frontend tests (Vitest + React Testing Library) and verify production build (`npm run build`)

---

## Stage 2 – FastAPI Backend, Supabase Auth & PostgreSQL Schema
- [x] Set up Python FastAPI backend (`backend/`) with Pydantic validation, CORS, and `/api/health` endpoint
- [x] Design and document PostgreSQL schema with Row Level Security (RLS) policies in `docs/` and SQL migration files
- [x] Configure Supabase Auth (email/password registration, email verification, login, logout, password reset)
- [x] Connect frontend `AuthContext` to real Supabase Auth sessions (multi-device persistence)
- [x] Enforce protected routes and server-side JWT verification in FastAPI
- [ ] Test live cloud registration, login, logout, password reset, and RLS isolation (unit/JWT tests passed; live test runs once `.env` Supabase keys are added)

---

## Stage 3 – Eight Learning Modules & Daily 150-Minute Learning Tracker
- [x] Build full curriculum database/content for Modules 1–8 (each with objectives, explanation, correct/incorrect examples, workplace situations, exercises, assessment, retest, completion status)
- [x] Implement active session timer (start, pause, resume, idle prevention, verified learning time saved to database)
- [x] Implement 150-minute daily schedule breakdown and weekly progressively harder plan
- [x] Persist lesson completion and cross-device resume state in Supabase PostgreSQL
- [x] Test curriculum navigation, completion flow, and verified time tracking

---

## Stage 4 – Gemini AI Communication Coach
- [x] Build modular AI service layer in FastAPI for Gemini API (with retry handling and fallback errors)
- [x] Implement AI Communication Coach endpoint & UI returning all 9 structured coaching sections
- [x] Implement recurring mistake tracking and adaptive follow-up practice questions
- [x] Ensure non-AI lessons/exercises continue working if Gemini API is unavailable
- [x] Test AI coaching, error handling, and mistake memory

---

## Stage 5 – Speaking Practice, Workplace Simulations & Assessments
- [x] Build Speaking Practice UI with microphone permission request, recording controls, audio upload, delete controls, and text fallback
- [x] Integrate Whisper / Faster-Whisper transcription in FastAPI + filler word / pace / clarity analysis (without unsupported character/rudeness voice claims)
- [x] Build Workplace Simulations (interactive AI role-play scenarios + 6-criteria end evaluation + retry)
- [x] Build comprehensive Assessment Engine (MCQ, fill-in-the-blank, sentence rewriting, grammar, email/Teams writing, role-play/speaking assignments, transparent rubric, retest)
- [x] Test speaking fallback, transcription, simulations, and assessments

---

## Stage 6 – Progress Reports, PDF Export, Security Audit & Deployment
- [x] Build My Progress dashboard metrics (verified hours, completed lessons/modules, strengths, improvement areas, next targets)
- [x] Build Weekly Reports (private by default, explicit share option, real data only)
- [x] Implement professional PDF export for Weekly Reports
- [x] Complete security review (no exposed secrets, RLS verification, input validation)
- [ ] Test cross-device session continuity and live deployment (ready in `docs/SUPABASE_SETUP.md` and `docs/DEPLOYMENT.md` once user adds cloud accounts/keys)
