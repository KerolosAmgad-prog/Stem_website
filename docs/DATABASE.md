# Database design

The database is PostgreSQL. UUID primary keys make record IDs suitable for API use. Timestamps are timezone-aware. `attendance_date` is a separate date so a student can have one attendance row per school day.

```mermaid
erDiagram
  USERS ||--o{ PARENT_STUDENTS : parent
  STUDENTS ||--o{ PARENT_STUDENTS : child
  STUDENTS ||--o{ ATTENDANCE : has
  DEVICES ||--o{ ATTENDANCE : records
  USERS {
    uuid id PK
    string full_name
    string email UK
    string password_hash
    string role
  }
  STUDENTS {
    uuid id PK
    string student_number UK
    string first_name
    string last_name
    string class_name
    string profile_image
  }
  PARENT_STUDENTS {
    uuid id PK
    uuid parent_id FK
    uuid student_id FK
  }
  DEVICES {
    uuid id PK
    string device_name
    string api_key_hash UK
    boolean is_active
    datetime last_seen_at
  }
  ATTENDANCE {
    uuid id PK
    string event_id UK
    uuid student_id FK
    uuid device_id FK
    date attendance_date
    datetime check_in_at
    float recognition_confidence
    float liveness_score
  }
```

## Tables and relationships

| Table | Purpose and important constraints |
|---|---|
| `users` | Manager and parent accounts. Email is unique; role is restricted to `MANAGER` or `PARENT`; only a password hash is stored. |
| `students` | Student identity and optional profile image URL/path. Student number is unique. |
| `parent_students` | Many-to-many parent/student link. Duplicate links are blocked; deleting a parent or student cascades to its links. |
| `devices` | Raspberry Pi identity and hashed device key. Active state and last-seen time support device control. |
| `attendance` | One student's check-in for one date, with device and optional recognition/liveness scores. Event ID and `(student_id, attendance_date)` are each unique. Scores are constrained to 0–1. |

`attendance.student_id` and `device_id` use `RESTRICT` on delete to preserve the attendance record. No biometric embeddings are stored. Phase 2 must define the school timezone explicitly when deriving `attendance_date` from `detected_at`.

## Migration and seed

`backend/migrations/versions/0001_initial_schema.py` creates all five tables, foreign keys, indexes, unique/check constraints. Alembic obtains the DB URL from `backend/.env`. `backend/seed.py` upserts example records by email, student number, and API-key hash; repeat execution does not duplicate them.
