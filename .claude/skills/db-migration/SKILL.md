---

name: db-migration
description: Creates and applies SQLite schema migrations for Tempo. Use when adding or modifying database tables, columns, or indexes.

---

When creating database migrations:

1.  Create a numbered migration file in `src/db/migrations/` (e.g., `002_add_tags.sql`)
2.  Write both UP and DOWN SQL separated by `-- DOWN`
3.  Update the schema version in `src/db/schema.ts`
4.  Run the migration and verify with a test
