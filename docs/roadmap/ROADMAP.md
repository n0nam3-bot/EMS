# EMS Roadmap and Acceptance Gates

This roadmap separates source publication, automated checks, production deployment and owner acceptance. The current verified source state and next action live in [`HANDOFF.md`](../../HANDOFF.md).

## Repository revamp

| Phase | Scope | Exit criteria | Status |
|---|---|---|---|
| 1 — Documentation foundation | Clear navigation, concise HANDOFF, project maps and phone-friendly releases. | Links resolve; previous HANDOFF is preserved; release/CI evidence is correctly labelled. | Published in EMS-0015 and reconciled in EMS-0021. Continue correcting release-specific drift as part of each increment. |
| 2 — Source inventory and naming | Trace routes, browser bootstrap, consoles, shared services, tests, scripts, workflows, styles and docs. | Production, operations and test roots are distinguished; runtime references are manually reviewed. | Expanded in EMS-0020 and refreshed by the published EMS-0027 static audit. EMS-0029 updates the Compliance route inventory and project maps. Computed/runtime references still require human review. |
| 3 — Target architecture and module boundaries | Migrate one cohesive domain at a time behind stable composition roots. | Each move updates imports, aliases, tests, maps and docs atomically. | Incidents EMS-0023, Fleet EMS-0024, Schedule EMS-0026 and Units EMS-0027 are published. EMS-0029 prepares the Compliance route move; candidate preflight and exact-commit post-publication checks remain required. |
| 4 — Repository guardrails | Automated import/reference, project-map, entrypoint and Markdown checks. | CI catches broken references without historical-report false positives. | Partially delivered in EMS-0016–EMS-0027; continue using the candidate audit and route-location tests. Static reachability is not deletion approval. |
| 5 — Full acceptance | Browser/phone QA, tenant/security regression, performance and deployment evidence. | Explicit owner acceptance and readiness review. | Planned; real patient/staff data remains prohibited pending separate approval. |

## Product and operational priorities

| Area | Current evidence | Next action |
|---|---|---|
| Shared application version | EMS-0028 is published at `cd03753d992c2f83447d6e1e76c64e905a53c9dd`, sequence 28, backend build 20. `releases/EMS-0028/deployment-receipt.json` records successful backend/PostGIS, web-test and production-build preflight. | Verify post-publication EMS CI on the exact EMS-0028 apply commit, Vercel deployment and live `/api/version` independently. The visible EMS CI #89 is still on EMS-0026 commit `46fc4f4c4b11c178f472efd5d9687b341619f25b`; the only visible production deployment workflow run is December 8, before EMS-0028. |
| Release Manager | Existing UI, API, GitHub App integration and protected deploy workflow remain in place. | Keep the existing deployment gate; it must validate the newest published receipt against backend source and the live version. Do not infer production deployment from source publication. |
| Reports (R7) | Owner acceptance remains open. | Confirm metric definitions, event-based timelines, role/tenant boundaries and privacy on desktop and phone. |
| Audit Trail (R8) | Owner acceptance remains open. | Confirm role gates, hash-chain verification, immutable storage and privacy/browser behavior. |
| Realtime (R9) | Architecture decision exists; runtime remains gated. | Only after R7/R8 acceptance, prove authenticated event distribution while preserving REST authority and polling/reconciliation fallback. |
| Light/Dark appearance (R17) | Source corrections reported; visual acceptance remains open. | Test Team, OPS, Schedule, map, date/time, selection and dialog states in both themes on desktop and phone. |
| Staffing and driver eligibility (R18) | Source changes reported; operational acceptance remains open. | Verify assigned unit, current role, vehicle display and employee driver-eligibility control end to end. |
| Independent company deployments (R19) | Deferred/not started. | Requires separately isolated application/database architecture; do not simulate it with per-company version labels. |
| Real patient/staff data readiness | Not approved. | Requires documented security, privacy, clinical, hosting and operational review plus explicit owner approval. Use invented/demo data only. |

## Route migration history and boundaries

1. **EMS-0023 Incidents:** published canonical `backend/routes/incidents.routes.js`; the former flat path remains a compatibility re-export.
2. **EMS-0024 Fleet:** published canonical `backend/routes/fleet.routes.js`; existing Fleet behavior and alias remain covered.
3. **EMS-0025 Schedule regression gate:** corrected fixture identity and added API coverage before the route move.
4. **EMS-0026 Schedule:** published canonical `backend/routes/schedule.routes.js`; the former path remains a compatibility re-export.
5. **EMS-0027 Units:** published canonical `backend/routes/units.routes.js`; the old path remains a compatibility re-export and the route stays after location/before Compliance.
6. **EMS-0028 Compliance PCR Review optimization:** applied a `LEFT JOIN LATERAL` completeness aggregate and regression test, preserving read-only role/tenant/audit behavior. The hosted candidate preflight passed; exact post-publication CI and production deployment remain unverified.
7. **EMS-0029 Compliance path migration:** prepares `backend/routes/compliance.routes.js`, a one-line old-path re-export, server import update, route identity/order test, PCR contract-test path update, and entrypoint-audit test/config changes that preserve the EMS-0027 report and reserve a distinct EMS-0029 candidate report. Project maps and route/audit documentation are synchronized. No endpoint, SQL, schema, role, tenant or audit behavior changes. Hosted preflight and exact post-publication CI/deployment evidence are pending.
8. **Compatibility alias retirement:** only after manual dynamic/runtime-reference review and regression tests establish no supported consumer remains; use the updater's exact checksum-verified deletion declaration.
9. **Remaining backend domains and frontend domains:** inspect each full module and its callers first; migrate one cohesive domain per release. Do not combine domain route moves, frontend reorganization, theme consolidation, database schema or permission changes.

## Findings that must remain visible

- Keep `backend/server.js` as the backend composition root and preserve route order. The current Compliance migration is after Units and before PCR.
- `backend/api-client.js` is reached by backend tests; `backend/migrate.js` is an operations entrypoint and a backend-test dependency. Neither is a deletion candidate based only on production reachability.
- `backend/scripts/dev_token.js` is a local-only development/testing JWT utility. Retain pending a separate review; never run it in production or commit private keys.
- `DispatchReliability.jsx`, `dispatch_reliability.js` and `appearance_light_fixes.css` are active browser entrypoint assets; do not treat them as orphans.
- All legacy route aliases remain until separate runtime-reference review and checksum-verified removal.
- Routine structural releases declare `requires_database:false`. No production DDL or permission changes are authorized by this roadmap.
