# Tracker API Documentation (Current Implementation)

Base URL in this workspace: `http://127.0.0.1:8001/api/` (port 8000 is used by the separate MentorAI app).

This documents the routes currently registered in `tracker/urls.py`. It is not an OpenAPI-generated contract; request/response fields may evolve during later implementation phases.

Phase 4 has implemented employee-only public registration, email verification, password reset, server-side ownership checks for categories and learning records, token revocation on logout, and an absolute eight-hour token lifetime. DRF endpoints accept token authentication only; Django admin sessions are separate. Production hardening and live email delivery still require deployment configuration and verification.

## Authentication

Except for login, registration, email verification/reset, setup status, and the health check, endpoints require a DRF token:

```http
Authorization: Token <token>
```

## Health

### `GET /health/`

Public readiness check. Returns `200` with `{"status":"ok","database":"ok"}` when the API can query its configured database, and `503` with a generic unavailable status when the database check fails. It does not expose connection details.

### `POST /auth/login/`

Request body:

```json
{
  "username": "account name or email",
  "password": "account password"
}
```

Success returns a token and user object. Invalid credentials return `401`; an unverified account returns `403` and must verify its email first.

### `POST /auth/register/`

Creates an unverified employee account and emails a verification link. The response does not include an authentication token. Accepted fields are `username`, `password`, required `email`, optional names, and optional `department`. The `role` field is ignored; public registrations always receive the employee role. Passwords are checked with Django's configured validators. Usernames are normalized to lowercase and checked case-insensitively; emails are checked case-insensitively before account creation.

### `POST /auth/email-verification/`

Request body: `{"email":"person@example.com"}`. Resends an account verification link when an unverified account matches. The response is generic to avoid disclosing which addresses have accounts.

### `POST /auth/email-verification-confirm/`

Request body: `{"uid":"...","token":"..."}` from the emailed link. Marks the matching account as verified; verification tokens expire after one hour. The user must then sign in normally.

### `POST /auth/password-reset/`

Request body: `{"email":"person@example.com"}`. Sends a one-hour password-reset link to a verified account. The same generic `202` response is returned whether or not a verified account matches.

### `POST /auth/password-reset-confirm/`

Request body: `{"uid":"...","token":"...","new_password":"..."}` from the reset link. Applies Django password validation and revokes existing API tokens so the user must sign in again.

Public authentication endpoints are throttled to 30 requests per hour per client. In local development, messages are written to the backend console. SMTP failures on verification-resend/password-reset requests are logged server-side while the client response stays generic to avoid account enumeration. Production requires `RESEND_API_KEY`, `DEFAULT_FROM_EMAIL` (a sender verified with Resend), and `FRONTEND_BASE_URL`; no delivery is confirmed until configured and tested with a real verified sender.

### `POST /auth/logout/`

Requires authentication. Deletes the caller's DRF token and returns `204`. The frontend clears its local token even if the request fails. Tokens expire eight hours after issuance; using a token does not extend its lifetime. A successful login after expiry issues a fresh token.

### `GET /auth/me/`

Returns the authenticated user's profile.

### `GET|POST /auth/setup-status/`

Returns whether users, employees, and managers exist. This endpoint currently allows unauthenticated access.

Managers must be created or promoted by an administrator through Django admin (`/admin/`); public registration cannot grant the manager role.

## Manager employee directory

### `GET /employees/`

Available only to authenticated managers and superusers (`403` for employees). Returns active employee accounts (`id`, `username`, `first_name`, `last_name`, `full_name`, `email`, `department`) so manager dashboards, worklog history, learning views, and reports can select a deliberate target employee via `?user_id=<id>`.

## Worklog endpoints

### `GET /worklogs/`

Lists worklogs visible to the authenticated user using DRF pagination (`page_size=25` default, configurable with `?page=` and `?page_size=` up to `100`). Returns `{"count": ..., "next": ..., "previous": ..., "results": [...]}`. Supports query filters: `user_id` (managers/admins only), `date`, `start_date`, `end_date`, `category`, `priority`, `status`, `section`, `search`, and `ordering`. Invalid date formats, reversed date ranges (`end_date < start_date`), or non-integer `user_id` values return `400 Bad Request`.

### `POST /worklogs/`

Creates a worklog for the authenticated employee. The owner is assigned server-side, and a category must be a shared default or that employee's own category. Managers are read-only.

### `GET|PUT|PATCH|DELETE /worklogs/{id}/`

Retrieves or changes an individual worklog, subject to the configured permissions.

### `GET /worklogs/export_csv/` and `GET /worklogs/export_excel/`

Export up to 5,000 filtered worklogs matching the caller's role/ownership scope. The frontend uses `fetch` with `Authorization: Token <token>` (`downloadExport`) and reads the `Content-Disposition` filename. Exported text cells neutralize leading spreadsheet formula characters (`=`, `+`, `-`, `@`, tab, CR, including after leading spaces).

## Categories

### `GET|POST /categories/`

Lists shared default categories and the authenticated employee's own custom categories. Employees can create a custom category; the server assigns its owner and ignores client-supplied `is_default` or `created_by`.

### `GET|PUT|PATCH|DELETE /categories/{id}/`

Employees can retrieve and mutate only their own custom categories. Shared defaults cannot be changed by employees. Managers can read all categories but cannot mutate them; Django superusers can administer categories. The existing schema still enforces globally unique category names, so two employees cannot yet use the same custom category name.

## Learning records

### `GET|POST /learning-tracks/`

Employees see their own tracks and shared templates (`user=null`); a newly created track is assigned to the caller. Managers can read across employees and can optionally filter with `user_id`.

### `GET|PUT|PATCH|DELETE /learning-tracks/{id}/`

Employees can mutate only their own tracks. The track owner is read-only in the API. Shared templates are read-only to employees; managers are read-only.

### `GET|POST /learning-topics/`

Employees see and create only their own topics. A topic can be attached only to a track owned by the caller or to a shared template. Nested topics and learning totals on shared templates are filtered to the employee viewing them; managers can see all topics or filter by `user_id`.

### `GET|PUT|PATCH|DELETE /learning-topics/{id}/`

Employees can retrieve and mutate only their own topics; managers are read-only.

## Dashboard and reports

- `GET /dashboard/stats/` — dashboard aggregates (`period`: `daily`, `weekly`, `monthly`, `custom`). Custom date ranges are bounded to 366 days and reject reversed or malformed dates with `400 Bad Request`.
- `GET /reports/daily-summary/?date=YYYY-MM-DD&user_id=...` — daily summary.
- `GET /reports/weekly-summary/?start_date=YYYY-MM-DD&user_id=...` — weekly summary (snaps `start_date` to that week's Monday–Sunday window).

## Error behavior and limitations

The API uses standard Django REST Framework response/error patterns. Worklog list queries are paginated (`page_size=25`, max `100`), while learning tracks and topics support optional `?page=` pagination to preserve array responses for default requests. The frontend stores the current DRF token in `localStorage` and clears it automatically if a `401` response indicates expiration. Treat the application as staging-ready once provider secrets and live PostgreSQL/Resend are configured.
