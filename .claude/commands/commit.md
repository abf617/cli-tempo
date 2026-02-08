---
description: Generate a conventional commit message and commit staged changes
allowed-tools: Bash(git *)
---

1. Run `git status` and `git diff --cached` to see staged changes
2. If nothing is staged, run `git diff` to check for unstaged changes and tell the user to stage files first
3. Analyze the staged diff and generate a Conventional Commits message:
   - Format: `type(scope): description`
   - Types: feat, fix, refactor, test, chore, docs, style, perf, ci, build
   - Scope is optional — use when changes are clearly scoped to one module
   - Description should be lowercase, imperative, and under 72 characters
4. Show the proposed commit message and ask for confirmation
5. Commit with the approved message
