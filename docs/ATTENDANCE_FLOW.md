# Attendance data flow

1. The Raspberry Pi camera and recognition client identify a known student.
2. The Pi sends an event only after its liveness check passes. It supplies a unique event ID, student UUID, UTC detection timestamp, and optional scores.
3. In Phase 2, FastAPI authenticates the active device key, checks student and input validity, and converts the timestamp to the school's local date.
4. PostgreSQL enforces both unique event ID and unique `(student_id, attendance_date)`. The insert will use PostgreSQL `INSERT ... ON CONFLICT` (or equivalent SQLAlchemy PostgreSQL insert) so concurrent/retried calls return the existing row without replacing `check_in_at`.
5. Manager views poll today's attendance endpoint every 3–5 seconds. Parent views poll only endpoints scoped to the signed-in parent's linked children.

The database constraints needed for this behavior are present in Phase 1. The HTTP handlers, conflict-safe insert, polling UI, and liveness enforcement in the Pi client remain future work. An unknown face or failed liveness result must never produce a request or attendance row.
