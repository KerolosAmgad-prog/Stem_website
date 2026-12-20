"""Create a development manager, parent, students, one device, and their links.

All credentials are supplied through the environment. Passwords and the raw
device key are hashed before storage and are never written to the database.
"""

import hashlib
import os

from pwdlib import PasswordHash
from dotenv import load_dotenv
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models import Device, ParentStudent, Student, User

password_hasher = PasswordHash.recommended()
load_dotenv()


def hash_device_key(secret: str) -> str:
    """Hash the random device key; it is not used as a human password."""
    return hashlib.sha256(secret.encode("utf-8")).hexdigest()


def required(name: str) -> str:
    value = os.getenv(name)
    if not value or value.startswith("replace-"):
        raise RuntimeError(f"Set {name} to a non-placeholder value before seeding.")
    return value


def seed(session: Session) -> None:
    manager_email = required("SEED_MANAGER_EMAIL").strip().lower()
    parent_email = required("SEED_PARENT_EMAIL").strip().lower()
    manager_password = required("SEED_MANAGER_PASSWORD")
    parent_password = required("SEED_PARENT_PASSWORD")
    device_key = required("SEED_DEVICE_API_KEY")

    manager = session.scalar(select(User).where(User.email == manager_email))
    if manager is None:
        session.add(User(full_name="School Manager", email=manager_email, password_hash=password_hasher.hash(manager_password), role="MANAGER"))
    parent = session.scalar(select(User).where(User.email == parent_email))
    if parent is None:
        parent = User(full_name="Sample Parent", email=parent_email, password_hash=password_hasher.hash(parent_password), role="PARENT")
        session.add(parent)
        session.flush()

    students = []
    for number, first, last, class_name in [
        ("STU-1001", "Ahmed", "Ali", "Grade 5A"),
        ("STU-1002", "Mariam", "Hassan", "Grade 3B"),
    ]:
        student = session.scalar(select(Student).where(Student.student_number == number))
        if student is None:
            student = Student(student_number=number, first_name=first, last_name=last, class_name=class_name)
            session.add(student)
            session.flush()
        students.append(student)
    if parent is not None:
        for student in students[:1]:
            linked = session.scalar(select(ParentStudent).where(ParentStudent.parent_id == parent.id, ParentStudent.student_id == student.id))
            if linked is None:
                session.add(ParentStudent(parent_id=parent.id, student_id=student.id))

    key_hash = hash_device_key(device_key)
    if session.scalar(select(Device).where(Device.api_key_hash == key_hash)) is None:
        session.add(Device(device_name="School Raspberry Pi", api_key_hash=key_hash, is_active=True))


if __name__ == "__main__":
    with SessionLocal() as db:
        seed(db)
        db.commit()
    print("Development records are ready. Keep the device key in secure local configuration.")
