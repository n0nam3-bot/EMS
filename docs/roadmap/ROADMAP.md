# EMS Roadmap and Acceptance Gates

This roadmap tracks intended work separately from verified outcomes. A source change, upload or passing build does not by itself prove production deployment or owner acceptance. The current verified source state and next action are in [`HANDOFF.md`](../../HANDOFF.md).

## Repository revamp

| Phase | Scope | Exit criteria | Status |
|---|---|---|---|
| 1 — Documentation foundation | Clear README/docs navigation, concise HANDOFF, project map and phone-friendly update process. | Current links resolve; previous HANDOFF is preserved; release and CI evidence are correctly recorded. | **Published in EMS-0015; reconciled in EMS-0021.** |
| 2 — Source inventory and naming | Trace backend routes, browser bootstrap, consoles, shared services, tests, package scripts, workflows, styles and docs. | Production, operations and test roots are distinguished; runtime references are manually reviewed; keep/rename/remove decisions have evidence. | **Expanded in EMS-0020; refreshed by the EMS-0023 post-migration audit.** Computed/runtime references still require human review. |
| 3 — Target architecture and module boundaries | Publish destination tree, define module ownership, then migrate one cohesive domain at a time. | Destination paths and responsibilities documented; each migration updates imports, tests, maps and docs atomically. | **Architecture contract published in EMS-0021. Incident router published in EMS-0023 (EMS CI #84 passed); Fleet router published in EMS-0024 (EMS CI #85 passed); EMS-0025 Schedule API regression gate passed; EMS-0026 Schedule router migration is published and EMS CI #89 passed on exact apply commit `46fc4f4c4b11c178f472efd5d9687b341619f25b`. EMS-0027 Units path migration is prepared from that verified baseline.** |
| 4 — Repository guardrails | Automated Markdown-link, import/reference, project-map and entrypoint-coverage checks where reliable. | CI catches broken references without false positives from historical reports or unmodeled entrypoints. | Partially delivered in EMS-0016–EMS-0023. Continue tightening only where tests demonstrate safe coverage. |
| 5 — Full acceptance | Browser/phone QA, tenant/security regression, performance and deployment evidence. | Explicit owner acceptance and readiness review; no real-data claim without required approvals. | Planned. |

## Product and operational priorities

| Area | Current evidence | Next action |
|---|---|---|
| Shared application version | EMS-0026 is the verified source baseline: `46fc4f4c4b11c178f472efd5d9687b341619f25b`, version sequence 26 and backend build marker 20. Its receipt records candidate preflight success; EMS CI #89 passed on the exact apply commit. The canonical Schedule route is `backend/routes/schedule.routes.js`; its old path is a compatibility re-export. | EMS-0026 gates are verified. For EMS-0027, verify the candidate preflight, generated post-Units audit and post-publication CI on the exact apply commit. Review the refreshed dependency graph before selecting another domain. Verify Vercel and live `/api/version` independently. |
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
- EMS-0022's incident API regression suite passed as part of hosted EMS CI #83 against disposable PostgreSQL 16 + PostGIS. EMS-0023 path-identity and server-mount-order assertions passed in EMS CI #84 on exact commit `025bb848fbe19710df1484b1f3730025172b8ea1`. EMS-0024 adds Fleet path-identity and mount-order assertions while retaining the existing PostGIS-backed `manning.test.js` functional tests.
- `web/src/EMSChromeEnhancements.jsx`, `DispatchReliability.jsx`, `dispatch_reliability.js` and `appearance_light_fixes.css` are wired from the browser entrypoint. Do not treat them as orphans.
- `backend/api-client.js` is reached by backend tests. `backend/migrate.js` is a package-script operations entrypoint and also a backend-test dependency. Neither is a deletion candidate based on the old production-only graph.
- `backend/scripts/dev_token.js` is a development-only JWT utility outside configured audit groups. Retain pending manual review; never run it in production or commit private keys.
- EMS-0019 and EMS-0020 are historical static audit snapshots. EMS-0023 is the historical post-incident graph; EMS-0024 is the post-Fleet snapshot; EMS-0025 added Schedule API regression coverage; EMS-0026 is the published post-Schedule report; EMS-0027 reserves the post-Units candidate report path. Each published report is immutable historical evidence. Computed/runtime use still requires manual review.
- The backend README build marker was corrected from 14 to 20 in EMS-0021. Root `version.json` remains the application-version authority.
- Historical EMS-0019/EMS-0020 audit reports remain immutable. The EMS-0023 report remains the immutable post-incident snapshot; EMS-0024 is the historical post-Fleet snapshot; EMS-0025 is the immutable pre-migration snapshot with Schedule API regression coverage; the EMS-0026 report is the published post-Schedule snapshot; the EMS-0027 report path is the candidate post-Units target until hosted preflight publishes it.

## Migration order

1. **EMS-0023 incident route migration:** completed. The implementation lives at `backend/routes/incidents.routes.js`; the old path is a one-line re-export. EMS CI #84 passed on the exact apply commit.
2. **EMS-0024 Fleet route migration:** completed. The implementation lives at `backend/routes/fleet.routes.js`; the legacy path remains a one-line re-export. The existing PostGIS-backed `manning.test.js` behavior tests and router location assertions passed in EMS CI #85 on exact commit `0bc31890718825d5465cdc2c5fb5f4996c0fd9ae`.
3. **EMS-0025 Schedule API regression gate:** completed. The corrected fixture keeps login `user_id` separate from generated `crew_member_id`; hosted PostgreSQL/PostGIS candidate preflight and EMS CI #88 passed on the exact EMS-0025 apply commit.
4. **EMS-0026 Schedule route migration:** completed from the EMS-0025 baseline. The canonical implementation is `backend/routes/schedule.routes.js`; the old path is a one-line compatibility re-export. Candidate preflight and EMS CI #89 passed on exact apply commit `46fc4f4c4b11c178f472efd5d9687b341619f25b`.
5. **EMS-0027 Units route migration:** prepared from the verified EMS-0026 baseline. Move only `backend/backend_routes_units.js` implementation to `backend/routes/units.routes.js`, update four relative imports and the server import, and keep the old path as a one-line compatibility re-export. Preserve the mount position after location and before compliance. Existing unit lifecycle and `/units` response tests remain; add module identity and route-order assertions. No endpoint, SQL, permission or database change. Hosted gates remain pending until upload.
6. **Compatibility alias retirement:** only after separate manual dynamic/runtime-reference reviews and regression tests establish no supported consumer remains, remove aliases using Protocol v3's exact checksum-verified deletion declaration.
7. **Remaining backend domains:** review each module's full imports, runtime registration, tests and responsibility before moving it. Keep SQL/migrations and business logic unchanged during path-only moves.
8. **Frontend domains:** move one console/feature slice at a time after mapping shared components, CSS, session behavior, responsive behavior and browser tests.
9. **Final acceptance:** run whole-repository link/reference/map checks, backend/PostGIS tests, web tests/build, phone/desktop browser acceptance, tenant/security regression, deployment verification and live `/api/version` confirmation.

## Priority rule

Work first on patient/operational safety, security and tenant isolation, data integrity, availability, core dispatch/operations reliability, everyday usability, reporting and then advanced integrations. Do not add feature complexity to compensate for unreliable existing workflows.
