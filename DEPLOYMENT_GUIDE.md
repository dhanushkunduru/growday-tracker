# Deployment Readiness Guide

## Current status

The Daily Learning & Worklog Tracker is **configured for Render (Django/DRF + PostgreSQL), Vercel (React/Vite), and Resend SMTP**, but **has not yet been deployed to live cloud accounts**. No verified public URL exists until you deploy it and run the smoke tests below.

Production settings reject missing or weak secrets, SQLite database URLs, wildcard host/CORS allowlists, non-HTTPS origins, and missing Resend email configuration.

## Required environment variables

| Variable | Used by | Purpose |
|---|---|---|
| `DJANGO_SECRET_KEY` | Render (Django) | Unique secret of at least 50 characters; required in production |
| `DJANGO_DEBUG` | Render (Django) | Must be `False` in production |
| `DJANGO_ALLOWED_HOSTS` | Render (Django) | Comma-separated exact backend hostnames (no scheme/path/wildcards) |
| `CORS_ALLOWED_ORIGINS` | Render (Django) | Comma-separated exact HTTPS Vercel frontend origins (no trailing path/wildcards) |
| `CSRF_TRUSTED_ORIGINS` | Render (Django) | Optional comma-separated HTTPS origins; `https://<host>` for `DJANGO_ALLOWED_HOSTS` is added automatically in production |
| `DATABASE_URL` | Render (Django) | PostgreSQL connection URL (supplied automatically by `render.yaml` from the managed PostgreSQL database) |
| `RESEND_API_KEY` | Render (Django) | Resend SMTP API key; required in production |
| `DEFAULT_FROM_EMAIL` | Render (Django) | Sender address on your verified Resend domain |
| `FRONTEND_BASE_URL` | Render (Django) | Deployed HTTPS Vercel frontend origin used in verification/reset email links |
| `VITE_API_BASE_URL` | Vercel (Vite) | Deployed Render backend API URL ending in `/api` (for example `https://<your-service>.onrender.com/api`) |

Never place `DJANGO_SECRET_KEY`, `DATABASE_URL`, or `RESEND_API_KEY` in Vercel frontend environment variables.

## Deployment configuration files

- `Procfile` — Gunicorn web process command for standard PaaS hosts.
- `render.yaml` — Render Blueprint defining the PostgreSQL database (`growday-tracker-db`), Python web service (`growday-tracker-api`), build/migrate command, and `/api/health/` health check.
- `frontend/vercel.json` — Vercel Vite build configuration, SPA fallback rewrite (`/(.*) -> /index.html`) for email verification/password-reset deep links, and security headers.
- `frontend/.env.example` — Reference template for `VITE_API_BASE_URL`.

## Hosting setup steps (Render + PostgreSQL + Resend + Vercel)

### 1. Resend domain & API key
1. Sign in to Resend, add a domain you control, and add the DNS records (SPF/DKIM) Resend provides until the domain shows **Verified**.
2. Create an API key with sending access and save it for `RESEND_API_KEY`.
3. Pick a sender address on that verified domain (for example `no-reply@your-domain.com`) for `DEFAULT_FROM_EMAIL`.

### 2. Render backend + managed PostgreSQL
1. Push this repository (without `.env.local` or `db.sqlite3`) to GitHub/GitLab.
2. In Render, create a new **Blueprint** pointing to this repo (`render.yaml`) — or manually create a PostgreSQL instance + Python Web Service with:
   - **Build Command:** `pip install -r requirements.txt && python manage.py collectstatic --noinput && python manage.py migrate`
   - **Start Command:** `gunicorn backend.wsgi:application --bind 0.0.0.0:$PORT --workers 2 --threads 4 --timeout 60`
   - **Health Check Path:** `/api/health/`
3. Generate a 50+ character `DJANGO_SECRET_KEY`:
   ```powershell
   python -c "import secrets; print(secrets.token_urlsafe(50))"
   ```
4. Set all Render environment variables (`DJANGO_DEBUG=False`, `DJANGO_LOAD_LOCAL_ENV=False`, `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, `FRONTEND_BASE_URL`, `RESEND_API_KEY`, `DEFAULT_FROM_EMAIL`, and `DATABASE_URL`).
5. In the Render Shell, seed the shared default categories and learning track templates (or create an admin user first):
   ```bash
   python manage.py createsuperuser
   ```
   > Note: `seed_data` is restricted to `DEBUG=True`; default categories auto-initialize on the first authenticated `GET /api/categories/` request, and shared learning tracks can be created in Django admin (`/admin/`) or by users as personal tracks.

### 3. Vercel frontend
1. Import the same repository in Vercel and set **Root Directory** to `frontend`.
2. Verify **Build Command** is `npm run build` and **Output Directory** is `dist` (`frontend/vercel.json` configures SPA rewrites and security headers).
3. Add **Environment Variable** `VITE_API_BASE_URL` = `https://<your-render-service>.onrender.com/api` (no trailing slash) for Production (and Preview if applicable).
4. Deploy Vercel, copy its exact `https://...` origin, and confirm both `CORS_ALLOWED_ORIGINS` and `FRONTEND_BASE_URL` on Render match it exactly. Redeploy Render if you updated those variables.

## Local production-build check

From `frontend/`:
```powershell
npm run lint
npm run build
```
From the repository root:
```powershell
.\venv\Scripts\python.exe manage.py check
.\venv\Scripts\python.exe manage.py test tracker
```
