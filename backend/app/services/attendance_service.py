"""Attendance persistence with PostgreSQL conflict-safe duplicate handling."""

from datetime import date, datetime, timezone
from zoneinfo import ZoneInfo

from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.config import settings
from app.models import Attendance, Device, Student
from app.schemas import DeviceAttendanceRequest


def school_date(detected_at: datetime) -> date:
    """Convert an event time to the school's configured local calendar date."""
    if detected_at.tzinfo is None:
        raise ValueError("detected_at must include a timezone")
    return detected_at.astimezone(ZoneInfo(settings.school_timezone)).date()


def record_attendance(db: Session, device: Device, event: DeviceAttendanceRequest) -> tuple[Attendance, Student, bool]:
    """Insert once, or return the first check-in without changing its timestamp."""
    student = db.get(Student, event.student_id)
    if student is None:
        raise LookupError("Student not found")

    event_date = school_date(event.detected_at)
    existing_event = db.scalar(select(Attendance).where(Attendance.event_id == event.event_id))
    if existing_event is not None:
        if existing_event.student_id != event.student_id:
            raise ValueError("event_id has already been used for a different student")
        return existing_event, student, True

    values = {
        "event_id": event.event_id,
        "student_id": event.student_id,
        "device_id": device.id,
        "attendance_date": event_date,
        "check_in_at": event.detected_at.astimezone(timezone.utc),
        "recognition_confidence": event.recognition_confidence,
        "liveness_score": event.liveness_score,
    }
    statement = insert(Attendance).values(**values).on_conflict_do_nothing().returning(Attendance.id)
    inserted_id = db.scalar(statement)
    db.flush()
    if inserted_id is not None:
        attendance = db.get(Attendance, inserted_id)
        return attendance, student, False

    # Another request may have won either unique constraint. Read the committed
    # row after PostgreSQL has resolved the conflict; never update its check-in.
    attendance = db.scalar(select(Attendance).where(Attendance.event_id == event.event_id))
    if attendance is None:
        attendance = db.scalar(select(Attendance).where(
            Attendance.student_id == event.student_id,
            Attendance.attendance_date == event_date,
        ))
    if attendance is None:
        raise RuntimeError("Attendance conflict occurred but existing row was not found")
    if attendance.event_id == event.event_id and attendance.student_id != event.student_id:
        raise ValueError("event_id has already been used for a different student")
    return attendance, student, True
