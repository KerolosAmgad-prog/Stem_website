# AI School Attendance Prototype

The prototype includes PostgreSQL, a FastAPI backend, and a Next.js manager/parent website. Raspberry Pi client integration remains a future phase. The backend uses Python 3.11+, SQLAlchemy 2.x, and Alembic; PostgreSQL runs locally with Docker Compose.

## Start PostgreSQL

1. Copy root `.env.example` to `.env` and choose a strong local PostgreSQL password.
2. Run `docker compose up -d db` from the repository root.
3. Copy `backend/.env.example` to `backend/.env`. Set `DATABASE_URL` to use the same database username/password as root `.env`; set the manager, parent, and device seed credentials to values you control.
4. In `backend/`, create and activate a virtual environment, then run:

```powershell
python -m pip install -r requirements.txt
alembic upgrade head
python -m seed
```

The seed command creates a manager, a parent linked to Ahmed Ali, two example students, and one active device. Human passwords are stored as Argon2 hashes; the device key is stored as a SHA-256 hash. Keep the raw device key in your local secure configuration so the device client can present it later. Set `JWT_SECRET` to at least 32 random characters and choose `SCHOOL_TIMEZONE` (default `Africa/Cairo`).

## Run the API

After migrating/seeding and with the `backend` virtual environment active, run:

```powershell
uvicorn app.main:app --reload
```

Open `http://127.0.0.1:8000/docs` for Swagger UI and `http://127.0.0.1:8000/health` for process health. Sign in through `POST /api/v1/auth/login`, then use its bearer token for human routes. The device key is provided via the `X-Device-API-Key` header. CORS currently permits local Next.js development on port 3000; configure production origins and HTTPS before deployment.

To remove the local database container, use `docker compose down`. Its named volume keeps data between restarts. For a full local reset, intentionally remove the volume with `docker compose down -v`.

## Phase status

- Complete: five-table PostgreSQL model, initial Alembic migration, environment configuration, optional PostgreSQL Compose service, and idempotent sample seed.
- Complete: FastAPI login/JWT identity, manager student CRUD, device attendance, manager attendance views, and parent-scoped attendance routes.
- Complete: manager-only JPEG/PNG/WebP student profile-image upload (5 MB limit) and static serving.
- Verified against local PostgreSQL: migration, seed, OpenAPI route generation, authentication/role checks, student CRUD/search/image upload, device validation, attendance de-duplication, manager reporting, and parent access isolation.
- Complete: Next.js login, manager dashboard/students/attendance pages, parent dashboard/history, live polling, and API integration.
- Verified: Python API routes against PostgreSQL; frontend TypeScript check and optimized production build.
- Pending: Raspberry Pi client integration, production HTTPS/CORS configuration, and deployment hardening.

See [WEBAPP_TESTING.md](WEBAPP_TESTING.md) for Windows run steps. Also see [ARCHITECTURE.md](ARCHITECTURE.md), [DATABASE.md](DATABASE.md), [API_ENDPOINTS.md](API_ENDPOINTS.md), [ATTENDANCE_FLOW.md](ATTENDANCE_FLOW.md), [CODE_EXPLANATION.md](CODE_EXPLANATION.md), and [CHANGELOG.md](CHANGELOG.md).
