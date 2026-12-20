# Phase 1 code explanation

## Files and responsibilities

- `backend/app/config.py`: reads settings from environment/`.env`; configuration is kept out of committed source code.
- `backend/app/database.py`: declares SQLAlchemy's shared `Base`, PostgreSQL engine, and session factory. Alembic and later request handlers use the same metadata/connection settings.
- `backend/app/models.py`: maps the five tables using SQLAlchemy 2 typed models. Relationships make parent/student and student/device attendance links clear. Unique and check constraints let PostgreSQL enforce core invariants.
- `backend/app/main.py`: creates the FastAPI app, checks required secret/timezone configuration, sets local development CORS, and mounts all routers under `/api/v1`.
- `backend/app/schemas.py`: validates request fields and describes response objects. Pydantic rejects invalid UUIDs, missing fields, overlong values, and scores outside 0–1.
- `backend/app/dependencies.py`: opens/closes a database session per request, decodes JWTs, reloads the user, and enforces manager/parent roles.
- `backend/app/routers/auth.py`: verifies Argon2 password hashes and issues time-limited HS256 JWT access tokens.
- `backend/app/routers/students.py`: serves manager-only student search, details, create, and update; student number conflicts return HTTP 409.
- The student router also accepts a bounded multipart profile-image upload, checks allowed image signatures, and stores files under `backend/uploads/`; FastAPI serves them at `/uploads/`.
- `backend/app/services/attendance_service.py`: converts the detected timestamp to the configured school date and performs PostgreSQL `ON CONFLICT DO NOTHING`; a duplicate returns the first row unchanged.
- `backend/app/routers/attendance.py`: authenticates device keys, validates event submissions, updates device last-seen time, and serves manager attendance/history/summary queries.
- `backend/app/routers/parents.py`: queries children and history through the authenticated parent link; unlinked or unknown students both return 404.
- `frontend/src/lib/api.ts`: typed browser fetch client for FastAPI. It attaches the stored bearer token and reports API errors to the page.
- `frontend/next.config.ts`: rewrites same-origin `/api/v1/*` and `/uploads/*` requests to FastAPI. This keeps local use simple and allows a preview hostname to serve the UI and its API calls together.
- `frontend/src/lib/session.ts`: stores the prototype access token and user identity in browser local storage. `ProtectedShell` routes signed-out users to login and sends each role to its own pages.
- `frontend/src/app/login/page.tsx`: login form; routes the user to the manager or parent area based on the role returned by the API.
- `frontend/src/app/manager/`: dashboard polls summary and attendance every four seconds; student directory supports search, details, registration, and optional image upload; attendance page filters by date.
- `frontend/src/app/parent/`: dashboard requests only the signed-in parent's linked children and polls status/history; history page lets the parent switch among their linked students.
- `frontend/src/components/`: shared navigation shell and reusable button/card/badge/loading/error components. Tailwind CSS is installed; local primitives keep this prototype lightweight and shadcn-style.
- `frontend/src/app/globals.css`: responsive login, navigation, manager tables/cards, parent cards, and mobile styles.
- `backend/migrations/env.py`: connects Alembic to the configured URL and model metadata. `versions/0001_initial_schema.py` is the reviewed initial migration.
- `backend/seed.py`: inserts a small repeatable development dataset. It requires credentials through environment variables, uses Argon2 for human passwords, and stores only a SHA-256 digest of the high-entropy device key.
- `docker-compose.yml`: starts only PostgreSQL and persists its files in a named volume. It requires configuration from root `.env`.
- `docs/`: describes the intended whole-system design while marking which functionality exists now versus later phases.

## Database operations and error handling

Alembic applies schema changes rather than creating tables at application startup. `seed.py` checks for existing records before inserting, then commits once; a missing or placeholder seed credential fails with a clear message. Unique constraints remain the final protection against duplicate identifiers. The seed script does not catch database/network errors, so a failed connection or migration returns a useful command-line traceback and nonzero exit. Attendance insertion uses database uniqueness to resolve concurrent requests safely; it does not issue an update on conflict.

## Run commands

Follow [WEBAPP_TESTING.md](WEBAPP_TESTING.md). Start PostgreSQL, migrate/seed, and start FastAPI and Next.js in separate terminals. `/docs` provides Swagger UI; the browser app runs at `http://localhost:3000`. Phase 2 live route checks passed, and the frontend type check and production build passed.
