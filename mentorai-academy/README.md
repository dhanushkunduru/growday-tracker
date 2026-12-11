# MentorAI Academy

**Professional Communication & Workplace Skills Learning Platform**

MentorAI Academy is a structured online learning platform designed to help learners improve English communication, professional speaking, tone and clarity, technical explaining/teaching skills, workplace communication, conflict management, and emotional intelligence.

Learning cycle:
`LEARN → UNDERSTAND → PRACTISE → GET AI FEEDBACK → CORRECT → RETEST → IMPROVE`

---

## Project Structure

```text
mentorai-academy/
├── frontend/               # React + Vite web application (Plain CSS / CSS Modules)
│   ├── src/
│   │   ├── assets/         # Static assets
│   │   ├── components/     # Reusable UI components (cards, buttons, navigation)
│   │   ├── context/        # React context (Auth & Session state)
│   │   ├── hooks/          # Custom React hooks
│   │   ├── layouts/        # AppShell (navigation + responsive header/sidebar) & AuthLayout
│   │   ├── pages/          # Application pages (Dashboard, Login, Register, 8 core sections)
│   │   ├── services/       # API & client service helpers
│   │   └── styles/         # Global CSS variables, typography, and base reset
│   ├── .env.example
│   └── package.json
├── backend/                # Python + FastAPI server (prepared for Stage 2+)
├── docs/                   # Architecture, database schema, and API documentation
├── README.md
├── PROJECT_STATE.md
├── IMPLEMENTATION_PLAN.md
└── CHANGELOG.md
```

---

## Prerequisites

- **Node.js** 20+ (verified on v26.14.0) and **npm** (verified on 11.21.3)
- **Python** 3.12+ (for the FastAPI backend in upcoming stages)

---

## Local Development Setup (Stage 1 – Frontend)

1. Open a terminal and move into the frontend folder:
   ```powershell
   cd "c:\Users\Asus\Downloads\learnings tracker\mentorai-academy\frontend"
   ```

2. Install dependencies:
   ```powershell
   npm install
   ```

3. Copy the environment example file:
   ```powershell
   Copy-Item .env.example .env
   ```

4. Start the development server:
   ```powershell
   npm run dev
   ```
   The app will be available at `http://localhost:5173` (or the port printed in your terminal).

---

## Testing & Verification

### Production Build Check
Verify there are no syntax or bundling errors:
```powershell
cd "c:\Users\Asus\Downloads\learnings tracker\mentorai-academy\frontend"
npm run build
```

### Automated Frontend Tests
Run the frontend test suite (Vitest + React Testing Library):
```powershell
cd "c:\Users\Asus\Downloads\learnings tracker\mentorai-academy\frontend"
npm test
```

---

## Deployment Overview (Planned)

- **Frontend:** Vercel (Vite static build from `frontend/dist`)
- **Backend:** FastAPI on a suitable free-tier cloud host (to be evaluated in Stage 2/6)
- **Database & Auth:** Supabase PostgreSQL + Supabase Auth with Row Level Security (RLS)
