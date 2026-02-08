---

description: Run tests, read failures, and fix the source code
allowed-tools: Read, Write, Edit, Bash, Glob, Grep
argument-hint: <optional: specific test file or pattern>

---

Run the test suite and fix any failing tests by correcting the **source code**, not the tests.

Steps:

1.  Run the test suite (use $ARGUMENTS as a filter if provided, otherwise run all tests)
2.  Parse the output to identify each failing test and its error message
3.  For each failure, trace the error back to the relevant source code
4.  Fix the source code so the test passes as written
5.  Re-run the failing tests to confirm the fix
6.  Repeat until all tests pass

Rules:

- **Never modify test files** — always fix the implementation
- Keep fixes minimal and focused on the root cause
- If a fix could affect other areas, re-run the full suite before finishing
