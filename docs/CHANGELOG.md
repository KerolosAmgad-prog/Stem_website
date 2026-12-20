# Changelog

## 2026-12-16 — Phases 3 and 4: manager and parent website

- Added the Next.js App Router frontend with TypeScript, Tailwind CSS, responsive styles, shared components, typed API client, and API types.
- Added role-aware login, browser session handling, and protected manager/parent navigation.
- Added manager live dashboard polling every four seconds, student register/search/details/create/image upload, and date-filtered attendance history.
- Added parent dashboard with linked child cards, current status/check-in time, recent history, and a dedicated history view. Parent scoping remains enforced by the backend.
- Verified with TypeScript checking and an optimized production build.
- Added same-origin Next.js API/image rewrites, verified by completing manager login through the frontend origin.
- Added Windows run and test instructions for PostgreSQL, FastAPI, Next.js, and the Pi event flow.

## 2026-12-16 — Phase 2: FastAPI backend

- Added the FastAPI app, OpenAPI/Swagger UI, local development CORS, and health route.
- Added Argon2 login verification, time-limited JWTs, current-user lookup, and role dependencies.
- Added manager student search/detail/create/update routes and conflict responses.
- Added device-key attendance ingestion with timezone-aware school dates and PostgreSQL conflict-safe duplicate/idempotency behavior.
- Added manager attendance history, today's records, and summary, plus parent-linked child/history/today routes.
- Added request/response schemas, configuration requirements, API contract, and code explanation updates.
- Added a manager-only profile-image upload with MIME/signature/size checks and static file serving.
- Verified Alembic migration/model parity and live route behavior against local PostgreSQL: auth, RBAC, student CRUD/search/image upload, event validation, duplicate preservation, manager reporting, and parent-child authorization.

## 2026-12-16 — Phase 1: database foundation

- Added SQLAlchemy 2 models for users, students, parent/student links, devices, and attendance.
- Added PostgreSQL constraints for roles, unique student/day check-ins, unique event IDs, parent/student link uniqueness, and score ranges.
- Added Alembic configuration and initial migration.
- Added environment-based seed data using Argon2 password hashes and a hashed device key.
- Added optional PostgreSQL Compose service and database/setup documentation.
- Deferred API, frontend, hardware integration, and runtime DB verification to their requested later phases.
