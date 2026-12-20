"""Parent child and attendance views with server-side ownership checks."""

from datetime import date, datetime
from uuid import UUID
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.config import settings
from app.dependencies import get_db, parent_required
from app.models import Attendance, ParentStudent, Student, User
from app.routers.attendance import _out
from app.schemas import AttendanceOut, AttendancePage, ParentChildOut, ParentTodayOut

router = APIRouter(prefix="/parent", tags=["parents"], dependencies=[Depends(parent_required)])


def _linked_student(db: Session, parent: User, student_id: UUID) -> Student:
    student = db.scalar(
        select(Student).join(ParentStudent, ParentStudent.student_id == Student.id)
        .where(ParentStudent.parent_id == parent.id, Student.id == student_id)
    )
    if student is None:
        # A 404 avoids confirming whether another family's student exists.
        raise HTTPException(status_code=404, detail="Child not found")
    return student


@router.get("/children", response_model=list[ParentChildOut])
def list_children(db: Session = Depends(get_db), parent: User = Depends(parent_required)) -> list[Student]:
    query = select(Student).join(ParentStudent, ParentStudent.student_id == Student.id).where(ParentStudent.parent_id == parent.id).order_by(Student.last_name, Student.first_name)
    return list(db.scalars(query))


@router.get("/children/{student_id}/attendance", response_model=AttendancePage)
def child_attendance(
    student_id: UUID,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=100),
    db: Session = Depends(get_db),
    parent: User = Depends(parent_required),
) -> AttendancePage:
    student = _linked_student(db, parent, student_id)
    query = select(Attendance).where(Attendance.student_id == student.id)
    total = db.scalar(select(func.count()).select_from(Attendance).where(Attendance.student_id == student.id)) or 0
    records = list(db.scalars(query.order_by(Attendance.attendance_date.desc(), Attendance.check_in_at.desc()).offset((page - 1) * page_size).limit(page_size)))
    return AttendancePage(items=[_out(record, student) for record in records], total=total, page=page, page_size=page_size)


@router.get("/children/{student_id}/attendance/today", response_model=ParentTodayOut)
def child_attendance_today(student_id: UUID, db: Session = Depends(get_db), parent: User = Depends(parent_required)) -> ParentTodayOut:
    student = _linked_student(db, parent, student_id)
    today = datetime.now(ZoneInfo(settings.school_timezone)).date()
    record = db.scalar(select(Attendance).where(Attendance.student_id == student.id, Attendance.attendance_date == today))
    return ParentTodayOut(
        student_id=student.id,
        student_name=f"{student.first_name} {student.last_name}",
        attendance_date=today,
        status="PRESENT" if record else "NOT_RECORDED",
        check_in_at=record.check_in_at if record else None,
    )
