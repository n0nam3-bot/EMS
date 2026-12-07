# EMS-0012 Release Audit — R9 Real-time Transport Decision

**Release:** EMS-0012 / sequence 12 / previous sequence 11  
**HANDOFF:** revision 12, base 11  
**Base provenance SHA:** `94107c0d787e803c755e973f4c585935083017c2` (last independently resolved pre-EMS-0009 SHA; not claimed as current `main`)  
**Exact HANDOFF base SHA-256:** `7ecc0d67aca656f273c9f4650304bdeb2a7059cfcf52202299083e37fa84809b`  
**Database migration:** none  
**Runtime feature changes:** none; public version metadata is updated to EMS-0012  
**Health marker:** unchanged at 20  

## Purpose and decision

R9 in the EMS-0011 HANDOFF is specifically a transport decision. EMS-0012 records the selected target architecture: Vercel Functions WebSockets plus managed Redis Pub/Sub, initially evaluating Upstash REST/SSE `SUBSCRIBE`/`PUBLISH`. The socket sends only invalidation hints. Existing authenticated REST routes/PostgreSQL remain authoritative; existing REST polling and the Dispatch stale-data indicator remain the recovery path. Redis Streams (`XREAD BLOCK`) is retained as an alternative if proof-of-concept results require replay or a different long-lived subscription mechanism.

To keep the Release Manager's receipt-backed deployment path consistent, EMS-0012 also advances `backend/backend_version.js` and its backend/web expectations to public release `EMS-0012` / sequence 12. Backend build marker remains 20. This is version metadata only and does not change dispatch behavior, routes, persistence or realtime operation.

R9 runtime Phase A remains blocked until the R7/R8 manual acceptance matrix in HANDOFF §9.8 is completed and recorded. This release does not implement WebSockets, provision Redis, add Vercel variables, alter dispatch permissions or claim R7/R8 acceptance.

## Files

- `.ems-project.json` — Protocol-v3 `merge_current` signal only; updater preserves runtime registry metadata.
- `HANDOFF.md` — revision 11→12; records the R9 decision, version metadata bump and gates.
- `backend/backend_version.js` — advances public releaseId/releaseSequence to EMS-0012/12; backendBuild remains 20.
- `backend/tests/api-client.test.js` — expected public version changes to EMS-0012/12.
- `web/src/__tests__/ems_version.test.jsx` — frontend expectations change to EMS-0012/12.
- `docs/EMS-0012-R9-REALTIME-TRANSPORT-DECISION.md` — new architecture decision and phased acceptance plan.
- `releases/EMS-0012/CHANGELOG.md` — release summary.
- `releases/EMS-0012/RELEASE-AUDIT.md` — this audit.
- `releases/EMS-0012/release-manifest.json` — release metadata.

## Source and base evidence

- **[code/read]** The complete EMS-0011 HANDOFF (918 lines) was extracted from the stored EMS-0011 package. Its exact SHA-256 `7ecc0d67aca656f273c9f4650304bdeb2a7059cfcf52202299083e37fa84809b` is used as the HANDOFF base and matches the EMS-0011 package target-file hash.
- **[code/read]** `backend/backend_version.js`, `backend/tests/api-client.test.js` and `web/src/__tests__/ems_version.test.jsx` were taken from the EMS-0011 package payload and each was checked against that package's declared `sha256` before modification. The first candidate incorrectly used the pre-EMS-0011 source-base hashes. The corrected candidate uses the exact EMS-0011 package output hashes for these three changed targets: `73318d061942aa81545b8ef78b2db55c4657860fd252e8a47b802ea3edfa224f`, `934c39283a0770447c4881f446a211282ed01eeaa28fcaee66f536698bcb16d4`, and `b84a920c28f3489c822e9874bc26e4162f58559afb485c8cb3b8016dcd81dbee` respectively.
- **[owner]** The owner reports EMS-0011 is the current production release. Exact apply SHA, permanent receipt and post-publication CI were not independently retrieved.
- **[web/verified]** Vercel announced WebSocket support in Functions as GA on 2026-10-20; its guidance says individual connections are pinned to a Function instance, so cross-instance fan-out needs shared infrastructure. Upstash documents REST/SSE Subscribe and HTTPS Publish. Vercel's example also demonstrates Redis Streams with `XREAD BLOCK` for durable replay.
- **[unverified]** Current full `main` SHA, live `.ems-project.json`, EMS-0011 permanent receipt, current `/api/version`, exact post-EMS-0011 CI run, R7/R8 owner browser acceptance, actual Vercel function routing/upgrade behavior, Upstash subscription lifetime, cross-instance fan-out, tenant negative tests, reconnect behavior, live performance and provider cost.

## Checks actually run

- `node --check backend/backend_version.js` — passed.
- Direct import/smoke check of `publicEmsVersion({VERCEL_ENV:'production'})` — returned releaseId `EMS-0012`, releaseSequence `12`, backendBuild `20`.
- Source assertion check — backend test expectations and web fixture both now assert EMS-0012 / sequence 12.
- Exact source input hash check — each modified backend/frontend target matched the EMS-0011 manifest's declared target payload hash before editing.
- Final ZIP CRC, exact 11-member set, manifest/member equality, all 9 payload SHA-256 hashes, all 4 source update base hashes, exact HANDOFF base SHA-256, release sequence/revision and `.ems-project.json` merge signal — passed.
- `git ls-remote https://github.com/n0nam3-bot/EMS.git refs/heads/main` — not completed; DNS resolution failed.
- `curl https://api.github.com/repos/n0nam3-bot/EMS/commits/main` — not completed; DNS resolution failed.

## Not run / hosted acceptance

Full backend/PostGIS integration tests, full web/Vitest suite and production build were not run locally. Protocol v3 must still run:

- Backend/PostGIS: `cd backend && npm test` against workflow-provisioned disposable PostgreSQL 16 + PostGIS.
- Web tests: `cd web && npm test`.
- Production build: `cd web && npm run build`.
- Post-publication receipt-gated EMS CI.

## Safety and migration

`requires_database: false`. No DDL, new tables, RLS/grants, permission matrix, account reset, new environment variable, Redis credential, Vercel setting or socket activation. No operational behavior changed. Use synthetic/demo data only. Do not mark R7/R8 acceptance complete based on CI alone.

## Next step

After EMS-0012 source publication, deploy EMS-0012 through the existing Release Manager and verify `/api/version` reports releaseId `EMS-0012`, sequence 12, backendBuild 20. Record the exact source receipt, deploy workflow run and post-deployment `/api/version` result. Then record R7 and R8 desktop/actual-phone Dark/Light role/privacy/tenant acceptance in HANDOFF. Only after that begin R9 Phase A on a Vercel preview/development deployment with synthetic tenants, proving WebSocket upgrade, Upstash SSE subscription, cross-instance delivery, tenant isolation, session/ticket security, reconnect, polling fallback and zero sensitive data in frames/logs. Keep realtime disabled until the POC passes.


## Corrected after owner-provided updater rejection

The first archive was rejected at source-target validation with `Target file changed since this delta was prepared: backend/backend_version.js (SHA-256 mismatch)`. This was not a ZIP/unzip failure. The updater stopped before writing repository payload files. Comparing the candidate manifest with the EMS-0011 package proved that the three changed source targets had pre-EMS-0011 guards. The corrected candidate rebases all three on the exact EMS-0011 package payload hashes shown above. It remains EMS-0012 / sequence 12 / HANDOFF revision 12; no new release number is created. Current live `main` SHA is still not independently available, so Protocol v3 remains the final per-file fail-closed verifier.
