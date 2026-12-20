"""Validated API input and output shapes."""

from datetime import date, datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=1024)


class UserOut(BaseModel):
    id: UUID
    full_name: str
    role: str

    model_config = ConfigDict(from_attributes=True)


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class StudentCreate(BaseModel):
    student_number: str = Field(min_length=1, max_length=50)
    first_name: str = Field(min_length=1, max_length=100)
    last_name: str = Field(min_length=1, max_length=100)
    class_name: str = Field(min_length=1, max_length=100)
    profile_image: Optional[str] = Field(default=None, max_length=500)


class StudentUpdate(BaseModel):
    student_number: Optional[str] = Field(default=None, min_length=1, max_length=50)
    first_name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    last_name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    class_name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    profile_image: Optional[str] = Field(default=None, max_length=500)

    @field_validator("student_number", "first_name", "last_name", "class_name", mode="before")
    @classmethod
    def required_update_values_cannot_be_null(cls, value):
        if value is None:
            raise ValueError("This field cannot be null")
        return value


class StudentOut(BaseModel):
    id: UUID
    student_number: str
    first_name: str
    last_name: str
    class_name: str
    profile_image: Optional[str]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class DeviceAttendanceRequest(BaseModel):
    event_id: str = Field(min_length=1, max_length=200)
    student_id: UUID
    detected_at: datetime
    recognition_confidence: Optional[float] = Field(default=None, ge=0, le=1)
    liveness_score: Optional[float] = Field(default=None, ge=0, le=1)


class AttendanceStudent(BaseModel):
    student_id: UUID
    student_name: str
    check_in_at: datetime


class DeviceAttendanceResponse(BaseModel):
    success: bool = True
    already_recorded: bool
    message: str
    attendance: AttendanceStudent


class AttendanceOut(BaseModel):
    id: UUID
    event_id: str
    student_id: UUID
    student_name: str
    student_number: str
    class_name: str
    device_id: UUID
    attendance_date: date
    check_in_at: datetime
    recognition_confidence: Optional[float]
    liveness_score: Optional[float]


class AttendancePage(BaseModel):
    items: list[AttendanceOut]
    total: int
    page: int
    page_size: int


class AttendanceSummary(BaseModel):
    attendance_date: date
    total_students: int
    present_students: int
    absent_students: int
    attendance_percentage: float


class ParentChildOut(BaseModel):
    id: UUID
    student_number: str
    first_name: str
    last_name: str
    class_name: str
    profile_image: Optional[str]

    model_config = ConfigDict(from_attributes=True)


class ParentTodayOut(BaseModel):
    student_id: UUID
    student_name: str
    attendance_date: date
    status: str
    check_in_at: Optional[datetime]
