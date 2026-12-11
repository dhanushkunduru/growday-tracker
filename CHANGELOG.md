# Changelog — Daily Learning & Worklog Tracker

## Phases 5–9 — Feature Completion, Greenish-Yellow Glass UI, & Deployment Config

### Added or changed
- **Backend validation, isolation & pagination:**
  - Added `GET /api/employees/` (manager/superuser only) so managers can explicitly choose which employee to inspect across dashboards, daily logs, history, learning tracks, and reports.
  - Added DRF pagination (`WorklogPagination`: `page_size=25`, max `100`) to `WorklogEntryViewSet` and optional `?page=` pagination (`OptionalPageNumberPagination`) to `LearningTrackViewSet` and `LearningTopicViewSet`.
  - Prefetched same-day entries in `WorklogEntryViewSet.list` to prevent N+1 overlap queries.
  - Fixed `WorklogEntryViewSet.overlap_check` to force `user_id = request.user.id` for employees.
  - Added strict query parameter validation (`user_id`, `date`, `start_date`, `end_date`, `period`), bounded `DashboardStatsView` custom date ranges (`<= 366` days), bounded exports (`5,000` rows) with leading-space formula neutralization, and serializer validation for blank text, time bounds, negative `time_invested_minutes`, and learning topic date ordering.
  - Cleared authenticators on `AuthViewSet` public actions so stale tokens do not block signing in again.
  - Derived `CSRF_TRUSTED_ORIGINS` automatically from `DJANGO_ALLOWED_HOSTS` in production (`backend/settings.py`).
- **Frontend state, timer persistence, exports & lint:**
  - Added `frontend/src/utils/date.js` using local browser dates instead of UTC `toISOString()`.
  - Persisted running `DailyWorklogPage` task timers per user in `localStorage` across refreshes and tab switches, added a Discard timer action and Edit modal action, and synced a live timer pill in `Navbar`.
  - Wired `refreshToken` / `onDataChanged` across `App.jsx` and all pages so creating/editing/deleting worklogs or learning records immediately refreshes dashboards, daily logs, history, and reports.
  - Updated `WorklogHistoryPage` for server-side pagination, inline error/success banners, export loading states, and `Content-Disposition` filename extraction in `downloadExport`.
  - Added `auth:unauthorized` handling in `api.js` and `AuthContext.jsx` for clean 8-hour token expiration recovery, plus password reset request in `ProfileSettingsPage.jsx`.
  - Fixed all 21 `oxlint` errors (including conditional hooks in `AddWorklogModal.jsx` and split `useAuth` into `frontend/src/context/useAuth.js`).
- **UI Redesign — Translucent Greenish-Yellow Theme:**
  - Redesigned `frontend/src/index.css` with a cohesive deep forest/olive + chartreuse/amber-gold palette and translucent `rgba` + `backdrop-filter: blur()` glass surfaces across cards, sidebar, navbar, modals, tables, badges, and alert banners for light and dark themes.
- **Deployment Configs & Docs:**
  - Added `Procfile`, `render.yaml`, `frontend/vercel.json`, and `frontend/.env.example`.
  - Added vendor chunk splitting in `frontend/vite.config.js`.
  - Updated `.env.example`, `DEPLOYMENT_GUIDE.md`, `API_DOCUMENTATION.md`, `IMPLEMENTATION_PLAN.md`, and `PROJECT_STATE.md`.

### Verification
- `manage.py check` and `makemigrations --check --dry-run`: passed.
- `manage.py test tracker`: 47 passed.
- `frontend`: `npm run lint` (`0` errors, `0` warnings) and `npm run build` passed.

## Phase 7 — Production settings hardening

### Added or changed
- Removed the fixed Django secret-key fallback; production now requires a unique key of at least 50 characters.
- Added comma-separated `DJANGO_ALLOWED_HOSTS` and `CORS_ALLOWED_ORIGINS` configuration. Production rejects missing values, wildcard hosts/origins, non-HTTPS origins, and non-HTTPS frontend link bases.
- Disabled credentialed and all-origin CORS; local development allows only the configured loopback frontend origins.
- Enabled HTTPS redirects, secure session/CSRF cookies, HSTS, content-type sniffing protection, a restrictive referrer policy, and Render's forwarded-HTTPS handling when debug is disabled. The generic database health check is exempt from redirect so platform probes remain usable.
- Updated `.env.example` and deployment guidance with the production configuration requirements.

### Verification
- `manage.py test tracker`: 40 passed; `manage.py check` and `makemigrations --check --dry-run` passed.
- Production settings checks accepted valid values and rejected missing secrets, wildcard hosts, missing/insecure CORS origins, and HTTP frontend origins.
- `manage.py check --deploy` ran with an isolated in-memory SQLite override; it reported only two intentional HSTS warnings for subdomain inclusion and browser preload, which are left disabled until domain coverage is confirmed. No live PostgreSQL connection was tested because Windows Application Control blocks Psycopg's native dependency.

### Remaining
- Production provider values, live Resend delivery, PostgreSQL connectivity, and a staging deployment remain unverified.

## Phase 4 — Email verification and password reset

### Added or changed
- New public registrations require a valid email address, create an unverified employee account, and return no API token until verification succeeds.
- Added one-hour email-verification and password-reset links, generic account-recovery responses, and token revocation after password changes.
- Added scoped throttling for public authentication actions and configurable Resend SMTP email in production; development uses Django's console email backend.
- Added frontend screens for verifying email links, requesting and completing password resets, and resending verification email.
- Added the `is_email_verified` migration. It was rehearsed on a verified backup copy and applied to the existing SQLite database; existing record counts remained unchanged.
- Updated API documentation, `.env.example`, and deployment guidance with required email settings and the staging verification process.

### Verification
- `manage.py test tracker`: 40 passed using Django's isolated test database and local-memory email backend.
- The updated authentication page passes targeted Oxlint; full frontend lint fails on pre-existing hook errors in `AddWorklogModal.jsx` and reports warnings elsewhere.
- Django system check: passed as part of the test run.
- No Resend key or verified sender domain was available, so live email delivery was not tested.

### Data and remaining work
- The existing SQLite database received only the additive user-field migration after its backup and copy rehearsal; no user or activity records were deleted or imported. Automated tests used Django's isolated test database.
- Production still requires real environment values, staging email delivery checks, database/record migration planning, and final deployment verification.

## Phase 4 — Authentication and ownership (in progress)

### Added or changed
- Public registration now creates employee accounts only; Django's configured password validators are applied, and usernames/emails are checked case-insensitively.
- Added a Django admin user form with the tracker role fields so administrators can provision managers.
- Added authenticated `POST /api/auth/logout/` to revoke the current DRF token; the frontend clears local auth state after attempting server revocation.
- Added an absolute eight-hour DRF token lifetime; expired tokens are rejected and deleted, and a later successful login issues a new token. DRF session authentication is disabled for API routes so browser admin sessions cannot bypass token expiry.
- Scoped custom categories to their creator, made default categories read-only to employees, and validated worklog category access.
- Made learning-track ownership read-only, validated topic-to-track ownership, and scoped shared-track nested topics and aggregate values to the requesting employee.
- Removed demo sign-in and profile role-switch controls and removed fabricated fallback profile details.
- Reworked `seed_data` to seed only shared categories and empty track templates in debug mode; it no longer creates accounts or sample activity.
- Updated API, project-state, audit, and setup documentation to reflect current behavior and remaining blockers.

### Verification
- `manage.py test tracker`: 31 passed.
- `manage.py check`: passed.
- `makemigrations --check --dry-run`: no changes detected.
- `npm run build`: passed; Vite reports the existing large JavaScript chunk warning.

### Data and remaining work
- The live SQLite database received only the additive user-field migration after its backup and copy rehearsal; no user or activity records were deleted or imported. Automated tests used Django's isolated test database.
- Existing legacy demo accounts/sample records may remain in SQLite and require review before any migration or cleanup.
- Password reset, email verification, DB-level uniqueness, and production hardening remain pending.

## Phase 3 — Backend configuration and health

### Added
- Pinned root backend dependencies in `requirements.txt`, including Gunicorn and the Psycopg PostgreSQL driver.
- A production configuration guard that rejects missing `DATABASE_URL` and rejects SQLite when `DJANGO_DEBUG=False`.
- Public `GET /api/health/`, which checks database connectivity and returns a generic `503` if unavailable.
- Focused health endpoint tests for ready and unavailable database states.

### Verification
- Tracker backend tests: 13 passed.
- Django system check: passed.
- Migration drift check: no changes detected.
- Production configuration guard: missing database URL and SQLite rejection both verified.
- `pip check`: no broken requirements found.
- The running local tracker API returned a healthy database status from `/api/health/`.

### Data and behavior
- No database schema or existing records were changed.
- `makemigrations --check --dry-run` found no schema drift; future ownership/category schema changes will be handled in their relevant phase and tested before applying to the local database.

## Phase 2 — Architecture plan drafted

### Added
- `ARCHITECTURE_PLAN.md` describing the proposed Vercel/Render/PostgreSQL deployment while retaining the current React/Vite and Django/DRF stack.
- A staged, non-destructive SQLite backup, restore, and PostgreSQL migration process.
- Proposed employee/manager authorization boundaries and an implementation sequence.

### Decisions confirmed
- Managers are provisioned by an administrator; public registration creates employees only.
- Keep DRF token authentication and add expiry, revocation, and logout. Decide the exact expiry/session policy before Phase 4.
- Review the existing SQLite records before selecting any for import; preserve the source database and require explicit cutover approval.
- Custom categories are personal; built-in categories remain shared reference data.

### Data and behavior
- No application code, database schema, or database records were changed in Phase 2.
- Phase 3 backend/configuration foundation is complete; see the Phase 3 changelog entry above.

## Phase 1 — Audit and documentation

### Added
- `AUDIT_REPORT.md` with architecture, verified workflows, gaps, security findings, deployment blockers, and test results.
- `PROJECT_STATE.md`, `IMPLEMENTATION_PLAN.md`, `API_DOCUMENTATION.md`, and `DEPLOYMENT_GUIDE.md` to track the current verified state and next phases.
- Root `.env.example` containing variable names and placeholders only.
- Root `.gitignore` covering environment files, local databases, virtual environments, dependency folders, and build outputs.

### Changed
- Updated `README.md` to describe the tracker as development-stage, link current documentation, remove published demo credentials, and warn against running seed data on existing or production databases.

### Verification
- Tracker backend tests: 11 passed (previously run during audit).
- Tracker `manage.py check`: passed.
- Tracker migration drift check: no changes detected.
- Tracker deployment check: 6 warnings remain.
- Tracker frontend build: passed with a large chunk warning.
- MentorAI frontend tests: 9 passed.
- MentorAI backend tests: 10 passed with one deprecation warning.

### Data and behavior
- No database records, migrations, or application behavior were changed in this phase.
- No deployment was performed.
