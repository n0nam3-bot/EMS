# EMS-0007 — R7 timeline test and upload README creation

- Release ID: EMS-0007
- Sequence: 7 (previous sequence 6)
- HANDOFF: revision 7 (base revision 6)
- Protocol: 3
- Requires database: false
- Source provenance snapshot: `e54845cafb10c647287bf8a398b4d142256401da`

## Changes

1. Corrects the R7 Reports render test ordering. `Medic 8` is part of the per-call timeline response, so the test now opens **View timeline**, waits for **Call timeline**, and only then asserts the unit designation. The Reports console component is unchanged.
2. Uses the publication-receipt gate already installed in `.github/workflows/ci.yml`. After `Update and set up` completes successfully, CI checks for a new `uploads/processed/EMS-####.json` receipt after the updater event SHA before starting the backend and web jobs. Deletion-only/no-op inbox cleanups do not start a redundant EMS CI run.
3. Creates the initial `uploads/README.md` runbook (the previous attempt incorrectly declared this absent path as an update) and updates root `HANDOFF.md` with the Protocol-v3 workflow, legacy intake retirement steps, failure evidence and GitHub web-UI release instructions.
4. `.ems-project.json` is a `merge_current` signal. The v3 updater preserves dynamic registry state and advances sequence 6 → 7, HANDOFF 6 → 7 and `update_protocol_version` to 3.

## Safety boundary

No backend/runtime code, SQL/DDL, database migration, permission matrix, account reset, company bootstrap or health marker changes. `requires_database: false`. `setup_company` and `setup_platform_admin` remain OFF.

## Verification

- Reports test assertion moved after the actual timeline-open interaction.
- Manifest, project signal, embedded HANDOFF base, payload SHA-256 and source-target base SHA-256 are validated locally.
- ZIP CRC and exact membership are validated locally.
- Receipt-gated CI YAML parses and its shell block passes `bash -n`.
- Full backend/PostgreSQL 16 + PostGIS tests, full Vitest suite, production Vite build, hosted GitHub Actions and browser acceptance are not executed in this local packaging environment. Protocol-v3 candidate preflight must execute these on the exact package before publication.
