# EMS Roadmap and Acceptance Gates

This roadmap tracks intended work separately from verified outcomes. A source change, upload or passing build does not by itself prove production deployment or owner acceptance. The current verified source state and next action are in [`HANDOFF.md`](../../HANDOFF.md).

## Repository revamp

| Phase | Scope | Exit criteria | Status |
|---|---|---|---|
| 1 — Documentation foundation | Clear README/docs navigation, concise HANDOFF, project map and phone-friendly update process. | Current links resolve; previous HANDOFF is preserved; release and CI evidence are correctly recorded. | **Published in EMS-0015; reconciled in EMS-0021.** |
| 2 — Source inventory and naming | Trace backend routes, browser bootstrap, consoles, shared services, tests, package scripts, workflows, styles and docs. | Production, operations and test roots are distinguished; runtime references are manually reviewed; keep/rename/remove decisions have evidence. | **Expanded static audit published in EMS-0020.** Manual incident-router contract review and API regression test added in EMS-0022; hosted test execution and a fresh exact-reference audit remain gates before migration. |
| 3 — Target architecture and module boundaries | Publish destination tree, define module ownership, then migrate one cohesive domain at a time. | Destination paths and responsibilities documented; each migration updates imports, tests, maps and docs atomically. | **Architecture contract published in EMS-0021.** First backend route move is conditional on EMS-0022 hosted regression gates. |
| 4 — Repository guardrails | Automated Markdown-link, import/reference, project-map and entrypoint-coverage checks where reliable. | CI catches broken references without false positives from historical reports or unmodeled entrypoints. | Partially delivered in EMS-0016–EMS-0020. Continue tightening only where tests demonstrate safe coverage. |
| 5 — Full acceptance | Browser/phone QA, tenant/security regression, performance and deployment evidence. | Explicit owner acceptance and readiness review; no real-data claim without required approvals. | Planned. |

## Product and operational priorities

| Area | Current evidence | Next action |
|---|---|---|
| Shared application version | EMS-0021 is the verified source baseline; backend build marker remains 20. EMS CI #82 passed on the exact EMS-0021 apply commit `e808661c70ef645a66002dfd21a6eef46639c724`. EMS-0022 is the current package candidate. | Verify the EMS-0022 receipt and exact post-publication CI before source migration. Verify Vercel and live `/api/version` independently. |
| Release Manager | Existing UI, API, GitHub App integration and protected deployment workflow remain in place. | Keep the existing deployment gate; verify it targets the newest applied receipt and inspect live backend version. |
| Reports (R7) | Owner acceptance remains open. | Confirm metric definitions, event-based timelines, role/tenant boundaries and privacy on desktop and phone. |
| Audit Trail (R8) | Owner acceptance remains open. | Confirm role gates, hash-chain verification, immutable storage and privacy/browser behavior. |
| Realtime (R9) | Architecture decision exists; runtime remains gated. | Only after R7/R8 acceptance: prove authenticated event distribution and preserve REST authority and polling fallback. |
| Light/Dark appearance (R17) | Source corrections reported; visual acceptance remains open. | Test Team, OPS, Schedule, map, date/time, selection and dialog states in both themes on desktop and phone. |
| Staffing and driver eligibility (R18) | Source changes reported; operational acceptance remains open. | Verify assigned unit, current role, vehicle display and employee driver-eligibility control end to end. |
| Independent company deployments (R19) | Deferred/not started. | Requires separate isolated application/database architecture; do not simulate it with per-company version labels. |
| Real patient/staff data readiness | Not approved. | Requires documented security, privacy, clinical, hosting and operational review plus explicit owner approval. Use invented data only. |

## Findings that must remain visible

- `backend/backend_routes_example.js` is the active incident/call/assignment/mutual-aid router. It is not an example or disposable file. EMS-0020's historical scan recorded 23 configured references; EMS-0022 documents the reference categories and route/API behavior gate in [`INCIDENT_ROUTER_MIGRATION_REVIEW.md`](../architecture/INCIDENT_ROUTER_MIGRATION_REVIEW.md).
- EMS-0022 adds API tests for detail reads, role-denied grants/revokes, cross-tenant access, shared-incident redaction, view audits and revocation. Local syntax validation passed; actual PostgreSQL/PostGIS execution remains pending hosted candidate preflight.
- `web/src/EMSChromeEnhancements.jsx`, `DispatchReliability.jsx`, `dispatch_reliability.js` and `appearance_light_fixes.css` are wired from the browser entrypoint. Do not treat them as orphans.
- `backend/api-client.js` is reached by backend tests. `backend/migrate.js` is a package-script operations entrypoint and also a backend-test dependency. Neither is a deletion candidate based on the old production-only graph.
- `backend/scripts/dev_token.js` is a development-only JWT utility outside configured audit groups. Retain pending manual review; never run it in production or commit private keys.
- EMS-0019 is a historical production-root-only snapshot. EMS-0020 expanded the graph to production, operations, tests and CSS/SCSS imports; computed/runtime use still requires manual review.
- The backend README build marker was corrected from 14 to 20 in EMS-0021. Root `version.json` remains the application-version authority.
- Historical EMS-0019/EMS-0020 audit reports must remain immutable snapshots when the incident router eventually moves.

## Migration order

1. **EMS-0022 gate:** run the full backend suite against disposable PostgreSQL 16 + PostGIS, including the new `incident-router-api-regression.test.js`; run web tests/build and the generated repository audit. After publication, verify the exact EMS CI run on the apply commit. Do not mark the API regression gate complete until both hosted gates pass.
2. **EMS-0023 conditional move:** if EMS-0022 passes, move only the incident router to `backend/routes/incidents.routes.js`; update its five sibling imports, server import preserving the exact registration order, all active references, scanner config and project maps atomically. Declare deletion of the old path with the exact base file SHA-256 and matching archive member. Preserve historical audit reports.
3. **Remaining backend domains:** review each module's full imports, runtime registration, tests and responsibility before moving it. Keep SQL/migrations and business logic unchanged during path-only moves.
4. **Frontend domains:** move one console/feature slice at a time after mapping shared components, CSS, session behavior, responsive behavior and browser tests.
5. **Final acceptance:** run whole-repository link/reference/map checks, backend/PostGIS tests, web tests/build, phone/desktop browser acceptance, tenant/security regression, deployment verification and live `/api/version` confirmation.

## Priority rule

Work first on patient/operational safety, security and tenant isolation, data integrity, availability, core dispatch/operations reliability, everyday usability, reporting and then advanced integrations. Do not add feature complexity to compensate for unreliable existing workflows.
