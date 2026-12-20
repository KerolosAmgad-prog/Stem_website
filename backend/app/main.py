"""FastAPI application entry point for the school attendance API."""

from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from app.config import settings
from app.routers import attendance, auth, parents, students

if len(settings.jwt_secret) < 32 or settings.jwt_secret.startswith("replace-"):
    raise RuntimeError("Set JWT_SECRET to a private random value of at least 32 characters in backend/.env")
try:
    ZoneInfo(settings.school_timezone)
except ZoneInfoNotFoundError as error:
    raise RuntimeError(f"SCHOOL_TIMEZONE is not a valid IANA timezone: {settings.school_timezone}") from error

app = FastAPI(
    title="AI School Attendance API",
    version="0.2.0",
    description="Prototype API for managers, parents, and Raspberry Pi attendance devices.",
)

# Local Next.js development origin. Configure deployment CORS separately.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "X-Device-API-Key"],
)

app.include_router(auth.router, prefix="/api/v1")
app.include_router(students.router, prefix="/api/v1")
app.include_router(attendance.router, prefix="/api/v1")
app.include_router(parents.router, prefix="/api/v1")
uploads_path = Path(__file__).resolve().parent.parent / "uploads"
uploads_path.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=uploads_path), name="uploads")


@app.get("/health", tags=["health"])
def health() -> dict[str, str]:
    """Basic process health; database readiness is exercised by API calls."""
    return {"status": "ok"}
