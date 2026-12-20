"""Manager-only student directory and registration endpoints."""

from pathlib import Path
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy import or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.dependencies import get_db, manager_required
from app.models import Student, User
from app.schemas import StudentCreate, StudentOut, StudentUpdate

router = APIRouter(prefix="/students", tags=["students"], dependencies=[Depends(manager_required)])
UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"
MAX_IMAGE_BYTES = 5 * 1024 * 1024
IMAGE_TYPES = {
    "image/jpeg": (".jpg", lambda data: data.startswith(b"\xff\xd8\xff")),
    "image/png": (".png", lambda data: data.startswith(b"\x89PNG\r\n\x1a\n")),
    "image/webp": (".webp", lambda data: len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP"),
}


@router.get("", response_model=list[StudentOut])
def list_students(
    search: str | None = Query(default=None, max_length=100),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=100),
    db: Session = Depends(get_db),
) -> list[Student]:
    query = select(Student)
    if search:
        pattern = f"%{search.strip()}%"
        query = query.where(or_(Student.first_name.ilike(pattern), Student.last_name.ilike(pattern), Student.student_number.ilike(pattern), Student.class_name.ilike(pattern)))
    return list(db.scalars(query.order_by(Student.last_name, Student.first_name).offset((page - 1) * page_size).limit(page_size)))


@router.get("/{student_id}", response_model=StudentOut)
def get_student(student_id: UUID, db: Session = Depends(get_db)) -> Student:
    student = db.get(Student, student_id)
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")
    return student


@router.post("", response_model=StudentOut, status_code=status.HTTP_201_CREATED)
def create_student(payload: StudentCreate, db: Session = Depends(get_db), _: User = Depends(manager_required)) -> Student:
    student = Student(**payload.model_dump())
    db.add(student)
    try:
        db.commit()
        db.refresh(student)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Student number already exists")
    return student


@router.put("/{student_id}", response_model=StudentOut)
def update_student(student_id: UUID, payload: StudentUpdate, db: Session = Depends(get_db), _: User = Depends(manager_required)) -> Student:
    student = db.get(Student, student_id)
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(student, key, value)
    try:
        db.commit()
        db.refresh(student)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Student number already exists")
    return student


@router.post("/{student_id}/profile-image", response_model=StudentOut)
async def upload_profile_image(
    student_id: UUID,
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
) -> Student:
    """Save a small JPEG/PNG/WebP display image and store its URL on the student."""
    student = db.get(Student, student_id)
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")
    image_type = IMAGE_TYPES.get(image.content_type or "")
    if image_type is None:
        raise HTTPException(status_code=415, detail="Upload a JPEG, PNG, or WebP image")
    contents = await image.read(MAX_IMAGE_BYTES + 1)
    if len(contents) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="Profile image must be 5 MB or smaller")
    extension, signature_check = image_type
    if not signature_check(contents):
        raise HTTPException(status_code=415, detail="File content does not match its image type")

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid4().hex}{extension}"
    file_path = UPLOAD_DIR / filename
    file_path.write_bytes(contents)
    student.profile_image = f"/uploads/{filename}"
    try:
        db.commit()
        db.refresh(student)
    except Exception:
        db.rollback()
        file_path.unlink(missing_ok=True)
        raise
    return student
