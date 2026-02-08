# Tempo — CLI Task & Time Tracker

## Tech

- Node.js + TypeScript, compiled to `dist/`
- SQLite via `better-sqlite3`
- Tests: Vitest

## Conventions

- Use strict TypeScript — no `any`
- All database access goes through `src/db/`
- Every public function gets a JSDoc comment
- Commit messages follow Conventional Commits

## Key commands

- `npm run build` — compile TS
- `npm test` — run Vitest
- `npm run lint` — ESLint
