# Database migrations

Alembic reads `DATABASE_URL` from `backend/.env`. Apply the initial schema with
`alembic upgrade head` from the `backend` directory. The migration creates the
five core tables, foreign keys, indexes, score checks, and duplicate-prevention
constraints. Use `alembic downgrade -1` only when intentionally rolling back a
local development database.
