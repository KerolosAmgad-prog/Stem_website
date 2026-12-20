"""Manager attendance views and Raspberry Pi attendance ingestion."""

import hashlib
from datetime import date, datetime, timezone
from uuid import UUID
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, Header, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.config import settings
from app.dependencies import get_db, manager_required
from app.models import Attendance, Device, Student
from app.schemas import AttendanceOut, AttendancePage, AttendanceSummary, DeviceAttendanceRequest, DeviceAttendanceResponse, AttendanceStudent
from app.services.attendance_service import record_attendance

router = APIRouter(tags=["attendance"])


def _out(record: Attendance, student: Student) -> AttendanceOut:
    return AttendanceOut(
        id=record.id,
        event_id=record.event_id,
        student_id=student.id,
        student_name=f"{student.first_name} {student.last_name}",
        student_number=student.student_number,
        class_name=student.class_name,
        device_id=record.device_id,
        attendance_date=record.attendance_date,
        check_in_at=record.check_in_at,
        recognition_confidence=record.recognition_confidence,
        liveness_score=record.liveness_score,
    )


@router.post("/device/attendance", response_model=DeviceAttendanceResponse)
def submit_device_attendance(
    payload: DeviceAttendanceRequest,
    device_key: str | None = Header(default=None, alias="X-Device-API-Key"),
    db: Session = Depends(get_db),
) -> DeviceAttendanceResponse:
    if not device_key:
        raise HTTPException(status_code=401, detail="Missing device API key")
    digest = hashlib.sha256(device_key.encode("utf-8")).hexdigest()
    device = db.scalar(select(Device).where(Device.api_key_hash == digest))
    if device is None:
        raise HTTPException(status_code=401, detail="Invalid device API key")
    if not device.is_active:
        raise HTTPException(status_code=403, detail="Device is inactive")
    if payload.detected_at.tzinfo is None:
        raise HTTPException(status_code=422, detail="detected_at must include a timezone")
    if payload.detected_at > datetime.now(timezone.utc).astimezone(payload.detected_at.tzinfo):
        raise HTTPException(status_code=422, detail="detected_at cannot be in the future")
    try:
        attendance, student, already_recorded = record_attendance(db, device, payload)
    except LookupError as error:
        db.rollback()
        raise HTTPException(status_code=404, detail=str(error))
    except ValueError as error:
        db.rollback()
        raise HTTPException(status_code=409, detail=str(error))
    except Exception:
        db.rollback()
        raise
    device.last_seen_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(attendance)
    return DeviceAttendanceResponse(
        already_recorded=already_recorded,
        message="Attendance already recorded today" if already_recorded else "Attendance recorded successfully",
        attendance=AttendanceStudent(student_id=student.id, student_name=f"{student.first_name} {student.last_name}", check_in_at=attendance.check_in_at),
    )


@router.get("/attendance/today", response_model=list[AttendanceOut], dependencies=[Depends(manager_required)])
def attendance_today(db: Session = Depends(get_db)) -> list[AttendanceOut]:
    today = datetime.now(ZoneInfo(settings.school_timezone)).date()
    rows = db.execute(select(Attendance, Student).join(Student).where(Attendance.attendance_date == today).order_by(Attendance.check_in_at.desc())).all()
    return [_out(record, student) for record, student in rows]


@router.get("/attendance", response_model=AttendancePage, dependencies=[Depends(manager_required)])
def attendance_history(
    attendance_date: date | None = Query(default=None),
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    student_id: UUID | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=100),
    db: Session = Depends(get_db),
) -> AttendancePage:
    if start_date and end_date and start_date > end_date:
        raise HTTPException(status_code=422, detail="start_date must be on or before end_date")
    filters = []
    if attendance_date:
        filters.append(Attendance.attendance_date == attendance_date)
    if start_date:
        filters.append(Attendance.attendance_date >= start_date)
    if end_date:
        filters.append(Attendance.attendance_date <= end_date)
    if student_id:
        filters.append(Attendance.student_id == student_id)
    total = db.scalar(select(func.count()).select_from(Attendance).where(*filters)) or 0
    rows = db.execute(
        select(Attendance, Student).join(Student).where(*filters)
        .order_by(Attendance.attendance_date.desc(), Attendance.check_in_at.desc())
        .offset((page - 1) * page_size).limit(page_size)
    ).all()
    return AttendancePage(items=[_out(record, student) for record, student in rows], total=total, page=page, page_size=page_size)


@router.get("/attendance/summary", response_model=AttendanceSummary, dependencies=[Depends(manager_required)])
def attendance_summary(for_date: date | None = Query(default=None), db: Session = Depends(get_db)) -> AttendanceSummary:
    day = for_date or datetime.now(ZoneInfo(settings.school_timezone)).date()
    total = db.scalar(select(func.count()).select_from(Student)) or 0
    present = db.scalar(select(func.count()).select_from(Attendance).where(Attendance.attendance_date == day)) or 0
    return AttendanceSummary(
        attendance_date=day,
        total_students=total,
        present_students=present,
        absent_students=max(total - present, 0),
        attendance_percentage=round((present / total * 100) if total else 0.0, 2),
    )
