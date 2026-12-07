# EMS-0006 — R7/R8 CI and Audit Trail privacy correction

**Status:** prepared for the installed Protocol-v2.2 upload inbox; not yet published or CI-verified.

## Changes

- `web/src/__tests__/render.test.jsx`: replace a singular `findByText("Critical")` assertion with a wait-for assertion that expects both intentionally visible priority labels (table cell and badge). This addresses EMS CI #35's multiple-elements test error without changing the Reports UI.
- `web/src/consoles/audit_console.jsx`: stop displaying arbitrary free-text `detail.reason` values in Audit Trail summaries.
- `web/src/__tests__/audit_console.test.jsx`: add a synthetic regression check proving an arbitrary reason is omitted and the summary falls back to `Recorded metadata`.
- `HANDOFF.md`, `.ems-project.json`, and `releases/EMS-0006/`: update release/HANDOFF state and preserve the current project registry through `merge_current`.

## Safety and scope

No backend runtime code, database DDL/migration, permission matrix, account-reset behaviour or health marker changes. `requires_database: false`. Use synthetic/demo fixtures only. R7/R8 remain open until hosted backend/PostGIS tests, web/Vitest tests, production build and owner acceptance checks pass.
