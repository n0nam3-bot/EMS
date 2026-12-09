# EMS Roadmap and Acceptance Gates

This roadmap separates committed source from verified behavior. A source file, package upload or passing build alone does not close an item. Current release evidence and the next action are in [`HANDOFF.md`](../../HANDOFF.md).

## Repository revamp

| Phase | Scope | Exit criteria | Status |
|---|---|---|---|
| 1 — Documentation foundation | One purpose per Markdown file; concise HANDOFF; clear README/docs index; readable project map; mobile owner guide; release status and archived prior HANDOFF. | Current operating links resolve; the pre-cleanup HANDOFF is preserved; candidate preflight and post-publication CI are recorded; current docs agree on the release state. | **Published in EMS-0015.** The previous HANDOFF is preserved under `releases/EMS-0015/`. EMS-0015 candidate preflight and source publication are recorded in its permanent receipt; the exact post-publication CI evidence must be read from the corresponding Actions run, not inferred from a different release. |
| 2 — Source inventory and naming | Trace backend route registration, browser bootstrap, console composition, shared services, tests, package scripts, workflows and documentation references. | Complete reverse-reference scan; evidence-backed keep/rename/merge/remove plan; no deletion without proof. | **Inventory delivered in EMS-0016; audit tooling added in EMS-0017.** EMS-0017 checks literal relative imports, active filename references, local Markdown links and static reachability. The hosted candidate run must be reviewed before the first source rename; no deletion is authorized by static reachability alone. |
| 3 — Module boundaries | Refactor oversized/coupled modules by domain; consolidate appearance and app-shell behavior only with regression coverage. | Backend/web tests pass; domain ownership and APIs documented; no unrelated behavior loss. | Planned after the EMS-0017 scanner output is reviewed and the first evidence-backed path rename is completed. |
| 4 — Repository guardrails | Add automated Markdown-link checks, import/reference checks and stale-doc detection where reliable. | CI rejects broken local links, missing map entries and invalid references without false positives from historical releases. | Partially delivered in EMS-0017. The project-map checker validates declared path existence; the new reference scanner checks literal static relationships. Dynamic loading and orphan classification still require manual review. |
| 5 — Full acceptance | Browser/phone QA, tenant/security regression, performance and deployment evidence. | Explicit owner acceptance and readiness review; no real-data claim without required approvals. | Planned. |

## Product and operational priorities

| Area | Current state | Next evidence/action |
|---|---|---|
| Single live source/version authority | EMS-0016 source publication is recorded in `releases/EMS-0016/deployment-receipt.json`; its receipt records candidate backend/PostgreSQL/PostGIS tests, web tests and production build passed. Post-publication CI for EMS-0016 and Vercel/live `/api/version` must be independently verified before production is declared current. | Verify Vercel/Release Manager production deployment and live `/api/version`; do not infer either from source publication or CI. |
| Release Manager | Existing UI/API/GitHub App/protected deployment workflow retained. | Confirm deployment uses the latest applied receipt and live backend version matches. Do not bypass or remove it. |
| Reports (R7) | Awaiting owner acceptance. | Confirm metric definitions, event-based timeline, role/tenant boundaries and privacy on desktop and phone. |
| Audit Trail (R8) | Awaiting owner acceptance. | Confirm role gates, hash-chain verification, immutable storage and privacy/browser behavior. |
| Realtime (R9) | Architecture decision recorded; runtime remains gated. | Only after R7/R8 acceptance: prove authenticated event distribution; preserve REST authority and polling fallback. |
| Light/Dark appearance (R17) | Source corrections reported; visual acceptance remains open. | Test Team, OPS, Schedule, map, date/time, selection and dialog states in both themes on desktop and phone. |
| Staffing and driver eligibility (R18) | Source changes reported; operational acceptance remains open. | Verify assigned unit/current role/vehicle display and employee driver-eligibility control end to end. |
| Independent company deployments (R19) | Deferred/not started. | Requires a separate isolated application/database architecture; do not simulate it with per-company version labels. |
| Real patient/staff data readiness | Not approved. | Requires documented security, privacy, clinical, hosting and operational review plus explicit owner approval. Use invented data only. |

## Repository findings requiring follow-up

- `backend/backend_routes_example.js` is a real incident/call/assignment/mutual-aid router; it is a rename candidate, not a sample file.
- `web/src/EMSChromeEnhancements.jsx`, `DispatchReliability.jsx`, `dispatch_reliability.js`, and `appearance_light_fixes.css` are wired from the browser entrypoint. Do not treat them as orphaned.
- `backend/README.md` has a stale health build marker (14); `backend/server.js` reports build 20 and `version.json` declares `backend_build: 20`. Correct the backend guide during its next complete-file review.
- The current project-map checker verifies path existence and map structure, not reverse imports, Markdown links or orphan files.

## Priority rule

Work first on patient/operational safety, security and tenant isolation, data integrity, availability, core dispatch/operations reliability, everyday usability, reporting and then advanced integrations. Do not add feature complexity to compensate for unreliable existing workflows.
