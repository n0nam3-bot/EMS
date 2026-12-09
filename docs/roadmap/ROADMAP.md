# EMS Roadmap and Acceptance Gates

Status labels distinguish source presence from actual acceptance. No item closes from a proposed design or source commit alone.

| Area | Current state | Next evidence/action |
|---|---|---|
| Single live source/version authority | EMS-0013 package prepared; not uploaded or published | Verify Vercel outside-root setting, upload schema-v3 package, pass candidate preflight, post-publication CI, Vercel deployment and live `/api/version`. |
| Release Manager | Existing UI/API/GitHub App/protected workflow retained | Verify deployment receipt and live-version match on EMS-0013; do not remove or bypass this path. |
| Reports (R7) | Awaiting owner acceptance | Confirm metric definitions, event-based timeline, role/tenant boundaries and privacy on desktop and phone. |
| Audit Trail (R8) | Awaiting owner acceptance | Confirm role gates, hash-chain verification, immutable storage and privacy/browser behavior. |
| Realtime (R9) | Architecture decision recorded; runtime gated | Only after R7/R8 acceptance: authenticated Vercel WebSocket/shared event distribution proof of concept; preserve REST authority and polling fallback. |
| Light/Dark appearance (R17) | Source corrections reported; visual acceptance open | Test all Team, OPS, Schedule, map, date/time, selection and dialog states in both themes on desktop and actual phone. |
| Staffing and driver eligibility (R18) | Source changes reported; operational acceptance open | Verify assigned unit/current role/vehicle display and employee driver-eligibility control end to end. |
| Independent company deployments (R19) | Deferred / not started | Requires a separate isolated application/database architecture; do not simulate it with per-company version labels. |
| Real patient/staff data readiness | Not approved | Requires documented security, privacy, clinical, hosting and operational review plus explicit owner approval. |

## Versioning maintenance

Every new source release updates root `version.json`, backend version sourcing/tests, release manifest and HANDOFF together. Keep `backend_build` unchanged for documentation/test-only work. Keep `releases/` metadata-only and preserve the existing Protocol-v3 and Release Manager safety checks.
