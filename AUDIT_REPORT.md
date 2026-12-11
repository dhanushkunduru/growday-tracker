# Phase 1 Audit Report

## Executive summary

The workspace contains two separate applications:

1. **Daily Learning & Worklog Tracker** (workspace root): React 19/Vite frontend, Django 6.1/DRF backend, and SQLite by default. This is the primary app described by the root README and previous UI work.
2. **MentorAI Academy** (`mentorai-academy/`): a separate React/Vite frontend, FastAPI backend, and optional Supabase Auth/PostgreSQL integration. It is not connected to the tracker.

The tracker already performs real local database operations for worklogs, learning tracks/topics, dashboard summaries, and reports. Its current tests and local UI have been exercised. It is **not production-ready**: authentication/role assignment and deployment configuration have material gaps, and several workflows have correctness or error-reporting problems. No live deployment was found or verified.

Phase 1 was inspection/documentation-only and did not modify application logic or database records. The SQLite database was inspected read-only for schema and aggregate counts only. Subsequent Phase 3 backend changes are listed in the verification and project-state documents; the SQLite records remain untouched.

## Phase 4 follow-up — current implementation

The original findings below describe the initial audit state. Since then, public registration has been made employee-only, Django password validators and case-insensitive account checks are applied, manager roles are provisioned in Django admin, and authenticated logout revokes the DRF token. DRF tokens now have an absolute eight-hour lifetime. The manually bound `me` and `logout` auth endpoints were explicitly protected after testing revealed that their action-level permissions were not applied to those URL bindings. Category reads/writes and learning/worklog ownership have server-side checks; learning topics and totals nested under shared tracks are employee-scoped.

Demo sign-in and role-switch UI paths were removed. The local `seed_data` command no longer creates accounts or sample worklog/topic activity and refuses to run when `DEBUG=False`. New registrations now require email verification, password reset uses one-hour links and revokes existing tokens, and public authentication routes are rate-limited. Existing records were not reviewed, deleted, reseeded, or imported. The expanded tracker test suite passes 40 tests, including account email flows, production settings guards, token expiry/logout, protected auth routes, category access, cross-account worklog access, and learning isolation.

Still pending: a verified Resend sender and real delivery test, database-level email/category uniqueness, remaining frontend/API correctness work, actual production environment values, and live deployment verification. The additive email-verification migration was rehearsed on a backup copy and applied locally without changing existing record counts.

## Phase 7 follow-up — production settings

The fixed insecure Django secret fallback and wildcard host/CORS settings have been removed. Production now requires a 50-character secret, PostgreSQL, exact host and HTTPS-origin allowlists, an HTTPS frontend origin, and Resend configuration. HTTPS redirects, secure session/CSRF cookies, HSTS, and security headers are enabled when debug is disabled. Local development uses a generated ephemeral secret and explicit loopback origins.

Production settings were directly tested with valid and invalid environment values. `manage.py check --deploy` ran with an isolated in-memory SQLite override and reported only two intentional HSTS warnings for subdomain inclusion and browser preload; these remain disabled until domain coverage is confirmed. No real production values, PostgreSQL connection, or staging deployment have been tested.

## Architecture and data

### Daily Learning & Worklog Tracker

- Frontend: React 19, Vite 8, React Router-free page switching, Recharts.
- Backend: Django 6.1, Django REST Framework, token authentication.
- Database: SQLite at `db.sqlite3` by default; `DATABASE_URL` can select another database, including PostgreSQL.
- Main API areas: login/registration, categories, worklogs, learning tracks/topics, dashboard stats, and daily/weekly reports.
- The tracker migration is applied; `makemigrations --check --dry-run` reports no model/migration drift.
- Read-only local database inspection found 2 users, 12 categories, 7 learning tracks, 9 topics, and 6 worklogs. No record contents were inspected.
- The root folder is not a Git repository. It had no root `.gitignore` or `.env.example` before this audit.

### MentorAI Academy

- Frontend: React/Vite with Supabase client integration.
- Backend: FastAPI with Supabase JWT verification and AI/speaking/simulation endpoints.
- Persistence: Supabase schema and RLS policies are defined, but no live Supabase project or cross-device/RLS verification was available.
- The root tracker and MentorAI have distinct users, APIs, schemas, environment variables, and deployment paths. Combining them would be an architectural decision, not a routine implementation step.

## What currently works

### Tracker

- Login returns DRF auth tokens after email verification; registration sends a verification email and does not issue a token before confirmation. Passwords are stored through Django's user manager.
- Worklogs and learning records are stored in the local database and retrieved by the UI.
- Dashboard stats and daily/weekly reports use backend data.
- Worklog history, filtering, and server-side CSV/XLSX endpoints exist.
- Employees are scoped to their worklogs by the worklog queryset; manager views are intended to be read-only.
- Existing backend tests cover time calculations, authentication login, worklog CRUD, manager worklog behavior, reports, and exports.

### MentorAI Academy

- Automated backend tests cover API/auth, coach, and Stage 5 behavior; frontend tests cover the app.
- The local-preview authentication mode and cloud Supabase mode are distinct code paths.
- Schema SQL declares RLS policies for six user-owned tables.
- Live cloud behavior remains unverified. A passing local test suite does not establish that Supabase is configured or that deployed RLS policies work.

## Incomplete or incorrect workflows

### Tracker

- The timer state is held in the browser and is lost on refresh.
- Saving a worklog from the global modal does not refresh dashboard data immediately.
- Report and learning-track pages set error state but do not visibly render it in the inspected UI paths.
- CSV/XLSX export buttons open a new tab; the API client stores a token in `localStorage` and normally sends it as a request header. A new-tab navigation does not attach that header, so these protected export requests are expected to fail for token-authenticated users.
- Manager report selection defaults to the first employee in parts of the reporting flow rather than providing a deliberate target selection.
- Several workflows use browser-local date/time while the server is configured for UTC; timezone boundaries need explicit tests. Weekly report date handling should also be verified.
- The time-union logic represents intervals on a single-day axis; overlapping work periods that cross midnight may be miscounted.
- Worklog list pagination/filter limits are not configured at the API layer; broad queries can retrieve large result sets.
- The profile/settings surface does not provide complete account-management workflows such as password reset or email verification.

### MentorAI Academy

- Learning progress and coach history are written to `localStorage` first. Some Supabase writes do not inspect the returned `{ error }` result, so the UI can report success when the cloud write failed.
- Weekly report inputs (assessment attempts, coach history, sharing preference) are built from `localStorage`; the `weekly_reports` SQL table is not used by the report service. These reports are not currently cross-device persistent.
- The AI Coach status badge says “Gemini Coach Ready” even before a live AI request succeeds, which can misrepresent the sample fallback as a configured service.
- Documentation disagrees about implementation status: the root MentorAI README describes a frontend-only Stage 1 setup, while its project state/changelog describe later stages as complete and also list those same stages as pending.
- Audio transcription reads the uploaded file into memory without an explicit request-size limit.

## Dummy, hardcoded, or local-only data

### Tracker

- `tracker/management/commands/seed_data.py` creates demo accounts and sample worklogs/topics. Such entries must not be presented as real user activity.
- The login UI and root README previously exposed demo account credentials. The README disclosure was removed during this audit; demo paths still exist in frontend/source/seed code and must be removed or safely gated before production.
- Default categories may be created as a side effect of a category GET request.
- Registration currently accepts a client-provided role, which means the manager role is not a trusted server-side assignment.

### MentorAI Academy

- When Supabase is not configured, local-preview registration stores the entered password in browser `localStorage` as `passwordPreview`. This is not a real account and is not suitable for production.
- Coach example responses are intentionally sample content. They should remain clearly identified as examples and must not be presented as live AI output.

## Security findings

The numbered findings below record the initial audit. Current implementation status and resolved items are described in the Phase 4 and Phase 7 follow-ups above.

### High priority before any public deployment

1. **Self-assigned manager role:** tracker registration accepts a client-selected `manager` role. Role creation must be server-controlled and manager access must be granted by an authorized administrator.
2. **Unsafe Django defaults:** development settings use `DEBUG=True`, `ALLOWED_HOSTS=['*']`, permissive all-origin CORS with credentials, and a hardcoded insecure fallback secret. The fallback must be replaced with a generated secret before deployment; it is intentionally not reproduced here.
3. **Published/demo credentials and accounts:** credentials were previously present in the root README and remain in UI/seed paths. Remove demo login paths, rotate/revoke any exposed accounts, and never reuse them in production.
4. **Learning ownership boundaries:** `LearningTrackSerializer` accepts a writable `user`, allowing an owner to reassign a track. A learning topic can be linked to a different user's track without validating that relationship. This can move or expose learning data across user boundaries.
5. **Shared category mutation:** any authenticated user can create, update, or delete global categories; category reads can also write default rows. This conflicts with the intended employee/manager authorization model.
6. **Spreadsheet exports:** user-controlled text is written into CSV/XLSX cells without spreadsheet-formula safety handling. Treat this as a spreadsheet injection risk and neutralize formula interpretation in exported text fields.
7. **Production database fallback — resolved in Phase 3:** production settings now require `DATABASE_URL` and reject SQLite when debug mode is disabled. This guard was checked with both a missing URL and a SQLite URL; no live PostgreSQL connection has been tested.

### Additional security gaps

- Django's configured password validators are now called for registration and password reset. Verification/reset links expire after one hour; public auth actions are throttled, logout revokes tokens, and password reset revokes existing tokens.
- Resend SMTP has not been tested with a real API key or verified sender domain.
- Tracker tokens are stored in browser `localStorage`; any future XSS could expose them. No direct unsafe HTML-rendering sink was found in the inspected frontend.
- The initial host/CORS/HTTPS configuration gap is addressed in code. Real production allowlist values and forwarded-HTTPS behavior still need staging verification.
- Root Git ignore rules and a pinned backend requirements file have since been added.
- MentorAI's local development auth dependency permits unauthenticated local-preview requests when `APP_ENV=development` and Supabase settings are absent. Production must explicitly configure production mode and cloud auth.
- MentorAI's database RLS is authored but has not been tested against a live Supabase project.

## Deployment readiness

- No application is deployed or publicly reachable from a verified production URL.
- Tracker has no production host/origin values configured, no verified PostgreSQL deployment, and no staging validation. Production settings now require explicit allowlists and HTTPS/security configuration.
- The root README's earlier deployment section implied readiness; it has been replaced with a clear not-ready status.
- The tracker database is a local SQLite file with existing records. Do not discard it or point a production deployment at a temporary filesystem. Back up and plan a verified PostgreSQL migration before hosting.
- `VITE_API_BASE_URL`, `DATABASE_URL`, `DJANGO_SECRET_KEY`, `DJANGO_DEBUG`, `DJANGO_ALLOWED_HOSTS`, and `CORS_ALLOWED_ORIGINS` are configurable; their production values remain unset in this workspace.
- MentorAI has separate deployment notes and example env files, but no live cloud configuration was verified.

## Verification performed

| Check | Result |
|---|---|
| Tracker backend tests (`manage.py test tracker`) | 40 passed in the latest run; this test database uses an in-memory email backend |
| Tracker `manage.py check` | Passed |
| Tracker migration status | Additive `is_email_verified` migration was rehearsed on a copy, applied locally, and verified without row-count changes |
| Tracker production settings guards | Valid values accepted; missing/short secret, wildcard hosts, missing/insecure CORS origins, and HTTP frontend origins rejected |
| Tracker `pip check` | No broken requirements found |
| Tracker `manage.py check --deploy` | Ran against isolated SQLite; two intentional HSTS warnings remain (include subdomains and preload) |
| Tracker frontend `npm run build` | Passed; Vite warns the main minified JS chunk is about 741 kB |
| Tracker frontend lint | Full lint reports pre-existing hook errors in `AddWorklogModal.jsx` and warnings elsewhere; the updated `LoginPage.jsx` passes targeted Oxlint |
| Tracker local browser login/dashboard/API flow | Previously exercised successfully against the local app |
| MentorAI frontend `npm test` | 9 passed |
| MentorAI backend `pytest` | 10 passed; one Starlette/httpx deprecation warning |
| Live PostgreSQL persistence, account isolation, deployed auth, and deployment | Not verified; no live deployment/cloud database was available |

No test result in this table should be read as live deployment or cross-account isolation verification.

## Remaining next steps

1. Configure real production secrets, host/CORS values, HTTPS proxy behavior, and Resend settings in staging, then verify email delivery.
2. Fix authenticated exports, visible error states, and remaining worklog/report correctness issues.
3. Review existing local demo accounts/sample records without deleting data unexpectedly.
4. Rehearse database backup/restore and any selected-record import on staging.
5. Only after those steps and final user approval, prepare provider-specific deployment configuration and verify a real deployment.
