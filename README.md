# Daily Learning & Worklog Management System

A full-stack **Daily Learning & Worklog Tracker** built with React 19 + Vite and Django 6.1 + Django REST Framework. Configured for local SQLite development and production deployment on Vercel (frontend), Render (backend), managed PostgreSQL, and Resend SMTP.

## Current Project Status

Phases 1–8 core implementation and Phase 9 deployment configuration are complete in code: public registration creates employee accounts only and requires email verification; password reset, eight-hour token expiry/revocation, category/learning ownership, persistent browser timers, server-side paginated worklogs, authenticated CSV/Excel exports, manager employee selection, and a translucent greenish-yellow UI redesign are implemented. The workspace also contains a separate `mentorai-academy/` application; it is out of scope and untouched.

The tracker uses local SQLite by default and requires PostgreSQL (`DATABASE_URL`), strong secrets, explicit host/CORS allowlists, HTTPS origins, and Resend configuration in production (`DJANGO_DEBUG=False`). Live cloud deployment and staging email delivery still need to be configured with your provider credentials.

See [AUDIT_REPORT.md](./AUDIT_REPORT.md), [PROJECT_STATE.md](./PROJECT_STATE.md), [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md), [API_DOCUMENTATION.md](./API_DOCUMENTATION.md), and [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for details and setup steps.

---

## 🌟 Key Features

1. **Exact 12-Column Google Sheet Parity:**
   - `1. Date`
   - `2. Category` (HTML/CSS, JavaScript, React.js, Python, Django, SQLite/SQL, GenAI Course, Mentoring, Student Monitoring, Meetings, Administrative Work, Other + custom categories)
   - `3. Tasks` (Activity description)
   - `4. Outcome` (Concepts learned, bugs solved, or code delivered)
   - `5. Section` (Module, course, chapter, topic name)
   - `6. Priority` (High, Medium, Low)
   - `7. Status` (Not Started, In Progress, Done, Blocked)
   - `8. Total Planned Time` (In minutes)
   - `9. Start Time` (Actual start time)
   - `10. End Time` (Actual finish time)
   - `11. Total Actual Time` (Auto-calculated from Start & End times, with validated manual adjustment flag)
   - `12. Remarks` (Challenges, next steps, or notes)

2. **9:05 AM – 6:30 PM Workday Engine:**
   - Real-time workday countdown and timeline tracking.
   - 1-click **Start Task** and **End Task** with automatic timestamp capture.
   - Non-overlapping union interval algorithm: overlapping task times are never double-counted in productive totals.
   - Overlap warning alerts.
   - Optional break entry toggle (breaks excluded from productive working time).
   - Overnight duration calculations for tasks crossing midnight.

3. **Role-Based Security & Permissions:**
   - **Employee (Me):** Full CRUD permissions on personal logs, timer, and learning progress.
   - **Manager:** Read-only audit access across all records, reports, and dashboards. Prevents accidental modification or deletion.
   - Public accounts must verify their email before signing in; users can request password reset links. Production delivery requires Resend configuration.

4. **Technical Learning Tracker:**
   - Dedicated curriculums for:
     - HTML and CSS
     - JavaScript
     - React.js
     - Python (Dictionaries, OOP concepts, data structures)
     - Django (DRF APIs, Serializers, Permissions)
     - SQLite and SQL (INNER JOIN, LEFT JOIN, RIGHT JOIN, OUTER JOIN, aggregation)
     - Generative AI (GenAI Course foundations, Prompt Engineering, RAG)
   - Track progress %, time invested, what was learned, remaining gaps, and next actions.
   - Dynamic track and topic creation without code changes.

5. **Manager Dashboards & Reports:**
   - KPI metrics: Total Tasks, Completed, In-Progress, Pending, Planned vs Actual hours, Learning hours, Mentoring hours, Completion %.
   - Interactive Recharts visualizations.
   - Automated **Daily Learning & Work Summary** (matching Section 9 requirements).
   - Weekly Performance Review with daily breakdowns.
   - 1-click **Print / Save as PDF** report generator.

6. **Full-Featured Archive & Exports:**
   - Search by keyword across tasks and outcomes.
   - Multi-filters: Date range, Category, Priority, Status, Section.
   - Multi-column sorting & pagination.
   - 1-click export to **CSV** and formatted **Excel (.xlsx)**.

7. **Production Data Persistence:**
   - Relational database schema with Django migrations.
   - Default persistent SQLite database for local development.
   - PostgreSQL connection support via `DATABASE_URL`; production migration and persistence have not been verified.

---

## 🚀 Quick Start Guide (Windows PowerShell)

### Prerequisites
- Python 3.12+ (Installed at `C:\Users\Asus\AppData\Local\Programs\Python\Python312\python.exe`)
- Node.js 20+ / 22+ (Installed at `C:\Users\Asus\AppData\Local\Programs\nodejs\node.exe`)

---

### Step 1: Clone / Navigate to Workspace
```powershell
cd "c:\Users\Asus\Downloads\learnings tracker"
```

### Step 2: Set Up & Run the Django Backend
```powershell
# Install pinned backend dependencies (including PostgreSQL and production server drivers)
.\venv\Scripts\python.exe -m pip install -r requirements.txt

# Activate Python Virtual Environment
.\venv\Scripts\Activate.ps1

# Run Database Migrations
.\venv\Scripts\python.exe manage.py migrate

# Optional: seed shared categories and empty learning-track templates.
# This command is limited to DEBUG mode and does not create accounts or activity records.
# .\venv\Scripts\python.exe manage.py seed_data

# Start Backend Server (port 8001 avoids the separate MentorAI API on 8000)
.\venv\Scripts\python.exe manage.py runserver 127.0.0.1:8001
```

### Step 3: Set Up & Run the React Frontend
Open a new PowerShell window:
```powershell
cd "c:\Users\Asus\Downloads\learnings tracker\frontend"

# Start Frontend Development Server (port 5174 avoids the separate MentorAI UI on 5173)
npm run dev -- --host 127.0.0.1 --port 5174
```

The current workspace's ignored `frontend/.env.development.local` points to the tracker API at `http://127.0.0.1:8001/api`. If you choose a different backend port, update `VITE_API_BASE_URL` before starting Vite.

---

## Account and Sample Data Safety

Public registration always creates an employee account, even if a client submits a `role` field. To provision a manager, create an administrator with `createsuperuser`, sign in to Django admin at `/admin/`, and set the account's role to Manager. API requests require an expiring DRF token; the admin site uses its own Django session. The local `seed_data` command only creates shared categories and empty learning-track templates; it refuses to run when `DEBUG=False`.

The existing SQLite database may still contain accounts and sample activity created by the older seed command. They have not been deleted or altered; review those records before any data migration or production cutover.

Create the Django administrator with:

```powershell
.\venv\Scripts\python.exe manage.py createsuperuser
```

---

## 🧪 Running Automated Tests & Checks

The tracker backend suite covers time calculations, overlap handling, role permissions, ownership isolation, pagination, query validation, account email flows, production settings guards, and authenticated exports:

```powershell
.\venv\Scripts\python.exe manage.py check
.\venv\Scripts\python.exe manage.py test tracker
```

The latest verified run completed 47 tests (`OK`).

Frontend lint and production build:

```powershell
cd frontend
npm run lint
npm run build
```

`oxlint` reports 0 errors and 0 warnings, and `vite build` succeeds cleanly.

---

## 💾 Database Backup & Restore

### Backup Database to JSON
```powershell
.\venv\Scripts\python.exe manage.py dumpdata tracker --indent 2 > backup_tracker.json
```

### Restore Database from JSON
```powershell
.\venv\Scripts\python.exe manage.py loaddata backup_tracker.json
```

---

## Production Deployment

Deployment configuration files are ready for **Render + PostgreSQL** ([render.yaml](./render.yaml), [Procfile](./Procfile)) and **Vercel** ([frontend/vercel.json](./frontend/vercel.json), [frontend/.env.example](./frontend/.env.example)). Live cloud credentials, Resend domain verification, and PostgreSQL cutover must still be configured in your hosting dashboards before public use. See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for copy-paste environment variables, setup steps, and smoke tests.
