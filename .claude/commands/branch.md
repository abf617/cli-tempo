---
description: Create a feature branch from main
allowed-tools: Bash(git *)
argument-hint: <branch description>
---

1. Switch to main and pull latest
2. Create a new feature branch from the description: $ARGUMENTS
   - Convert to kebab-case prefixed with `feature/`
   - Example: "add recurring tasks" → `feature/add-recurring-tasks`
3. Switch to the new branch
