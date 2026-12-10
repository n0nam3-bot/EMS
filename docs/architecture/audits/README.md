# Repository audit reports

> **Current applied source state (verified 2026-12-10):** EMS-0032 is applied at `5d63e497c1eb57731e0c5d4b1622bf390484790d` (sequence 32, backend build 20; source base `1d3d4948cb667471fa0240bb6b199a8b07e63415`). Its receipt records successful backend/PostgreSQL 16 + PostGIS, web-test and production-build candidate preflight. EMS-0032 changed documentation and release metadata only; EMS-0031 remains the latest generated application-source audit (173 files, 101 source modules, 104 dependency files, 196 resolved dependencies, no unresolved imports or broken local links). Post-publication CI for EMS-0032 and Vercel/live `/api/version` are not independently verified. The shared application version is root `version.json` on `main` for all companies; the legacy Release Manager version selector is abandoned/dormant.



This directory contains generated, release-specific static reference-audit reports. Each report is an immutable snapshot of the exact candidate tree named in its heading.

- [`EMS-0019-reference-audit.md`](EMS-0019-reference-audit.md) is the historical production-root-only report from EMS-0019.
- [`EMS-0020-reference-audit.md`](EMS-0020-reference-audit.md) is the historical expanded audit from EMS-0020. It separates production-runtime, operations and test entrypoints and includes CSS/SCSS import dependencies.
- [`EMS-0023-reference-audit.md`](EMS-0023-reference-audit.md) is the immutable post-incident-router migration report.
- [`EMS-0024-reference-audit.md`](EMS-0024-reference-audit.md) is the immutable post-Fleet-migration report.
- [`EMS-0025-reference-audit.md`](EMS-0025-reference-audit.md) is the immutable pre-Schedule-migration snapshot; it records the Schedule implementation at `backend/backend_routes_schedule.js` and the new `backend/tests/schedule-api.test.js`.
- [`EMS-0026-reference-audit.md`](EMS-0026-reference-audit.md) is the published post-Schedule-migration snapshot; it records the canonical Schedule path and its legacy compatibility alias.
- [`EMS-0027-reference-audit.md`](EMS-0027-reference-audit.md) is the published post-Units static audit. It records 160 files, 94 source modules, 97 dependency files, 187 resolved static relative dependencies, 0 unresolved imports and 0 unresolved local Markdown links. It is a static snapshot, not deletion authority.
- [`EMS-0029-reference-audit.md`](EMS-0029-reference-audit.md) is the published post-Compliance migration audit from the exact EMS-0029 candidate tree.
- [`EMS-0030-reference-audit.md`](EMS-0030-reference-audit.md) is the published post-Facilities report generated from the EMS-0030 candidate tree.
- [`EMS-0031-reference-audit.md`](EMS-0031-reference-audit.md) is the published post-Inspections report from the exact EMS-0031 candidate tree. It records 173 files, 101 source modules, 104 dependency files, 196 resolved dependencies, 0 unresolved imports and 0 broken local Markdown links.

These reports are evidence for human review. They are not proof that a module is unused and do not authorize deletion. Never rewrite an older release report to make it resemble the current tree.
