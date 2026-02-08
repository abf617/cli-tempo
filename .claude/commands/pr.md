---
description: Open a pull request via GitHub CLI
allowed-tools: Bash(git *), Bash(gh *)
---

1. Run `git status` to check for uncommitted changes — warn the user if any exist
2. Run `git log main..HEAD --oneline` to gather the commits on this branch
3. Determine the PR title from the branch name or commits:
   - Convert `feature/add-foo-bar` → "Add foo bar"
   - Use Conventional Commits style if appropriate
4. Generate a PR body with:
   - `## Summary` — brief description of what changed and why
   - `## Changes` — bulleted list derived from the commit log
   - `## Test plan` — checklist of how to verify the changes
5. Show the proposed title and body, ask for confirmation
6. Push the branch with `git push -u origin HEAD`
7. Create the PR with `gh pr create --title "..." --body "..."`
8. Return the PR URL to the user
