# Architecture

## Planned system

```mermaid
flowchart LR
  Pi[Raspberry Pi 4\nOpenCV + InsightFace + liveness] -->|HTTPS + device API key\nPOST attendance event| API[FastAPI modular monolith]
  UI[Next.js manager and parent dashboards] -->|JWT + REST| API
  API -->|SQLAlchemy| DB[(PostgreSQL)]
  API -->|Attendance read endpoints| UI
```

The Pi, API, browser UI, and PostgreSQL are the only runtime components. The backend remains a modular monolith. The Pi has its own device credential and does not use a human login token. A manager and parent sign in through the web UI and use JWTs for role-protected API access. Parent attendance queries must be scoped through `parent_students` on the server.

The browser calls the same-origin `/api/v1` and `/uploads` paths. Next.js rewrites those requests to the local FastAPI service, so the browser does not need to know the API host; this also supports a single-host preview URL. The rewrite target is configured by `INTERNAL_API_ORIGIN` and defaults to `http://127.0.0.1:8000`.

## Current project structure

```text
backend/
  app/                 settings, SQLAlchemy base, five database models
  migrations/          Alembic environment and initial schema
  seed.py              safe, repeatable development records
  requirements.txt
  .env.example
frontend/
  src/app/             login, manager, and parent App Router pages
  src/components/      protected shell and reusable UI primitives
  src/lib/             API client and browser session helpers
  src/types/           shared API response types
docs/                   project and implementation documentation
docker-compose.yml      optional local PostgreSQL service
.env.example            PostgreSQL Compose configuration template
prompt.md               original project brief
```

The API and manager/parent website are implemented. Raspberry Pi client integration and deployment hardening remain future work.
