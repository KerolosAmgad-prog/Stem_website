# PROJECT: AI SCHOOL ATTENDANCE SYSTEM — WEB PROTOTYPE

## 1. YOUR ROLE

Act as a Senior Full-Stack Developer and Software Architect.

Build a simple, functional prototype of a School Attendance Web Application connected to a Raspberry Pi facial recognition system.

This is an MVP/prototype, NOT a complete enterprise school management system.

Prioritize:
- Simple architecture.
- Working functionality.
- Clean and understandable code.
- Easy testing.
- Clear API endpoints.
- Good documentation.

I am an AI Engineer with programming experience. Explain the code and document what you implement so I can understand and maintain the project.

Do not overcomplicate the architecture or introduce unnecessary features.

---

## 2. PROJECT OBJECTIVE

The school uses a Raspberry Pi 4 with a USB webcam and facial recognition.

The Raspberry Pi runs:
- Python
- OpenCV
- InsightFace (`buffalo_sc`)
- Face matching using embeddings
- Liveness detection
- Tkinter GUI

When a student is recognized, the Raspberry Pi sends an attendance request to the backend.

The website must display the attendance event immediately.

The prototype has only two website user roles:

### A. School Manager

The manager can:
- Log in.
- View the main dashboard.
- View all registered students.
- View student details.
- Add a student.
- View today's attendance.
- View attendance history.
- Search students.
- View attendance statistics.

### B. Parent

The parent can:
- Log in.
- View their linked children.
- View their children's attendance status.
- View attendance history.
- See the date and check-in time.

Parents must only see their own linked children.

---

## 3. TECHNOLOGY STACK

### Backend
- Python 3.11+
- FastAPI
- PostgreSQL
- SQLAlchemy 2.x
- Pydantic
- Alembic
- JWT authentication

### Frontend
- Next.js
- TypeScript
- Tailwind CSS
- shadcn/ui
- Axios or Fetch API

### Development
- Windows laptop.
- VS Code.
- Docker Compose for PostgreSQL (optional).
- Swagger UI for API testing.

Build a modular monolith. Do not use microservices.

---

## 4. SIMPLE DATABASE DESIGN

Create only the tables necessary for this prototype.

### Table 1: users

Stores manager and parent login information.

Fields:
- id: UUID, primary key
- full_name
- email: unique
- password_hash
- role: MANAGER or PARENT
- created_at

### Table 2: students

Stores student information.

Fields:
- id: UUID, primary key
- student_number: unique
- first_name
- last_name
- class_name
- profile_image: optional
- created_at

### Table 3: parent_students

Connects parents to their children.

Fields:
- id
- parent_id: foreign key to users.id
- student_id: foreign key to students.id

A parent can have multiple children.

A student can have multiple parents.

### Table 4: devices

Stores Raspberry Pi device information.

Fields:
- id: UUID, primary key
- device_name
- api_key_hash
- is_active
- last_seen_at

For this prototype, use one school and one Raspberry Pi device, but keep the design easy to expand.

### Table 5: attendance

Stores attendance records.

Fields:
- id: UUID, primary key
- student_id: foreign key to students.id
- device_id: foreign key to devices.id
- attendance_date
- check_in_at
- recognition_confidence: optional
- liveness_score: optional
- created_at

Add a database unique constraint:

(student_id, attendance_date)

For this first prototype, assume one attendance check-in per student per day.

### IMPORTANT ATTENDANCE RULE

If a student is detected repeatedly during the same day:

- Do not create another attendance record.
- Do not overwrite the original check-in time.
- Return the existing attendance record.
- Inform the Raspberry Pi that attendance was already recorded.

Use PostgreSQL conflict-safe insertion.

---

## 5. BACKEND API ENDPOINTS

Use:

`/api/v1`

### A. Authentication

POST `/api/v1/auth/login`

Request:

{
  "email": "manager@school.com",
  "password": "password"
}

Response:

{
  "access_token": "JWT_TOKEN",
  "token_type": "bearer",
  "user": {
    "id": "UUID",
    "full_name": "School Manager",
    "role": "MANAGER"
  }
}

GET `/api/v1/auth/me`

Return the current authenticated user.

### B. Students

GET `/api/v1/students`

Manager-only.

Return all students.

GET `/api/v1/students/{student_id}`

Return student details.

POST `/api/v1/students`

Manager-only.

Create a student.

PUT `/api/v1/students/{student_id}`

Manager-only.

Update student information.

For the prototype, do not build a complicated face-enrollment workflow. Allow an optional profile image upload for display purposes.

### C. Attendance — Raspberry Pi

POST `/api/v1/device/attendance`

This endpoint receives attendance requests from the Raspberry Pi.

Authenticate the request using the registered device's API key.

Request body:

{
  "event_id": "unique-event-id",
  "student_id": "STUDENT_UUID",
  "detected_at": "2026-12-16T07:30:00Z",
  "recognition_confidence": 0.85,
  "liveness_score": 0.96
}

Backend responsibilities:

1. Authenticate the device.
2. Verify that the device is active.
3. Verify that the student exists.
4. Validate the timestamp and score ranges.
5. Check if the student already has an attendance record for that date.
6. If not, create the attendance record.
7. If yes, return the existing record.
8. Never overwrite the original check-in time.

First attendance response:

{
  "success": true,
  "already_recorded": false,
  "message": "Attendance recorded successfully",
  "attendance": {
    "student_id": "STUDENT_UUID",
    "student_name": "Ahmed Ali",
    "check_in_at": "2026-12-16T07:30:00Z"
  }
}

Duplicate attendance response:

{
  "success": true,
  "already_recorded": true,
  "message": "Attendance already recorded today",
  "attendance": {
    "student_id": "STUDENT_UUID",
    "student_name": "Ahmed Ali",
    "check_in_at": "2026-12-16T07:30:00Z"
  }
}

Use a unique event ID to make device retries idempotent.

### D. Attendance for the Manager

GET `/api/v1/attendance/today`

Return all students who attended today.

GET `/api/v1/attendance`

Support:
- Date filtering.
- Student filtering.
- Pagination.

GET `/api/v1/attendance/summary`

Return:
- Total students.
- Present students.
- Absent students.
- Attendance percentage.

### E. Attendance for Parents

GET `/api/v1/parent/children`

Return the children linked to the authenticated parent.

GET `/api/v1/parent/children/{student_id}/attendance`

Return attendance history for that child.

GET `/api/v1/parent/children/{student_id}/attendance/today`

Return today's attendance status and check-in time.

IMPORTANT:
Every parent endpoint must verify that the requested student belongs to the authenticated parent.

Never trust the student ID supplied by the frontend.

---

## 6. WEBSITE DESIGN

Build a clean, responsive dashboard.

Use a modern, simple school-management design.

### A. Login Page

Fields:
- Email
- Password
- Login button

After login:
- MANAGER goes to `/manager/dashboard`.
- PARENT goes to `/parent/dashboard`.

### B. School Manager Dashboard

Display four statistic cards:

1. Total Students.
2. Present Today.
3. Absent Today.
4. Attendance Percentage.

Below the cards, display a live attendance table.

Columns:

| Student | Student Number | Class | Check-in Time | Status |
|---|---|---|---|---|

The table must automatically update when a student is recognized by the Raspberry Pi.

Use polling every 3–5 seconds for the prototype.

Do not build WebSockets unless there is a clear need.

Add a Students page containing:
- Student list.
- Search field.
- Add Student button.
- Student details.

Add an Attendance page containing:
- Today's attendance.
- Attendance history.
- Date filter.

### C. Parent Dashboard

Display:

- Welcome message.
- Children's names.
- Class.
- Today's attendance status.
- Check-in time.
- Attendance history.

Example:

Student: Ahmed Ali

Today's Status:
PRESENT

Check-in Time:
07:30 AM

If the student has not attended:

Today's Status:
NOT RECORDED

Do not show another parent's students.

---

## 7. LIVE ATTENDANCE UPDATE

This is the main functionality of the prototype.

Expected workflow:

1. Raspberry Pi detects a face.
2. Face matching identifies the student.
3. Liveness detection passes.
4. Raspberry Pi sends POST `/api/v1/device/attendance`.
5. Backend validates and saves the attendance record.
6. Manager dashboard retrieves the latest attendance data.
7. The new record appears automatically.
8. The parent's dashboard displays the updated attendance for their child.

Use polling every 3–5 seconds for the prototype.

Show:
- Student name.
- Check-in time.
- Attendance status.

Do not display attendance from an unrecognized face.

Do not submit attendance if liveness detection fails.

---

## 8. SIMPLE PROJECT STRUCTURE

backend/
    app/
        main.py
        database.py
        models.py
        schemas.py
        security.py
        dependencies.py
        routers/
            auth.py
            students.py
            attendance.py
            parents.py
            devices.py
        services/
            attendance_service.py
            student_service.py
        config.py
    tests/
        test_auth.py
        test_students.py
        test_attendance.py
    requirements.txt
    .env.example

frontend/
    src/
        app/
            login/
            manager/
                dashboard/
                students/
                attendance/
            parent/
                dashboard/
                attendance/
        components/
        services/
        types/
    package.json
    .env.example

docs/
    README.md
    ARCHITECTURE.md
    DATABASE.md
    API_ENDPOINTS.md
    ATTENDANCE_FLOW.md
    CODE_EXPLANATION.md
    CHANGELOG.md

docker-compose.yml

Keep the structure simple. Do not create unnecessary modules or folders.

---

## 9. SECURITY

Implement the following minimum security:

- Hash passwords.
- Use JWT authentication.
- Use role-based access control.
- Use separate device authentication.
- Keep API keys in environment variables or secure credential storage.
- Validate all incoming requests.
- Restrict parent access to linked children.
- Prevent SQL injection using SQLAlchemy.
- Do not expose credentials or secrets in source code.
- Use HTTPS when deployed.
- Do not store biometric embeddings in the attendance table.

The Raspberry Pi device must not use a manager or parent login token.

---

## 10. DOCUMENTATION AND CODE EXPLANATION

I want to understand what the AI agent builds.

For every phase:

1. Explain the purpose.
2. Explain the architecture.
3. Explain why each technology is used.
4. Show the file path.
5. Write commented code.
6. Explain the important functions and classes.
7. Explain the API request and response.
8. Explain database operations.
9. Explain error handling.
10. Give commands to run and test.
11. Document what has been completed.

Maintain these documents:

### README.md
Installation, dependencies, configuration, and startup instructions.

### ARCHITECTURE.md
Explain the communication between Raspberry Pi, backend, database, and website.

### DATABASE.md
Explain each table, field, primary key, foreign key, and relationship.

### API_ENDPOINTS.md
Document all endpoints, authentication, request bodies, responses, and status codes.

### ATTENDANCE_FLOW.md
Explain the complete attendance process and duplicate prevention.

### CODE_EXPLANATION.md
Explain the code module by module in understandable language.

### CHANGELOG.md
Record every important implementation change.

Update documentation after each completed phase.

---

## 11. DEVELOPMENT PLAN

Build incrementally.

### Phase 1 — Database

- Configure PostgreSQL.
- Create the five tables.
- Create relationships.
- Configure SQLAlchemy.
- Create Alembic migrations.
- Insert sample students and users.
- Test the database.

### Phase 2 — Backend

- Create FastAPI application.
- Implement login.
- Implement JWT authentication.
- Implement role-based permissions.
- Implement student endpoints.
- Implement attendance submission.
- Implement parent endpoints.
- Test every endpoint with Swagger.

### Phase 3 — Manager Website

- Create login.
- Create dashboard.
- Display attendance statistics.
- Display today's attendance.
- Create student list.
- Create student registration.
- Create attendance history.
- Implement automatic dashboard refresh.

### Phase 4 — Parents Website

- Create parent dashboard.
- Display linked children.
- Display today's attendance.
- Display attendance history.
- Enforce parent-child permissions.

### Phase 5 — Raspberry Pi Integration

- Configure device authentication.
- Connect the existing Raspberry Pi attendance client.
- Send attendance events.
- Test duplicate prevention.
- Test network failure handling.
- Verify that new attendance appears on the website.

### Phase 6 — Testing and Documentation

- Test login for both roles.
- Test student registration.
- Test attendance submission.
- Test repeated detections.
- Test parent permissions.
- Test automatic dashboard refresh.
- Complete all documentation.

---

## 12. FIRST TASK — DO NOT START EVERYTHING AT ONCE

Begin by presenting:

1. A simple architecture diagram.
2. A simple database ER diagram.
3. The five database tables and their relationships.
4. The complete endpoint list.
5. The project folder structure.
6. The attendance data flow.

Then implement Phase 1 (Database).

Wait for review and testing before moving to Phase 2.

Do not generate the entire application in one response.

The final result must be a working prototype where a Raspberry Pi can send an attendance event and the School Manager and authorized Parent can see that attendance on their dashboards.