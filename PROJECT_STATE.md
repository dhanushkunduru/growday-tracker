# Daily Learning & Worklog Tracker — Project State

## Current status

**Phases 1–8 core implementation and Phase 9 deployment configuration are complete in code; live cloud deployment and staging email delivery remain to be executed.** User-approved decisions: admin-only manager provisioning, retain DRF token auth with expiry/revocation/logout, review existing SQLite records before selecting any for import, custom categories personal with built-in categories shared, and Resend for account email. Public registration is employee-only and requires email verification; password reset, eight-hour token expiry/revocation, category ownership, learning ownership, pagination/bounded queries, manager employee selection, persistent browser timer, translucent greenish-yellow UI redesign, and Render/Vercel/PostgreSQL deployment configs are implemented. The separate `mentorai-academy/` application is out of scope.

## Architecture

- Frontend: React 19 + Vite 8.
- Backend: Django 6.1 + Django REST Framework.
- Local database: SQLite; Django can use PostgreSQL via `DATABASE_URL`.
- Authentication: DRF token authentication; frontend token is stored in `localStorage`.
- Public registration always creates employees; manager roles are assigned through Django admin.
- DRF tokens expire eight hours after issuance; using a token does not extend its lifetime. Logout revokes the server-side token.
- New registrations remain unverified and receive no API token until they confirm their email. Password reset and verification links expire after one hour; a password reset revokes existing API tokens.
- Local development prints account emails to the Django console unless `.env.local` or the environment configures Resend SMTP. Production settings require Resend SMTP, a verified sender address, and the frontend origin. On 2026-12-11, Resend accepted verification and password-reset test messages. Local email links require a stable `DJANGO_SECRET_KEY`; one is now set in the ignored `.env.local`. The test account is awaiting verification.
- Public authentication actions are rate-limited to 30 requests per hour per client.
- DRF API requests accept token authentication only; Django admin sessions remain separate.
- Custom categories are visible to their owner; built-in categories remain shared/read-only for employees.
- Employees see only their own nested learning topics and progress on shared tracks.
- Core API areas: auth, categories, worklogs, learning tracks/topics, dashboard, daily and weekly reports.
- Backend dependencies are pinned in the root `requirements.txt`.
- Production mode now requires a PostgreSQL `DATABASE_URL`; local development still defaults to SQLite.
- `GET /api/health/` reports whether the configured database is reachable.

## Verified capabilities

- Local login/registration, worklog CRUD, learning record CRUD, dashboard summaries, report endpoints, manager employee directory (`GET /api/employees/`), paginated worklog queries, and authenticated export endpoints are implemented.
- Tracker backend tests: 47 passed, including account email flows, production settings guards (`CSRF_TRUSTED_ORIGINS`, host/CORS/PostgreSQL checks), pagination/query validation, export isolation/formula safety, `overlap_check` isolation, manager directory access, and end-to-end lifecycle persistence.
- Django system check & migration drift check: passed (`0` issues, `No changes detected`).
- The additive `is_email_verified` migration was rehearsed on a verified SQLite backup copy, then applied locally. A record-count comparison confirmed the existing rows were preserved; the backup remains available in session storage.
- Frontend `oxlint` check: passed with `0` errors and `0` warnings.
- Tracker frontend production build (`vite build`): passed (`dist/` chunks split cleanly with no oversized bundle warning).
- MentorAI tests: frontend 9 passed; backend 10 passed.

See [AUDIT_REPORT.md](./AUDIT_REPORT.md) for caveats and test details.
See [ARCHITECTURE_PLAN.md](./ARCHITECTURE_PLAN.md) for the approved production direction and data-safety process.

## Remaining production blockers

- Verify the test account, then test password reset. For staging, use a deployed HTTPS frontend/API and configure Resend credentials and sender in the hosting dashboard.
- `DJANGO_DEBUG` defaults to `True` for local development and tests; production must explicitly set it to `False`.
- Production environment values, a Resend sender/API key, and a staging deployment still need to be configured and verified.
- The existing local database may still contain legacy demo accounts/sample rows; these were not changed.
- No production PostgreSQL migration/deployment or live account isolation has been verified.

## Data safety

The existing SQLite database received additive email-verification and uniqueness migrations after backup and copy rehearsal; no records were deleted or imported, and counts were unchanged. Tests used Django's isolated test database. Old demo accounts/sample records may remain; review records before any data migration or cleanup.

## Development servers

The root tracker frontend/backend are running locally at ports 5174 and 8001 because ports 5173 and 8000 are occupied by the separate MentorAI app. `frontend/.env.development.local` points the tracker UI at its API on port 8001. These are development services, not deployment URLs.

## Exact next step

Verify the current local test account and complete password reset; then configure a staging deployment. The uniqueness migration was rehearsed and applied safely; production deployment and final inbox delivery remain unverified.
