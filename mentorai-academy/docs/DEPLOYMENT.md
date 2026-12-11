# MentorAI Academy – Deployment Guide (Stage 6)

This guide covers deploying **MentorAI Academy** using free-tier cloud services while respecting platform quotas, rate limits, and security boundaries.

> **Important:** Free tiers have monthly usage limits and cold-start behavior. Never promise unlimited free usage in production.

---

## 1. Supabase (Authentication & PostgreSQL)
- **Free Tier Notes:** Includes up to 500 MB database storage, 50,000 monthly active users (MAUs), and pauses inactive projects after ~7 days of zero traffic on the free plan.
- **Setup:**
  1. Run `docs/supabase_schema.sql` in the Supabase SQL Editor.
  2. Confirm **Row Level Security (RLS)** is enabled on all 6 user tables (`profiles`, `lesson_progress`, `learning_sessions`, `coach_interactions`, `assessment_attempts`, `weekly_reports`).
  3. Add your deployed Vercel frontend URL (e.g., `https://mentorai-academy.vercel.app`) to **Authentication -> URL Configuration -> Redirect URLs**.

---

## 2. Backend Hosting (FastAPI on Render / Railway / Fly.io)
- **Free Tier Notes (e.g., Render Web Service Free Tier):**
  - Free web services sleep after 15 minutes of inactivity (first request after sleep can take ~30–50 seconds) and have monthly compute-hour caps.
  - `faster-whisper` requires more RAM (~512 MB+); on a 512 MB free instance, keep `faster-whisper` optional so the API stays light and uses the built-in Text Practice fallback.
- **Render Setup:**
  1. Root Directory: `mentorai-academy/backend`
  2. Build Command: `pip install -r requirements.txt`
  3. Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
  4. Environment Variables (set in host dashboard, never committed):
     - `APP_ENV=production`
     - `FRONTEND_ORIGIN=https://your-vercel-app.vercel.app`
     - `SUPABASE_URL=https://your-project.supabase.co`
     - `SUPABASE_JWT_SECRET=your-supabase-jwt-secret`
     - `GEMINI_API_KEY=your-gemini-api-key`
  5. Verify live health: `GET https://your-backend-url/api/health`

---

## 3. Frontend Hosting (Vercel)
- **Free Tier Notes:** Vercel Hobby plan is free for personal/non-commercial projects with generous static bandwidth limits.
- **Setup:**
  1. Import your repository in Vercel and set **Root Directory** to `mentorai-academy/frontend`.
  2. Framework Preset: **Vite** (`npm run build`, Output Directory: `dist`).
  3. `frontend/vercel.json` is already included so React Router paths (`/dashboard`, `/academy/lesson/m1-l1`) work on page refresh.
  4. Environment Variables:
     - `VITE_API_BASE_URL=https://your-backend-url`
     - `VITE_SUPABASE_URL=https://your-project.supabase.co`
     - `VITE_SUPABASE_ANON_KEY=your-supabase-anon-key`

---

## 4. Security Checklist Before Going Live
- [ ] `SUPABASE_JWT_SECRET`, `service_role` keys, and `GEMINI_API_KEY` are **only** in backend environment variables—never in `frontend/.env` or client code.
- [ ] `APP_ENV=production` on the backend so JWT verification is strictly enforced on all protected routes.
- [ ] RLS enabled and verified on every Supabase table.
- [ ] HTTPS enabled on both Vercel and the FastAPI host.
