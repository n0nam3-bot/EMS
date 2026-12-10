# EMS Roadmap and Acceptance Gates

> **Current applied source state (verified 2026-12-10):** EMS-0034 is applied at `8b0be38eab8c0187b3d9a3d101936949ef9ecce9` (sequence 34, backend build 20; source base `45b5041e86ffacd7e3a6ff66764f428bbef6cb9a`). Its receipt records successful backend/PostgreSQL 16 + PostGIS, web-test and production-build candidate preflight. EMS-0034 changed documentation/release metadata only; EMS-0031 remains the latest generated application-source audit. EMS-0035 is the next candidate and adds only a bounded, candidate-only NextReport evaluation; its hosted result is not yet available. Vercel/live `/api/version` remains independently unverified.



This roadmap separates source publication, automated checks, production deployment and owner acceptance. The current verified source state and next action live in [`HANDOFF.md`](../../HANDOFF.md).

## Repository revamp

| Phase | Scope | Exit criteria | Status |
|---|---|---|---|
| 1 — Documentation foundation | Clear navigation, concise HANDOFF, project maps and phone-friendly releases. | Links resolve; previous HANDOFF is preserved; release/CI evidence is correctly labelled. | Published in EMS-0015 and reconciled in EMS-0021. Continue correcting release-specific drift as part of each increment. |
| 2 — Source inventory and naming | Trace routes, browser bootstrap, consoles, shared services, tests, scripts, workflows, styles and docs. | Production, operations and test roots are distinguished; runtime references are manually reviewed. | Expanded in EMS-0020 and refreshed by the published EMS-0031 application-source audit (173 files, 101 source modules, 196 resolved dependencies, zero unresolved imports/local links). EMS-0030 and EMS-0031 update the Facilities and Inspections route inventories and maps; EMS-0032 and EMS-0033 are documentation/registry-only. Computed/runtime references still require human review. |
| 3 — Target architecture and module boundaries | Migrate one cohesive domain at a time behind stable composition roots. | Each move updates imports, aliases, tests, maps and docs atomically. | Incidents EMS-0023, Fleet EMS-0024, Schedule EMS-0026, Units EMS-0027, Compliance EMS-0029, Facilities EMS-0030 and Inspections EMS-0031 are published. All route moves retain their former flat paths as compatibility re-exports; static reachability is not authority to delete them. |
| 4 — Repository guardrails | Automated import/reference, project-map, entrypoint and Markdown checks. | CI catches broken references without historical-report false positives. | Partially delivered in EMS-0016–EMS-0027; continue using the candidate audit and route-location tests. Static reachability is not deletion approval. |
| 5 — Full acceptance | Browser/phone QA, tenant/security regression, performance and deployment evidence. | Explicit owner acceptance and readiness review. | Planned; real patient/staff data remains prohibited pending separate approval. |

## Product and operational priorities

| Area | Current evidence | Next action |
|---|---|---|
| Shared application version | EMS-0034 is applied at `8b0be38eab8c0187b3d9a3d101936949ef9ecce9` (sequence 34, backend build 20). Its receipt records source base `45b5041e86ffacd7e3a6ff66764f428bbef6cb9a`, archive SHA-256 `d38d73e3b3647ce4b02752fec7d77cf8ff6fb24168c669904ab2bd932b130de2`, and passed backend/PostgreSQL 16 + PostGIS, web-test and production-build candidate preflight. EMS-0034 changed documentation/release metadata only; EMS-0031 remains the latest application-source audit. Every company uses the one version from root `version.json` on `main`; there are no per-company release pins. | Verify the existing Vercel Production deployment source commit and live `/api/version` observationally; do not use a version selector. Post-publication CI and Vercel Git integration settings remain external/unverified. |
| Legacy Release Manager / deploy-release selector | UI/API, GitHub App integration and historical-version workflow remain in the repository but are abandoned/dormant by owner decision. | Do not run or use them to select/deploy historical or company-specific versions. Keep dormant until a separate dependency/configuration review and isolated retirement decision. |
| Reports / EMS Report Studio (R7) | Existing Reports console/backend are limited to response statistics and a call timeline. EMS-0034 records NextReport as a candidate only; EMS-0035 adds the isolated hosted POC runner but no engine dependency or production feature. | Review the EMS-0035 hosted POC report. If any critical gate fails, stop and evaluate another OSS engine or build an EMS-owned engine in a separate repo. If automated gates pass, complete manual acceptance before deciding whether to adopt. Only then plan the secure data gateway, visual designer, renderers, audit and billing templates as separate validated phases. |
| Audit Trail (R8) | Owner acceptance remains open. | Confirm role gates, hash-chain verification, immutable storage and privacy/browser behavior. |
| Realtime (R9) | Architecture decision exists; runtime remains gated. | Only after R7/R8 acceptance, prove authenticated event distribution while preserving REST authority and polling/reconciliation fallback. |
| Light/Dark appearance (R17) | Source corrections reported; visual acceptance remains open. | Test Team, OPS, Schedule, map, date/time, selection and dialog states in both themes on desktop and phone. |
| Staffing and driver eligibility (R18) | Source changes reported; operational acceptance remains open. | Verify assigned unit, current role, vehicle display and employee driver-eligibility control end to end. |
| Independent company deployments (R19) | Deferred/not started. | Requires separately isolated application/database architecture; do not simulate it with per-company version labels. |
| Real patient/staff data readiness | Not approved. | Requires documented security, privacy, clinical, hosting and operational review plus explicit owner approval. Use invented/demo data only. |

## Single-version deployment decision

All companies on the shared EMS deployment use the single application version declared by root `version.json` on `main`. No tenant/company-specific version selection or separately runnable historical release is supported. The old Platform Release Manager UI/API and `.github/workflows/deploy-release.yml` historical-version selector are abandoned/dormant; no routine process or owner instruction may invoke them. EMS-0033 documents this policy without changing the old workflow or application code. The existing Vercel project's Git integration/production branch is external configuration and must be verified by comparing its latest Production deployment source commit with `main` and checking live `/api/version`; do not use historical version selection as a substitute.

## Route migration history and boundaries

1. **EMS-0023 Incidents:** published canonical `backend/routes/incidents.routes.js`; the former flat path remains a compatibility re-export.
2. **EMS-0024 Fleet:** published canonical `backend/routes/fleet.routes.js`; existing Fleet behavior and alias remain covered.
3. **EMS-0025 Schedule regression gate:** corrected fixture identity and added API coverage before the route move.
4. **EMS-0026 Schedule:** published canonical `backend/routes/schedule.routes.js`; the former path remains a compatibility re-export.
5. **EMS-0027 Units:** published canonical `backend/routes/units.routes.js`; the old path remains a compatibility re-export and the route stays after location/before Compliance.
6. **EMS-0028 Compliance PCR Review optimization:** applied a `LEFT JOIN LATERAL` completeness aggregate and regression test, preserving read-only role/tenant/audit behavior. Hosted candidate preflight passed.
7. **EMS-0029 Compliance path migration:** published `backend/routes/compliance.routes.js`, retained the old one-line re-export, preserved server import order, and updated map/test/audit coverage. The corrected hosted candidate passed; the exact-commit manual CI run passed 126 backend tests, 120 web tests across 7 files and production build. Automatic trigger and Vercel/live version remain separate unverified gates.
8. **EMS-0030 Facilities path migration:** published per owner report; moves Facilities to `backend/routes/facilities.routes.js`, retains the old compatibility alias, preserves the registration after Inspections/before Schedule, and changes no endpoint, SQL, schema, role or tenant behavior.
9. **EMS-0031 Inspections path migration (published):** moved the existing Inspections module to `backend/routes/inspections.routes.js`, retains the old path as a one-line compatibility alias, preserves the registration after QA/before Facilities, and updates module-location tests, the repository audit, maps and docs. No endpoint/SQL/role/tenant/schema changes.
10. **Compatibility alias retirement:** only after manual dynamic/runtime-reference review and regression tests establish no supported consumer remains; use the updater's exact checksum-verified deletion declaration.
11. **Remaining backend domains and frontend domains:** inspect each full module and its callers first; migrate one cohesive domain per release. Do not combine domain route moves, frontend reorganization, theme consolidation, database schema or permission changes.

## Findings that must remain visible

- Keep `backend/server.js` as the backend composition root and preserve route order. Compliance remains after Units and before PCR; Facilities remains after Inspections and before Schedule.
- `backend/api-client.js` is reached by backend tests; `backend/migrate.js` is an operations entrypoint and a backend-test dependency. Neither is a deletion candidate based only on production reachability.
- `backend/scripts/dev_token.js` is a local-only development/testing JWT utility. Retain pending a separate review; never run it in production or commit private keys.
- `DispatchReliability.jsx`, `dispatch_reliability.js` and `appearance_light_fixes.css` are active browser entrypoint assets; do not treat them as orphans.
- All legacy route aliases remain until separate runtime-reference review and checksum-verified removal.
- Routine structural releases declare `requires_database:false`. No production DDL or permission changes are authorized by this roadmap.


## EMS Report Studio (R7) — candidate evaluation and staged delivery

The owner has identified reporting as a major EMS capability for operational reviews, audits, QA/QI and future billing. The target is a fully customizable visual report-design environment, not only fixed dashboards. See [`../architecture/REPORTING_ENGINE_EVALUATION.md`](../architecture/REPORTING_ENGINE_EVALUATION.md).

1. **R7.0 — Candidate decision (EMS-0034, applied):** record NextReport source/license/feature maturity, EMS compatibility risks and mandatory fallback. Documentation only; no dependency or production source change.
2. **R7.1 — Hosted isolated NextReport POC (EMS-0035):** candidate-only `backend/package.json` post-suite npm script fetches the exact pinned source, runs upstream quality commands, inspects package tarballs, attempts React 18/Vite embedding with a disposable React-Konva 18 override, and tests invented multipage HTML/PDF output. The result is diagnostic; `NO_GO` and `INCONCLUSIVE` are recorded outcomes, not production approval.
3. **R7.2 — Manual engine decision:** review all hosted outputs, then test interactions, accessibility, drag/drop, keyboard, phone/tablet usability, print fidelity, dependency licenses and operational resource use. Adopt only if all critical gates pass.
4. **R7.3 — Mandatory fallback:** if a critical NextReport gate fails, stop and evaluate another open-source engine or establish a standalone EMS-owned engine repository with its own versioning, tests, CI and license review; integrate later through a stable API/package. Do not develop a production reporting module around an unaccepted candidate.
5. **R7.4 — EMS reporting data gateway:** approved datasets and data dictionary, server-side tenant/role/column enforcement, safe read-only query builder, parameters, timeouts, row limits and audit trail. No browser database connections or unrestricted SQL.
6. **R7.5 — Visual designer and renderers:** page/band layout, tables, groups, subreports, calculations, charts, reusable components, pagination, validation and verified PDF/Excel/CSV/DOCX output.
7. **R7.6 — EMS report libraries:** operations, dispatch, inspections, fleet, compliance, audit and QA/QI; billing only after actual billing entities, workflows and data definitions have been inspected.
8. **R7.7 — Lifecycle and advanced features:** template versioning, report run history, reproducibility controls, scheduled jobs, delivery controls, external sources and performance/retention policies.

Each stage has its own test and owner acceptance gate. Never infer billability from an incident alone, and never use real patient/staff/agency data in the POC.
