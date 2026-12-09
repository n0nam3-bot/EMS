# EMS Roadmap and Acceptance Gates

This roadmap tracks intended work separately from verified outcomes. A source change, upload or passing build does not by itself prove production deployment or owner acceptance. The current verified source state and next action are in [`HANDOFF.md`](../../HANDOFF.md).

## Repository revamp

| Phase | Scope | Exit criteria | Status |
|---|---|---|---|
| 1 — Documentation foundation | Clear README/docs navigation, one purpose per document, concise HANDOFF, readable project map and phone-friendly update process. | Current links resolve; previous HANDOFF is preserved; release and CI evidence are correctly recorded. | **Published in EMS-0015; EMS-0021 refreshes and reconciles the current documents.** |
| 2 — Source inventory and naming | Trace backend route registration, browser bootstrap, console composition, shared services, tests, package scripts, workflows, styles and documentation references. | Production, operational and test entrypoints are distinguished; dynamic/runtime references are manually reviewed; every keep/rename/merge/remove action has evidence. | **Expanded audit published in EMS-0020.** Static report is complete for configured roots; manual runtime review remains a migration gate. No source rename/deletion is authorized by static reachability alone. |
| 3 — Target architecture and module boundaries | Publish the destination tree, define module ownership, then migrate one cohesive domain at a time. | Destination paths and responsibilities documented before moves; each migration updates imports, tests, project maps and docs atomically; relevant checks pass without unrelated behavior changes. | **Architecture contract published in EMS-0021.** No application modules have moved. First source migration requires a complete domain review. |
| 4 — Repository guardrails | Automated Markdown-link, import/reference, project-map, entrypoint-coverage and stale-documentation checks where reliable. | CI catches broken references and missing map entries without false positives from historical releases or unmodeled operational/test roots. | Partially delivered in EMS-0016 through EMS-0020. Static reachability remains review-only. |
| 5 — Full acceptance | Browser/phone QA, tenant/security regression, performance and deployment evidence. | Explicit owner acceptance and readiness review; no real-data claim without required approvals. | Planned. |

## Product and operational priorities

| Area | Current evidence | Next action |
|---|---|---|
| Shared application version | EMS-0021 is the current application version after this documentation release; backend build marker remains 20. EMS CI #81 is the verified prior-baseline run on EMS-0020. Verify the EMS-0021 receipt and its own post-publication CI run before source migrations. | Preserve root `version.json` as the sole app version. Verify Vercel and live `/api/version` independently; do not infer production deployment from CI. |
| Release Manager | Existing UI, API, GitHub App integration and protected deployment workflow remain in place. | Keep the existing deployment gate. Confirm it targets the newest applied receipt and verify the live backend version. |
| Reports (R7) | Owner acceptance remains open. | Confirm metric definitions, event-based timelines, role/tenant boundaries and privacy on desktop and phone. |
| Audit Trail (R8) | Owner acceptance remains open. | Confirm role gates, hash-chain verification, immutable storage and privacy/browser behavior. |
| Realtime (R9) | Architecture decision exists; runtime remains gated. | Only after R7/R8 acceptance: prove authenticated event distribution and preserve REST authority and polling fallback. |
| Light/Dark appearance (R17) | Source corrections reported; visual acceptance remains open. | Test Team, OPS, Schedule, map, date/time, selection and dialog states in both themes on desktop and phone. |
| Staffing and driver eligibility (R18) | Source changes reported; operational acceptance remains open. | Verify assigned unit, current role, vehicle display and employee driver-eligibility control end to end. |
| Independent company deployments (R19) | Deferred/not started. | Requires a separate isolated application/database architecture; do not simulate it with per-company version labels. |
| Real patient/staff data readiness | Not approved. | Requires documented security, privacy, clinical, hosting and operational review plus explicit owner approval. Use invented data only. |

## Findings that must remain visible

- `backend/backend_routes_example.js` is a real incident/call/assignment/mutual-aid router, not an example or disposable file. Its final path must be chosen from the target architecture, not by renaming it prematurely. EMS-0020 reports 23 configured references.
- `web/src/EMSChromeEnhancements.jsx`, `DispatchReliability.jsx`, `dispatch_reliability.js` and `appearance_light_fixes.css` are wired from the browser entrypoint. Do not treat them as orphaned.
- `backend/api-client.js` is reached by backend tests. `backend/migrate.js` is a package-script operations entrypoint and is also imported by backend integration tests. Neither is a deletion candidate based on the old production-only graph.
- `backend/scripts/dev_token.js` is a development-only JWT utility outside configured audit groups. Retain it pending manual review; never run it in production or commit private keys.
- The EMS-0019 report is a historical production-root-only snapshot. EMS-0020 expands the graph to production runtime, operations, tests and CSS/SCSS imports; computed/runtime use still requires manual review.
- `backend/README.md` health build marker 14 is corrected to 20 by the EMS-0021 documentation package; `backend/server.js` and root `version.json` remain the source of truth.
- Unmatched web test patterns must be revisited if the test directory or file naming conventions change.

## Migration order after EMS-0021

1. Reconfirm current `main` SHA, version, registry, receipt and CI after EMS-0021 publication.
2. Complete the incident-router reverse-reference matrix at that new SHA, including all 23 configured references, dynamic/runtime paths, tests, scripts, workflow invocations, documentation and map entries.
3. Define regression coverage for list/detail/events, create/update/close, assignment/release, history, mutual-aid grant/revoke, tenant redaction, audit logging and role-denied actions.
4. Only then prepare one isolated router move to the agreed target path. Preserve registration order, exports, middleware and API behavior. Do not bundle frontend moves, broad service splits, stylesheet consolidation, database changes or permission modifications.

## Priority rule

Work first on patient/operational safety, security and tenant isolation, data integrity, availability, core dispatch/operations reliability, everyday usability, reporting and then advanced integrations. Do not add feature complexity to compensate for unreliable existing workflows.
