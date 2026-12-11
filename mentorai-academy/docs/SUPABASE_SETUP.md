# Supabase Setup Guide (Stage 2)

Follow these steps to connect **MentorAI Academy** to your own free-tier Supabase project for real multi-user authentication and PostgreSQL persistence across laptops.

## 1. Create a Supabase Project
1. Go to [https://supabase.com](https://supabase.com) and sign in.
2. Click **New Project**, choose a name (e.g., `mentorai-academy`), set a strong database password, and select a nearby region.

## 2. Run the Database Schema & RLS Script
1. In your Supabase Dashboard, open **SQL Editor** -> **New Query**.
2. Copy the entire contents of `docs/supabase_schema.sql` and click **Run**.
3. Verify in **Table Editor** that `profiles`, `lesson_progress`, `learning_sessions`, `coach_interactions`, `assessment_attempts`, and `weekly_reports` exist with RLS enabled.

## 3. Configure Authentication Settings
1. Go to **Authentication** -> **Providers** -> **Email** and ensure **Enable Email provider** and **Confirm email** are enabled.
2. Go to **Authentication** -> **URL Configuration**:
   - Set **Site URL** to `http://localhost:5173` (for local development).
   - Add `http://localhost:5173/reset-password` and `http://localhost:5173/login` to **Redirect URLs**.

## 4. Add Environment Variables
1. In **Project Settings** -> **API**, copy:
   - **Project URL**
   - **anon public** key (safe for frontend)
   - **JWT Secret** (Project Settings -> API -> JWT Settings; **backend only — never put in frontend!**)
2. Update `mentorai-academy/frontend/.env`:
   ```env
   VITE_API_BASE_URL=http://127.0.0.1:8000
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```
3. Update `mentorai-academy/backend/.env`:
   ```env
   SUPABASE_URL=https://your-project-id.supabase.co
   SUPABASE_JWT_SECRET=your-supabase-jwt-secret
   FRONTEND_ORIGIN=http://localhost:5173
   ```

> **Security Note:** Never commit `.env` files or put `service_role` keys in frontend code.
