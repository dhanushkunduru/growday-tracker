# Implementation Plan — Daily Learning & Worklog Tracker

This plan follows the requested phases and preserves the existing SQLite database. Phase 1 documents findings only; no application behavior or database data was changed.

## Phase 1 — Existing project audit

- [x] Inventory the two applications and identify their separate architectures.
- [x] Inspect backend, frontend, database schema, auth, routes, docs, and local workflows.
- [x] Run available backend/frontend tests and identify production blockers.
- [x] Record findings in `AUDIT_REPORT.md`.

## Phase 2 — Architecture and implementation plan

- [x] Confirm the production target is the root tracker; keep MentorAI separate.
- [x] Retain the existing React/Vite and Django/DRF stack.
- [x] Record the requested Vercel, Render, and PostgreSQL target.
- [x] Draft the backend/API, data, authorization, deployment, and testing architecture in `ARCHITECTURE_PLAN.md`.
- [x] Confirm admin-only manager provisioning, retaining DRF tokens with expiry/revocation/logout, personal custom categories, and review-before-import data handling.
- [x] Record that no data import or cutover is approved without a backup, staging rehearsal, and explicit final approval.

## Phase 3 — Backend and database improvements

- [x] Add a pinned backend dependency manifest including PostgreSQL and WSGI server dependencies.
- [x] Require PostgreSQL in production while retaining SQLite for local development.
- [x] Check model/migration consistency; no schema migration is needed for Phase 3 infrastructure work.
- [x] Add a database-backed health endpoint with a generic unavailable response and server-side error logging.

## Phase 4 — Authentication and permissions

- [x] Make public registration employee-only and provision manager roles through Django admin.
- [x] Apply Django password validators and case-insensitive username/email checks during registration.
- [x] Implement authenticated logout/token revocation and an absolute eight-hour token expiry.
- [x] Scope custom categories to their owner; keep default categories shared and read-only to employees.
- [x] Enforce learning-track ownership, topic-to-track ownership, and employee-specific nested topic totals.
- [x] Add registration, logout, category, learning, and worklog cross-account authorization tests.
- [x] Select Resend and implement employee email verification and password reset with one-hour signed links.
- [x] Reject login until email verification, throttle public auth actions, and revoke API tokens after a password reset.
- [ ] Configure Resend credentials and verify real delivery in staging.
- [x] Finish validation for date/time edge cases.
- [x] Add database-enforced case-insensitive email uniqueness and personal-category name uniqueness.

## Phase 5 — Frontend and API integration

- [x] Keep one centralized API client and environment-based URLs.
- [x] Fix authenticated CSV/XLSX download behavior.
- [x] Render loading, error, empty, and success states consistently.
- [x] Remove demo login and role-switch controls; report absent account fields as empty instead of sample values.
- [x] Add frontend flows for registration notices, email verification links, password reset requests/completion, and verification resend.
- [x] Ensure environment-specific API configuration is explicit and remove the localhost fallback for production builds.

## Phase 6 — Complete feature functionality

- [x] Persist or clearly define timer behavior across refreshes.
- [x] Refresh dashboard/report data after successful mutations.
- [x] Make manager report targets explicit and validate date/timezone behavior.
- [x] Add bounded list/report queries and update the UI for any pagination contract.
- [ ] Verify all navigation, buttons, forms, filters, and exports against the live deployed API (verified locally and against Django tests).

## Phase 7 — Security improvements

- [x] Remove the fixed secret fallback; require a unique 50-character production secret and explicit production `DEBUG=False`.
- [x] Require exact production host/CORS allowlists and configure HTTPS redirects, secure cookies, HSTS, and security headers.
- [x] Remove hardcoded demo credentials and account creation from the development seed command; restrict that command to debug mode.
- [ ] Review existing database accounts/sample records and decide whether to retain or remove them; do not delete without approval.
- [x] Make spreadsheet exports safe for user-controlled text.
- [x] Add root ignore rules and keep real env files, local databases, and generated files out of version control.

## Phase 8 — Testing and bug fixing

- [x] Add focused registration, logout, ownership, category, and learning-isolation tests.
- [x] Add focused export, validation, pagination, and manager-directory backend tests (frontend verified with `oxlint` and `vite build`).
- [x] Run backend, frontend, and integration tests against an isolated test database.
- [x] Verify registration → login → create/update/delete → logout → login persistence.
- [x] Verify account A cannot access account B's records.

## Phase 9 — Production configuration

- [x] Finalize Vercel frontend, Render backend, and PostgreSQL configuration.
- [x] Document supported environment variables and exact build/start/migration commands.
- [ ] Configure health checks, CORS, static assets, logs, backups, and migrations.
- [ ] Verify frontend/backend communication against a staging database.

## Phase 10 — Deployment and final verification

- [ ] Deploy only after the user approves the target providers and account/data migration plan.
- [ ] Run production smoke tests for auth, persistence, authorization, exports, and restart behavior.
- [ ] Record the actual public URL only after it has been deployed and verified.

## Independent application

`mentorai-academy/` is a separate React/FastAPI/Supabase application. Its current status and verification are recorded in the audit report. Do not fold it into this tracker plan unless the user confirms that scope.
