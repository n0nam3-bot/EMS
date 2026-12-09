# EMS Roadmap and Acceptance Gates

This roadmap separates shipped source from verified behavior. A source file, passing build or package upload alone does not close an item. See [`HANDOFF.md`](../../HANDOFF.md) for the current commit and release evidence.

## Repository revamp

| Phase | Scope | Exit criteria | Status |
|---|---|---|---|
| 1 — Documentation foundation | One purpose per Markdown file; concise HANDOFF; clear README/docs index; readable project map; mobile owner guide; corrected current release/deployment status. | All current operating links resolve; old HANDOFF preserved as release backup; map checker passes; docs agree on version/release evidence. | Included in EMS-0015 package; verify hosted preflight/publication. |
| 2 — Naming and inventory | Audit every source file; trace imports/callers/tests/workflow/docs references; identify misleading names, orphan files and duplicate responsibilities. | Dependency-backed keep/rename/merge/remove plan; no file removed without reference proof. | Next. |
| 3 — Module boundaries | Refactor oversized/coupled modules by domain; consolidate appearance and app-shell behavior only with regression coverage. | Backend/web tests pass; domain ownership and APIs documented; no unrelated behavior loss. | Planned. |
| 4 — Repository guardrails | Add automated Markdown-link checks, path/reference checks and stale-doc detection where reliable. | CI rejects broken local links, missing map entries and invalid references without false positives from historical archives. | Planned. |
| 5 — Full acceptance | Browser/phone QA, security/tenant regression, performance and deployment evidence. | Explicit owner acceptance and readiness review; no real-data claim without required approvals. | Planned. |

## Product and operational priorities

| Area | Current state | Next evidence/action |
|---|---|---|
| Single live source/version authority | EMS-0014 source publication and post-publication EMS CI #73 are recorded as passed. EMS-0015 is a documentation/repository-foundation release target. | Verify EMS-0015 receipt, candidate preflight and post-publication CI. Production Vercel/live `/api/version` remains a separate check. |
| Release Manager | Existing UI/API/GitHub App/protected deployment workflow retained. | Confirm deployment uses the latest applied receipt and the live backend version matches. Do not bypass or remove it. |
| Reports (R7) | Awaiting owner acceptance. | Confirm metric definitions, event-based timeline, role/tenant boundaries and privacy on desktop and phone. |
| Audit Trail (R8) | Awaiting owner acceptance. | Confirm role gates, hash-chain verification, immutable storage and privacy/browser behavior. |
| Realtime (R9) | Architecture decision recorded; runtime remains gated. | Only after R7/R8 acceptance: prove authenticated event distribution; preserve REST authority and polling fallback. |
| Light/Dark appearance (R17) | Source corrections reported; visual acceptance remains open. | Test Team, OPS, Schedule, map, date/time, selection and dialog states in both themes on desktop and phone. |
| Staffing and driver eligibility (R18) | Source changes reported; operational acceptance remains open. | Verify assigned unit/current role/vehicle display and employee driver-eligibility control end to end. |
| Independent company deployments (R19) | Deferred/not started. | Requires a separate isolated application/database architecture; do not simulate it with per-company version labels. |
| Real patient/staff data readiness | Not approved. | Requires documented security, privacy, clinical, hosting and operational review plus explicit owner approval. Use invented data only. |

## Priority rule

Work first on patient/operational safety, security and tenant isolation, data integrity, availability, core dispatch/operations reliability, everyday usability, reporting and then advanced integrations. Do not add feature complexity to compensate for unreliable existing workflows.
