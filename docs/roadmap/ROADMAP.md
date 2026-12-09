# EMS Roadmap and Acceptance Gates

This roadmap tracks intended work separately from verified outcomes. A source change, upload or passing build does not by itself prove production deployment or owner acceptance. The current verified source state and next action are in [`HANDOFF.md`](../../HANDOFF.md).

## Repository revamp

| Phase | Scope | Exit criteria | Status |
|---|---|---|---|
| 1 — Documentation foundation | Clear README/docs navigation, concise HANDOFF, project map and phone-friendly update process. | Current links resolve; previous HANDOFF is preserved; release and CI evidence are correctly recorded. | **Published in EMS-0015; reconciled in EMS-0021.** |
| 2 — Source inventory and naming | Trace backend routes, browser bootstrap, consoles, shared services, tests, package scripts, workflows, styles and docs. | Production, operations and test roots are distinguished; runtime references are manually reviewed; keep/rename/remove decisions have evidence. | **Expanded in EMS-0020; refreshed by the EMS-0023 post-migration audit.** Computed/runtime references still require human review. |
| 3 — Target architecture and module boundaries | Publish destination tree, define module ownership, then migrate one cohesive domain at a time. | Destination paths and responsibilities documented; each migration updates imports, tests, maps and docs atomically. | **Architecture contract published in EMS-0021. First backend route module moved in EMS-0023 candidate; hosted gates pending.** |
| 4 — Repository guardrails | Automated Markdown-link, import/reference, project-map and entrypoint-coverage checks where reliable. | CI catches broken references without false positives from historical reports or unmodeled entrypoints. | Partially delivered in EMS-0016–EMS-0023. Continue tightening only where tests demonstrate safe coverage. |
| 5 — Full acceptance | Browser/phone QA, tenant/security regression, performance and deployment evidence. | Explicit owner acceptance and readiness review; no real-data claim without required approvals. | Planned. |

## Product and operational priorities

| Area | Current evidence | Next action |
|---|---|---|
| Shared application version | EMS-0022 is the verified base; backend build marker remains 20. EMS CI #83 passed on exact apply commit `59ecceb6ed83de1b3769a7d00455d987a16695b5`. EMS-0023 is the current candidate package. | Run the full EMS-0023 candidate preflight and exact post-publication CI. Verify Vercel and live `/api/version` independently. |
| Release Manager | Existing UI, API, GitHub App integration and protected deployment workflow remain in place. | Keep the existing deployment gate; verify it targets the newest applied receipt and inspect live backend version. |
| Reports (R7) | Owner acceptance remains open. | Confirm metric definitions, event-based timelines, role/tenant boundaries and privacy on desktop and phone. |
| Audit Trail (R8) | Owner acceptance remains open. | Confirm role gates, hash-chain verification, immutable storage and privacy/browser behavior. |
| Realtime (R9) | Architecture decision exists; runtime remains gated. | Only after R7/R8 acceptance: prove authenticated event distribution and preserve REST authority and polling fallback. |
| Light/Dark appearance (R17) | Source corrections reported; visual acceptance remains open. | Test Team, OPS, Schedule, map, date/time, selection and dialog states in both themes on desktop and phone. |
| Staffing and driver eligibility (R18) | Source changes reported; operational acceptance remains open. | Verify assigned unit, current role, vehicle display and employee driver-eligibility control end to end. |
| Independent company deployments (R19) | Deferred/not started. | Requires separate isolated application/database architecture; do not simulate it with per-company version labels. |
| Real patient/staff data readiness | Not approved. | Requires documented security, privacy, clinical, hosting and operational review plus explicit owner approval. Use invented data only. |

## Findings that must remain visible

- `backend/routes/incidents.routes.js` is the canonical incident/call/assignment/mutual-aid router. `backend/server.js` imports it at the original registration position. `backend/backend_routes_example.js` remains a one-line compatibility re-export only; do not add business logic to the alias.
- EMS-0022's incident API regression suite passed as part of hosted EMS CI #83 against disposable PostgreSQL 16 + PostGIS. EMS-0023 adds path-identity and server-mount-order assertions; its candidate execution remains pending until upload.
- `web/src/EMSChromeEnhancements.jsx`, `DispatchReliability.jsx`, `dispatch_reliability.js` and `appearance_light_fixes.css` are wired from the browser entrypoint. Do not treat them as orphans.
- `backend/api-client.js` is reached by backend tests. `backend/migrate.js` is a package-script operations entrypoint and also a backend-test dependency. Neither is a deletion candidate based on the old production-only graph.
- `backend/scripts/dev_token.js` is a development-only JWT utility outside configured audit groups. Retain pending manual review; never run it in production or commit private keys.
- EMS-0019 and EMS-0020 are historical static audit snapshots. EMS-0023 regenerates the graph for production, operations and tests after the route move; computed/runtime use still requires manual review.
- The backend README build marker was corrected from 14 to 20 in EMS-0021. Root `version.json` remains the application-version authority.
- Historical EMS-0019/EMS-0020 audit reports remain immutable. The new EMS-0023 audit report is the current static snapshot after the candidate migration.

## Migration order

1. **EMS-0023 route migration:** move only the incident-router implementation to `backend/routes/incidents.routes.js`; change its five sibling import paths and the server import; preserve the exact `/api` mount order. Keep the old path as a one-line re-export because static scanning cannot conclusively rule out computed/runtime consumers. Publish the new per-release audit and verify its reference matrix. Run the full backend/PostGIS suite, web tests/build, project-map/reference checks and post-publication CI.
2. **Compatibility alias retirement:** only after a separate manual dynamic/runtime-reference review and regression tests establish no supported consumer remains, remove the alias with Protocol v3's exact checksum-verified deletion declaration.
3. **Remaining backend domains:** review each module's full imports, runtime registration, tests and responsibility before moving it. Keep SQL/migrations and business logic unchanged during path-only moves.
4. **Frontend domains:** move one console/feature slice at a time after mapping shared components, CSS, session behavior, responsive behavior and browser tests.
5. **Final acceptance:** run whole-repository link/reference/map checks, backend/PostGIS tests, web tests/build, phone/desktop browser acceptance, tenant/security regression, deployment verification and live `/api/version` confirmation.

## Priority rule

Work first on patient/operational safety, security and tenant isolation, data integrity, availability, core dispatch/operations reliability, everyday usability, reporting and then advanced integrations. Do not add feature complexity to compensate for unreliable existing workflows.
