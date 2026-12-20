# Run and test the web app on Windows

The development setup uses three terminals: PostgreSQL, FastAPI, and Next.js. Keep the first two running while you use the site.

## One-time setup

From the repository root in PowerShell:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
if (-not (Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
if (-not (Test-Path frontend/.env.local)) { Copy-Item frontend/.env.example frontend/.env.local }
```

Edit both `.env` files. Root `.env` supplies PostgreSQL credentials to Docker. In `backend/.env`, make `DATABASE_URL` use the same DB name, username, and password; set manager/parent passwords and a long random `JWT_SECRET` (at least 32 characters). The backend seed creates the accounts and test device. These `.env` files are ignored by Git.

Install Python dependencies once:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend/requirements.txt
```

Install frontend dependencies once:

```powershell
Set-Location frontend
pnpm install
Set-Location ..
```

Node.js 20.9 or newer and `pnpm` are required. The tested setup used Node 24, Next.js 16.5.2, React 19.2, and Tailwind CSS 4.

## Start the services

### Terminal 1 — PostgreSQL

From the repository root:

```powershell
docker compose up -d db
```

### Terminal 2 — backend API

From the repository root (activate `.venv` first if this is a new terminal):

```powershell
.\.venv\Scripts\Activate.ps1
Set-Location backend
alembic upgrade head
python -m seed
uvicorn app.main:app --reload
```

The API is at `http://127.0.0.1:8000`; Swagger UI is at `http://127.0.0.1:8000/docs`.

### Terminal 3 — website

From the repository root:

```powershell
Set-Location frontend
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). If you change API URLs in `frontend/.env.local`, restart Next.js for the change to take effect.

## Test as a manager

1. In `backend/.env`, note `SEED_MANAGER_EMAIL` and `SEED_MANAGER_PASSWORD`. The sample email is `manager@school.com`.
2. Sign in at `http://localhost:3000/login`.
3. Confirm the dashboard shows totals and today's check-ins. It polls the API every four seconds.
4. Open **Students**, search by name/class/student number, register a student, optionally attach a JPEG/PNG/WebP image, and open **Details** on a row.
5. Open **Attendance** and choose a date to view that day's history.

## Test as a parent

1. Sign out, then sign in using `SEED_PARENT_EMAIL` and `SEED_PARENT_PASSWORD` from `backend/.env` (sample email: `parent@school.com`).
2. The seeded parent is linked to Ahmed Ali. Confirm the dashboard shows only that child, today's attendance state, and recent check-ins.
3. Open **Attendance history** and confirm the child's dates/times appear. Parent routes enforce the link on the server, so a different student's ID returns 404.

## Test the Pi attendance flow without a Raspberry Pi

1. Sign in as manager and open Swagger at `http://127.0.0.1:8000/docs` in a separate tab. Find `GET /api/v1/students` and copy a student's UUID (Ahmed Ali is already linked to the sample parent).
2. Find `POST /api/v1/device/attendance`. In the `X-Device-API-Key` header field, use `SEED_DEVICE_API_KEY` from `backend/.env`.
3. Send JSON like this, replacing the student UUID and timestamp. In PowerShell, get a current UTC timestamp with `(Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")`:

```json
{
  "event_id": "manual-test-unique-001",
  "student_id": "STUDENT_UUID_FROM_GET_STUDENTS",
  "detected_at": "CURRENT_UTC_ISO_TIMESTAMP",
  "recognition_confidence": 0.85,
  "liveness_score": 0.96
}
```

4. The first request returns `already_recorded: false`. Send it again; the API returns `already_recorded: true` and the same original `check_in_at`.
5. Within about four seconds, the manager dashboard should show the arrival. If the student is Ahmed Ali, the parent dashboard should also update.

Use a fresh `event_id` for each manual test. The API still limits attendance to one row per student per school-local date even if the event ID changes.

## Useful checks and stopping services

```powershell
# Frontend static checks/build, from frontend/
pnpm typecheck
pnpm build

# Stop PostgreSQL, from repository root
docker compose down
```

Stop the API and website with `Ctrl+C` in their terminals. `docker compose down -v` deletes the local database volume and all its test data; use it only when you intend to reset the database.
