# EMS Roadmap and Acceptance Gates

This roadmap tracks intended work separately from verified outcomes. A source change, upload or passing build does not by itself prove production deployment or owner acceptance. The current verified source state and next action are in [`HANDOFF.md`](../../HANDOFF.md).

## Repository revamp

| Phase | Scope | Exit criteria | Status |
|---|---|---|---|
| 1 — Documentation foundation | Clear README/docs navigation, one purpose per document, concise HANDOFF, readable project map and phone-friendly update process. | Current links resolve; previous HANDOFF preserved; release and CI evidence are correctly recorded. | **Published in EMS-0015.** The prior HANDOFF is backed up under `releases/EMS-0015/`. |
| 2 — Source inventory and naming | Trace backend route registration, browser bootstrap, console composition, shared services, tests, package scripts, workflows and documentation references. | Full candidate-reference report reviewed; dynamic/runtime references checked; evidence-backed keep/rename/merge/remove plan; no deletion without proof. | Inventory delivered in EMS-0016; scanner delivered in EMS-0017; detailed candidate reporting in EMS-0018; EMS-0019 makes the report a durable repository file at [`../architecture/audits/EMS-0019-reference-audit.md`](../architecture/audits/EMS-0019-reference-audit.md). Review that report before any source rename. |
| 3 — Module boundaries | Refactor oversized or coupled modules by domain; consolidate appearance and application-shell behavior only with regression coverage. | Backend/web tests pass; domain ownership and APIs documented; no unrelated behavior loss. | Planned after the EMS-0019 reference report and dynamic/runtime review. |
| 4 — Repository guardrails | Automated Markdown-link checks, import/reference checks, project-map validation and stale-documentation checks where reliable. | CI catches broken references and missing map entries without false positives from historical releases. | Partially delivered in EMS-0016 through EMS-0019. Static reachability remains review-only. |
| 5 — Full acceptance | Browser/phone QA, tenant/security regression, performance and deployment evidence. | Explicit owner acceptance and readiness review; no real-data claim without required approvals. | Planned. |

## Product and operational priorities

| Area | Current evidence | Next action |
|---|---|---|
| Shared application version | EMS-0018 is the latest verified source release in the baseline for this package. Its permanent receipt records candidate preflight and publication; EMS CI #79 passed on the exact EMS-0018 apply commit. | Verify the EMS-0019 release receipt/CI after publication. Verify Vercel and live `/api/version` separately; do not infer production deployment from source publication or CI. |
| Release Manager | Existing UI, API, GitHub App integration and protected deployment workflow remain in place. | Keep the existing deployment gate. Confirm it targets the newest applied receipt and verify the live backend version. |
| Reports (R7) | Owner acceptance remains open. | Confirm metric definitions, event-based timelines, role/tenant boundaries and privacy on desktop and phone. |
| Audit Trail (R8) | Owner acceptance remains open. | Confirm role gates, hash-chain verification, immutable storage and privacy/browser behavior. |
| Realtime (R9) | Architecture decision exists; runtime remains gated. | Only after R7/R8 acceptance: prove authenticated event distribution and preserve REST authority and polling fallback. |
| Light/Dark appearance (R17) | Source corrections reported; visual acceptance remains open. | Test Team, OPS, Schedule, map, date/time, selection and dialog states in both themes on desktop and phone. |
| Staffing and driver eligibility (R18) | Source changes reported; operational acceptance remains open. | Verify assigned unit, current role, vehicle display and employee driver-eligibility control end to end. |
| Independent company deployments (R19) | Deferred/not started. | Requires a separate isolated application/database architecture; do not simulate it with per-company version labels. |
| Real patient/staff data readiness | Not approved. | Requires documented security, privacy, clinical, hosting and operational review plus explicit owner approval. Use invented data only. |

## Findings that must remain visible

- `backend/backend_routes_example.js` is a real incident/call/assignment/mutual-aid router; it is a naming candidate, not an example file or disposable code.
- `web/src/EMSChromeEnhancements.jsx`, `DispatchReliability.jsx`, `dispatch_reliability.js` and `appearance_light_fixes.css` are wired from the browser entrypoint. Do not treat them as orphaned.
- `backend/README.md` still has a stale health build marker (14); source and root `version.json` use build marker 20. A complete-file correction remains open.
- The reference scanner resolves literal imports and local Markdown links and lists static-reachability candidates. It cannot prove dynamic/runtime usage or safe deletion. Review the EMS-0019 committed report and manually inspect all proposed renames/removals.

## Priority rule

Work first on patient/operational safety, security and tenant isolation, data integrity, availability, core dispatch/operations reliability, everyday usability, reporting and then advanced integrations. Do not add feature complexity to compensate for unreliable existing workflows.
