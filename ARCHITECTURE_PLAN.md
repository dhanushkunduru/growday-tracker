# Phase 2 — Recommended Architecture Plan

## Scope and guardrails

- Production target: **Daily Learning & Worklog Tracker only**. `mentorai-academy/` remains a separate application and is out of this plan.
- Preserve the current React/Vite frontend and Django/DRF backend; do not rewrite either framework.
- Deployment target from the project brief: Vercel frontend, Render backend, managed PostgreSQL.
- Keep SQLite available for local development and automated tests.
- Preserve the existing SQLite database. No migration, deletion, reseeding, or account cleanup is authorized by this plan.
- Keep the existing `/api/` surface where practical; add or tighten behavior without casually breaking current routes.

## Proposed production architecture

```text
Browser
  └── React/Vite static app on Vercel
        └── HTTPS API requests to Django/DRF on Render (/api/)
              └── Managed PostgreSQL
```

### Frontend

- Keep the current React pages and centralized API client.
- Read the API base URL from `VITE_API_BASE_URL`; fail clearly if the production value is missing.
- Make authenticated downloads use the API client rather than unauthenticated top-level navigation.
- Render API loading, empty, success, and error states consistently.
- Never include backend secrets or database credentials in frontend build variables.

### Backend and API

- Keep Django/DRF and the existing app/models unless a migration is needed to enforce ownership or constraints.
- Preserve `/api/` route names where possible and document any intentional contract change.
- Add consistent server-side validation, authorization, bounded list queries/pagination, and explicit error responses.
- [x] Add `/api/health/` that reports database readiness without exposing connection details.
- Load production settings from environment variables and fail startup if required production configuration is absent.

### Data and persistence

- Local development and tests continue to use SQLite.
- Production must use PostgreSQL. If `DEBUG=False` and `DATABASE_URL` is absent or points to SQLite, startup should fail rather than silently use a local file.
- Use Django migrations for schema changes. Keep existing model data and preserve foreign-key relationships.
- Before any import: make a byte-for-byte SQLite backup, verify a restore to a separate local copy, migrate an empty staging PostgreSQL database, and rehearse the import there.
- Compare row counts, primary keys, foreign keys, and representative aggregates before and after import. Keep the original SQLite file unchanged and offline until the user signs off.
- Do not run `seed_data` in production. Default reference data should be initialized through a controlled migration or an explicit admin operation.

## Authorization and account lifecycle proposal

### Roles

- Public self-registration creates **employee** accounts only; ignore or reject a client-supplied role.
- A trusted administrator provisions managers through Django admin or another authenticated admin-only workflow.
- Employees may create/read/update/delete only their own worklogs and learning records.
- Managers may read records for reporting and audits but may not write employee records.
- Built-in categories remain shared, read-only reference data. Employee-created categories are personal; managers can read them for audits. The category ownership/uniqueness migration must be tested on a disposable database before it is applied to the existing SQLite database.
- A learning topic must belong to the authenticated user and point only to that user's track or an explicitly public template. Nested track serialization must never include another user's topics.

### Authentication

The user approved keeping DRF token authentication. The implementation must add server-side logout/revocation, rotate tokens on password changes, apply throttling, and add strict CSP/XSS controls. The token currently lives in browser `localStorage`, which remains exposed to future script injection; set an explicit expiration/refresh policy before implementation. An HttpOnly cookie migration is not part of the approved scope.

Password reset and email verification should use Django's configurable email backend. The actual provider and sender domain must be configured before those flows can be live; secrets belong only in the backend host's environment.

## Configuration and deployment

- Frontend: Vercel static build.
- Backend: Render web service running Django through a production WSGI server.
- Database: Render-managed PostgreSQL (or another PostgreSQL service, if selected).
- Set explicit `ALLOWED_HOSTS`, CORS origins, HTTPS/security headers, secret key, database URL, and frontend API URL through environment configuration.
- Do not deploy until the backend supports these settings, dependencies are reproducible, health checks work, and staging auth/data-isolation tests pass.
- No production URL, cloud account, database, or live deployment has been verified.

## Implementation sequence

1. Decide the precise DRF token expiry/session policy before Phase 4.
2. Add/verify an isolated test database and make focused tests for current ownership and role bugs.
3. Implement backend role, ownership, category, validation, and query-boundary fixes.
4. Implement the selected authentication lifecycle and update the centralized frontend API client.
5. Fix reports, timer refresh behavior, export downloads, and visible error states.
6. Harden Django settings, secrets, CORS/hosts, email, health checks, and dependency configuration.
7. Test a backup/restore and SQLite-to-PostgreSQL import on staging; do not point production at the local SQLite file.
8. Deploy only after explicit user approval of data import and hosting configuration; verify persistence and cross-account isolation.

## User-approved decisions

1. **Manager provisioning:** administrator-only. Public registration will create employee accounts; a trusted administrator will promote/provision managers.
2. **Authentication transport:** keep DRF token authentication. Add server-side expiry, revocation, and logout; the precise expiry/session policy must be decided before Phase 4 implementation.
3. **Existing SQLite data:** back up and review the local records, then import only selected records after a staging rehearsal and explicit cutover approval. The source SQLite file remains unchanged.
4. **Custom categories:** employee-created categories are personal; built-in categories remain shared reference data. Managers can read categories for audits, while normal users cannot mutate shared defaults.

The approved choices establish direction only. They do not authorize a live database migration, cleanup, or production cutover.
