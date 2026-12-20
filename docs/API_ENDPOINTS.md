# API endpoint plan

The API base path is `/api/v1`. Phase 2 implements these routes; interactive schemas are available at `/docs` while the server is running.

| Method and path | Access | Purpose |
|---|---|---|
| `POST /auth/login` | Public | Verify email/password; return bearer JWT and user identity/role. |
| `GET /auth/me` | Any signed-in user | Return the current authenticated account. |
| `GET /students` | Manager | List students; support search/pagination as needed by the UI. |
| `GET /students/{student_id}` | Manager | Return one student's details. Parents use the dedicated child endpoints. |
| `POST /students` | Manager | Create a student; optional display image only. |
| `PUT /students/{student_id}` | Manager | Update student details. |
| `POST /students/{student_id}/profile-image` | Manager | Upload a JPEG, PNG, or WebP display image up to 5 MB; returns the student with its `/uploads/...` path. |
| `POST /device/attendance` | Active device API key | Submit event ID, student UUID, detection timestamp, and optional scores. Return first or existing check-in without changing original time. |
| `GET /attendance/today` | Manager | List students present today with check-in details. |
| `GET /attendance` | Manager | Attendance history with date/student filters and pagination. |
| `GET /attendance/summary` | Manager | Total, present, absent, and attendance percentage for selected/current day. |
| `GET /parent/children` | Parent | List only the authenticated parent's linked children. |
| `GET /parent/children/{student_id}/attendance` | Parent | Attendance history after verifying the parent-child link. |
| `GET /parent/children/{student_id}/attendance/today` | Parent | Today's status and check-in time after verifying the link. |

Human endpoints use `Authorization: Bearer <access_token>`. The device endpoint uses `X-Device-API-Key`; the key is hashed with SHA-256 for lookup and never uses a human token. The device JSON request is:

```json
{
  "event_id": "pi-01-unique-event-123",
  "student_id": "STUDENT_UUID",
  "detected_at": "2026-12-16T07:30:00Z",
  "recognition_confidence": 0.85,
  "liveness_score": 0.96
}
```

The scores are optional values from 0 to 1. A first check-in returns `success: true`, `already_recorded: false`, a message, and the stored attendance/student name/check-in time. Repeated detection for that student's school-local date, or a retry with the same event ID, returns the original check-in with `already_recorded: true`. The original time is never overwritten. A reused event ID for another student returns `409`.

Common error statuses: `401` missing/invalid JWT or device key; `403` wrong role or inactive device; `404` missing student/child; `409` duplicate student number or event ID reused for another student; `422` invalid request fields/timestamp/ranges. The `/docs` OpenAPI UI lists each route and its request/response schema.

The profile-image route uses multipart form data with field name `image`. It validates MIME type, file signature, and the 5 MB limit. Uploaded files are served from `/uploads/` and only display images are stored; face embeddings are not accepted.

Expected device outcomes are HTTP success with `already_recorded: false` for a new check-in and `already_recorded: true` for a repeated day or retried event. Invalid credentials, inactive devices, unknown students, invalid timestamps, and out-of-range scores must be rejected. Exact status and error schemas will be documented when the API is implemented.
