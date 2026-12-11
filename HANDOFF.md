<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0037","release_sequence":37,"revision":37} -->
# EMS Handoff — Current Project State

This is the concise operating snapshot. Follow [`AGENTS.md`](AGENTS.md), [`PROJECT_MAP.md`](PROJECT_MAP.md), [`docs/README.md`](docs/README.md), and [`docs/architecture/INVARIANTS.md`](docs/architecture/INVARIANTS.md) before changing source.

## 0.1 Verify public source and `main` HEAD

Resolve and record the full 40-character `main` commit before every task or release.

1. Prefer `git ls-remote https://github.com/n0nam3-bot/EMS.git refs/heads/main` or an equivalent Git fetch.
2. If Git transport is unavailable, open a cache-busted `https://github.com/n0nam3-bot/EMS/commit/main.patch?cachebust=<unique-value>` and use its first `From <40-character-SHA>` line. Verify the subject, date and parent. Do not infer HEAD from a cached branch page or an upload commit.
3. Read the complete SHA-pinned `HANDOFF.md`, `AGENTS.md`, `PROJECT_MAP.md`, `docs/README.md`, `docs/architecture/INVARIANTS.md`, `docs/architecture/SOURCE_INVENTORY.md`, `version.json`, `.ems-project.json`, latest deployment receipt, latest release audit and `.github/workflows/update-and-setup.yml`.
4. Reconcile the immutable commit, version, registry, receipt and post-publication CI. Candidate preflight, post-publication CI, Vercel deployment and live `/api/version` are separate evidence.
5. If evidence disagrees, stop and resolve it against immutable commit-pinned files. Never prepare from an ambiguous baseline.
<details>
<summary>Concurrent HANDOFF edits retained — EMS-0037 (overlap 1)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
## 1. EMS-0035 applied source state and EMS-0036 Dispatch status layout correction

INCOMING RELEASE VERSION EMS-0037 (preserved)
## 1. EMS-0036 applied source state and EMS-0037 competitive capability roadmap foundation

COMMON BASE VERSION (for comparison)
## 1. EMS-0035 applied source state and EMS-0036 Dispatch status layout correction
</pre>
</details>
| Item | Verified state / evidence |
|---|---|
| Repository | [`n0nam3-bot/EMS`](https://github.com/n0nam3-bot/EMS), branch `main` |
<details>
<summary>Concurrent HANDOFF edits retained — EMS-0037 (overlap 2)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
| Verified `main` HEAD / apply commit | `1c4c944e456190aa3a08b47849719bde0aecf595` — “Apply EMS-0035 (validated EMS update)”; parent `a2f5eeea5525d070167131c4b2dd802bf85b5b4a`. Verified from the GitHub commit metadata JSON and the parent link. |
| Applied application version | **EMS-0035** · sequence 35 · backend build marker 20. Root `version.json` is the sole application-version authority for every company on the shared deployment. |
| EMS-0035 source base | `8b0be38eab8c0187b3d9a3d101936949ef9ecce9` — applied EMS-0034 commit. |
| EMS-0035 package / receipt | `releases/EMS-0035/deployment-receipt.json`; archive SHA-256 `4a17775580715f3e4351342dae5cd879a72a5d75ad5deb1ef018fd75c882bd62`; state `applied`; `requires_database:false`. |
| EMS-0035 candidate preflight | Receipt records successful backend/PostgreSQL 16 + PostGIS tests, web tests and production build. EMS-0035 adds the isolated NextReport candidate POC only; no production reporting-engine dependency or React upgrade was added. |
| Post-publication EMS CI | EMS CI #105 completed successfully on the exact EMS-0035 apply commit `1c4c944e456190aa3a08b47849719bde0aecf595`; backend/PostGIS tests and web tests/build ran. |
| NextReport POC evidence | Update and set up #106 completed successfully and published EMS-0035. The public run summary does not expose the POC&#x27;s detailed per-gate report, so do **not** treat the short run duration or receipt as proof that NextReport passed its full acceptance gates. NextReport remains candidate-only; inspect the actual POC summary before any adoption decision. |
| Latest application-source static audit | [`docs/architecture/audits/EMS-0031-reference-audit.md`](docs/architecture/audits/EMS-0031-reference-audit.md): 173 files, 101 source modules, 104 dependency files, 196 resolved static dependencies, 0 unresolved imports and 0 broken local Markdown links. EMS-0032 through EMS-0035 did not change the backend route architecture; EMS-0035 adds a candidate-only experiment and backend preflight script. |
| Vercel / live `/api/version` | Not independently verified after EMS-0035. The shared-version rule remains: every company uses the same application version built from root `version.json` on `main`; never use the abandoned historical version selector. |
| NextReport decision | Candidate-only POC, pinned to upstream commit `fb79bb5c9d4fd07548cf40ff43f49e4fa2517258`. No EMS production dependency, React upgrade, database migration or permission change is authorized. Critical failure means stop and evaluate another open-source engine or a separate EMS-owned reporting-engine repository. See [`docs/architecture/REPORTING_ENGINE_EVALUATION.md`](docs/architecture/REPORTING_ENGINE_EVALUATION.md). |
| HANDOFF base for this package | Exact current EMS-0035 revision 35 embedded as `.ems-handoff-base.md`, SHA-256 `e5bff7fa4d4007daa4e6a96ab87a8c556c7e800eaa92f0136e3b08e8bfde5426`. The Protocol v3 `clean-replace-with-backup` strategy preserves the exact prior document at `releases/EMS-0036/HANDOFF-BEFORE-CLEANUP.md` while replacing the stale EMS-0034/EMS-0035 snapshot. |
| EMS-0036 target | Sequence 36 · HANDOFF revision 36 · backend build marker remains 20 · move the Dispatch freshness status from a fixed viewport overlay into the Dispatch header controls; add regression coverage for delayed mount, header replacement, route exit and non-fixed placement · `requires_database:false`. |

The EMS-0035 apply commit `1c4c944e456190aa3a08b47849719bde0aecf595` is the immutable source base for EMS-0036. The parent/upload commit is `a2f5eeea5525d070167131c4b2dd802bf85b5b4a`; do not use it as the EMS-0036 source base. Protocol v3 derives ordinary target-file base hashes from the EMS-0035 apply commit; omit manually copied `base_sha256` values for ordinary files. The embedded HANDOFF bytes above are the exact current revision-35 document and are used for the documented clean-replacement/backup strategy.

Canonical route implementations now live under `backend/routes/` for Incidents, Fleet, Schedule, Units, Compliance, Facilities and Inspections. The EMS-0031 move retains `backend/backend_routes_inspections.js` as a compatibility re-export. The established server mount order remains QA → Inspections → Facilities → Schedule. EMS-0036 does not change backend routes, request handling, reliability calculations or fetch instrumentation; it changes only the placement of the existing Dispatch freshness status in the web UI.

INCOMING RELEASE VERSION EMS-0037 (preserved)
| Verified `main` HEAD / apply commit | `832d113e6750d20c195a044d9f253a6b950e1b72` — “Apply EMS-0036 (validated EMS update)”; parent `3820798159e21382c72475cbc8f42d51858cb632`. Verified from the cache-busted `main.patch` first line and commit patch subject/date. |
| Applied application version | **EMS-0036** · sequence 36 · backend build marker 20. Root `version.json` is the sole application-version authority for every company on the shared deployment. |
| EMS-0036 source base | `1c4c944e456190aa3a08b47849719bde0aecf595` — applied EMS-0035 commit. |
| EMS-0036 package / receipt | `releases/EMS-0036/deployment-receipt.json`; archive SHA-256 `ea51dc3b974ff7f5b52e67a3c85d899694acf0350445e35eeb43b78ec4fd7f3f`; state `applied`; `requires_database:false`; source preflight passed backend/PostgreSQL 16 + PostGIS tests, web tests and production build. |
| Post-publication EMS CI | EMS CI #110 was reported successful on the exact EMS-0036 apply commit in the preceding repository review. This is separate from candidate preflight; this package-preparation pass did not rerun CI. |
| Latest application-source static audit | [`docs/architecture/audits/EMS-0031-reference-audit.md`](docs/architecture/audits/EMS-0031-reference-audit.md): 173 files, 101 source modules, 104 dependency files, 196 resolved static dependencies, 0 unresolved imports and 0 broken local Markdown links. This remains a historical EMS-0031 snapshot, not a fresh EMS-0036 inventory. |
| Vercel / live `/api/version` | Not independently verified after EMS-0036. The shared-version rule remains: every company uses the same application version built from root `version.json` on `main`; never use the abandoned historical version selector. |
| NextReport decision | Candidate-only POC, pinned to upstream commit `fb79bb5c9d4fd07548cf40ff43f49e4fa2517258`. The public run summary does not expose the POC&#x27;s detailed per-gate report. No production dependency, React upgrade, database migration or permission change is authorized until automated and manual acceptance gates pass. See [`docs/architecture/REPORTING_ENGINE_EVALUATION.md`](docs/architecture/REPORTING_ENGINE_EVALUATION.md). |
| HANDOFF base for this package | Exact EMS-0036 revision 36 embedded as `.ems-handoff-base.md`; SHA-256 is declared in `.ems-update-manifest.json`. The Protocol v3 three-way strategy updates this root document from the exact current base. |
| EMS-0037 target | Sequence 37 · HANDOFF revision 37 · backend build marker remains 20 · no application logic, schema, permission or workflow changes. Adds a competitive capability roadmap and brings the operating handoff forward to the verified EMS-0036 baseline · `requires_database:false`. |

The EMS-0036 apply commit `832d113e6750d20c195a044d9f253a6b950e1b72` is the immutable source base for EMS-0037. Its parent/upload commit is `3820798159e21382c72475cbc8f42d51858cb632`; do not use the parent as the source base. Protocol v3 derives ordinary target-file base hashes from the full EMS-0036 apply SHA; omit manually copied `base_sha256` values for ordinary files.

The EMS-0036 source receipt records candidate preflight as passed and no database upgrade. Candidate preflight, post-publication CI, Vercel deployment and live `/api/version` remain distinct evidence. The current project registry has release sequence 36 and HANDOFF revision 36; EMS-0037 must advance both to 37 through `project_registry.mode=merge_current`.

The current supporting documentation has stale status snapshots: `PROJECT_MAP.md` still describes EMS-0035 as current, `docs/architecture/SOURCE_INVENTORY.md` starts from EMS-0034, `docs/README.md` describes EMS-0033, and `docs/roadmap/ROADMAP.md` describes EMS-0034/EMS-0035 as current/next. The architecture target document and EMS-0031 generated audit are older design/audit snapshots. These are not version authorities; root `version.json`, `.ems-project.json`, the exact applied commit and release receipt control. A later isolated docs pass should reconcile the maps and inventory against the current tree rather than silently treating those historical notes as current.

COMMON BASE VERSION (for comparison)
| Verified `main` HEAD / apply commit | `1c4c944e456190aa3a08b47849719bde0aecf595` — “Apply EMS-0035 (validated EMS update)”; parent `a2f5eeea5525d070167131c4b2dd802bf85b5b4a`. Verified from the GitHub commit metadata JSON and the parent link. |
| Applied application version | **EMS-0035** · sequence 35 · backend build marker 20. Root `version.json` is the sole application-version authority for every company on the shared deployment. |
| EMS-0035 source base | `8b0be38eab8c0187b3d9a3d101936949ef9ecce9` — applied EMS-0034 commit. |
| EMS-0035 package / receipt | `releases/EMS-0035/deployment-receipt.json`; archive SHA-256 `4a17775580715f3e4351342dae5cd879a72a5d75ad5deb1ef018fd75c882bd62`; state `applied`; `requires_database:false`. |
| EMS-0035 candidate preflight | Receipt records successful backend/PostgreSQL 16 + PostGIS tests, web tests and production build. EMS-0035 adds the isolated NextReport candidate POC only; no production reporting-engine dependency or React upgrade was added. |
| Post-publication EMS CI | EMS CI #105 completed successfully on the exact EMS-0035 apply commit `1c4c944e456190aa3a08b47849719bde0aecf595`; backend/PostGIS tests and web tests/build ran. |
| NextReport POC evidence | Update and set up #106 completed successfully and published EMS-0035. The public run summary does not expose the POC&#x27;s detailed per-gate report, so do **not** treat the short run duration or receipt as proof that NextReport passed its full acceptance gates. NextReport remains candidate-only; inspect the actual POC summary before any adoption decision. |
| Latest application-source static audit | [`docs/architecture/audits/EMS-0031-reference-audit.md`](docs/architecture/audits/EMS-0031-reference-audit.md): 173 files, 101 source modules, 104 dependency files, 196 resolved static dependencies, 0 unresolved imports and 0 broken local Markdown links. EMS-0032 through EMS-0035 did not change the backend route architecture; EMS-0035 adds a candidate-only experiment and backend preflight script. |
| Vercel / live `/api/version` | Not independently verified after EMS-0035. The shared-version rule remains: every company uses the same application version built from root `version.json` on `main`; never use the abandoned historical version selector. |
| NextReport decision | Candidate-only POC, pinned to upstream commit `fb79bb5c9d4fd07548cf40ff43f49e4fa2517258`. No EMS production dependency, React upgrade, database migration or permission change is authorized. Critical failure means stop and evaluate another open-source engine or a separate EMS-owned reporting-engine repository. See [`docs/architecture/REPORTING_ENGINE_EVALUATION.md`](docs/architecture/REPORTING_ENGINE_EVALUATION.md). |
| HANDOFF base for this package | Exact current EMS-0035 revision 35 embedded as `.ems-handoff-base.md`, SHA-256 `e5bff7fa4d4007daa4e6a96ab87a8c556c7e800eaa92f0136e3b08e8bfde5426`. The Protocol v3 `clean-replace-with-backup` strategy preserves the exact prior document at `releases/EMS-0036/HANDOFF-BEFORE-CLEANUP.md` while replacing the stale EMS-0034/EMS-0035 snapshot. |
| EMS-0036 target | Sequence 36 · HANDOFF revision 36 · backend build marker remains 20 · move the Dispatch freshness status from a fixed viewport overlay into the Dispatch header controls; add regression coverage for delayed mount, header replacement, route exit and non-fixed placement · `requires_database:false`. |
The EMS-0035 apply commit `1c4c944e456190aa3a08b47849719bde0aecf595` is the immutable source base for EMS-0036. The parent/upload commit is `a2f5eeea5525d070167131c4b2dd802bf85b5b4a`; do not use it as the EMS-0036 source base. Protocol v3 derives ordinary target-file base hashes from the EMS-0035 apply commit; omit manually copied `base_sha256` values for ordinary files.
The embedded HANDOFF bytes above are the exact current revision-35 document and are used for the documented clean-replacement/backup strategy.
Canonical route implementations now live under `backend/routes/` for Incidents, Fleet, Schedule, Units, Compliance, Facilities and Inspections. The EMS-0031 move retains `backend/backend_routes_inspections.js` as a compatibility re-export. The established server mount order remains QA → Inspections → Facilities → Schedule.
EMS-0036 does not change backend routes, request handling, reliability calculations or fetch instrumentation; it changes only the placement of the existing Dispatch freshness status in the web UI.
</pre>
</details>
## 2. Audit baseline and manual findings
<details>
<summary>Concurrent HANDOFF edits retained — EMS-0037 (overlap 3)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
The latest published static audit is [`docs/architecture/audits/EMS-0031-reference-audit.md`](docs/architecture/audits/EMS-0031-reference-audit.md), generated from the exact EMS-0031 candidate tree during hosted preflight. It reports 173 files, 101 source modules, 104 dependency files, 196 resolved static relative dependencies, 0 unresolved imports, 157 Markdown links and 0 unresolved local Markdown links. These are static EMS-0031 snapshot counts, not a guarantee that every computed/runtime reference or browser behavior was traced.

The scanner distinguishes production runtime, package/operations entrypoints and automated tests. It follows configured static JS/JSX imports, literal dynamic imports and `require`, CSS/SCSS `@import`, configured test roots, direct `node` package scripts and workflow entrypoints. It does not trace every computed/runtime reference, generated path, framework convention, remote integration or browser behavior. EMS-0029 reconciled the roadmap, source inventory, target architecture and docs index with the Compliance route migration; EMS-0030 updated those records for Facilities; EMS-0031 completed the Inspections path migration and published the matching static audit. EMS-0032 reconciled current-state documentation and release metadata; it did not change application code. EMS-0033 clarifies the single-main-version policy and marks the historical manual version selector as abandoned/dormant without changing workflows or application behavior. EMS-0034 records the gated NextReport candidate decision. EMS-0035 adds a candidate-only proof-of-concept runner under `experiments/nextreport-poc/` and a guarded `test:nextreport-poc` script in `backend/package.json`; it runs only after the full backend suite during the EMS-0035 upload candidate preflight and does not add an EMS runtime dependency or change production behavior. EMS-0036 moves the Dispatch freshness indicator from a fixed viewport overlay into the Dispatch header controls using a React portal; it adds focused web regression tests and no backend/data/permission changes.

INCOMING RELEASE VERSION EMS-0037 (preserved)
The competitive capability target and staged acceptance model are maintained separately in [`docs/product/COMPETITIVE_CAPABILITY_ROADMAP.md`](docs/product/COMPETITIVE_CAPABILITY_ROADMAP.md); it is a forward-looking product plan, not evidence that those capabilities are complete.
The latest published static audit is [`docs/architecture/audits/EMS-0031-reference-audit.md`](docs/architecture/audits/EMS-0031-reference-audit.md), generated from the exact EMS-0031 candidate tree during hosted preflight. It reports 173 files, 101 source modules, 104 dependency files, 196 resolved static relative dependencies, 0 unresolved imports, 157 Markdown links and 0 unresolved local Markdown links.
These are static EMS-0031 snapshot counts, not a guarantee that every computed/runtime reference or browser behavior was traced.
The scanner distinguishes production runtime, package/operations entrypoints and automated tests. It follows configured static JS/JSX imports, literal dynamic imports and `require`, CSS/SCSS `@import`, configured test roots, direct `node` package scripts and workflow entrypoints. It does not trace every computed/runtime reference, generated path, framework convention, remote integration or browser behavior.
EMS-0029 reconciled the roadmap, source inventory, target architecture and docs index with the Compliance route migration; EMS-0030 updated those records for Facilities; EMS-0031 completed the Inspections path migration and published the matching static audit. EMS-0032 reconciled current-state documentation and release metadata; it did not change application code.
EMS-0033 clarifies the single-main-version policy and marks the historical manual version selector as abandoned/dormant without changing workflows or application behavior. EMS-0034 records the gated NextReport candidate decision.
EMS-0035 adds a candidate-only proof-of-concept runner under `experiments/nextreport-poc/` and a guarded `test:nextreport-poc` script in `backend/package.json`; it runs only after the full backend suite during the EMS-0035 upload candidate preflight and does not add an EMS runtime dependency or change production behavior.
EMS-0036 moves the Dispatch freshness indicator from a fixed viewport overlay into the Dispatch header controls using a React portal; it adds focused web regression tests and no backend/data/permission changes.

COMMON BASE VERSION (for comparison)
The latest published static audit is [`docs/architecture/audits/EMS-0031-reference-audit.md`](docs/architecture/audits/EMS-0031-reference-audit.md), generated from the exact EMS-0031 candidate tree during hosted preflight. It reports 173 files, 101 source modules, 104 dependency files, 196 resolved static relative dependencies, 0 unresolved imports, 157 Markdown links and 0 unresolved local Markdown links.
These are static EMS-0031 snapshot counts, not a guarantee that every computed/runtime reference or browser behavior was traced.
The scanner distinguishes production runtime, package/operations entrypoints and automated tests. It follows configured static JS/JSX imports, literal dynamic imports and `require`, CSS/SCSS `@import`, configured test roots, direct `node` package scripts and workflow entrypoints. It does not trace every computed/runtime reference, generated path, framework convention, remote integration or browser behavior.
EMS-0029 reconciled the roadmap, source inventory, target architecture and docs index with the Compliance route migration; EMS-0030 updated those records for Facilities; EMS-0031 completed the Inspections path migration and published the matching static audit. EMS-0032 reconciled current-state documentation and release metadata; it did not change application code.
EMS-0033 clarifies the single-main-version policy and marks the historical manual version selector as abandoned/dormant without changing workflows or application behavior. EMS-0034 records the gated NextReport candidate decision.
EMS-0035 adds a candidate-only proof-of-concept runner under `experiments/nextreport-poc/` and a guarded `test:nextreport-poc` script in `backend/package.json`; it runs only after the full backend suite during the EMS-0035 upload candidate preflight and does not add an EMS runtime dependency or change production behavior.
EMS-0036 moves the Dispatch freshness indicator from a fixed viewport overlay into the Dispatch header controls using a React portal; it adds focused web regression tests and no backend/data/permission changes.
</pre>
</details>
Preserve these manual findings:

- `backend/api-client.js` is imported by backend tests. `backend/migrate.js` is both an operational package-script entrypoint and a backend-test dependency. Neither is unused.
- `backend/scripts/dev_token.js` is a local-only development/testing JWT utility. Retain it pending a separate review; never run it in production or commit private keys.
- The canonical Units router at `backend/routes/units.routes.js` is a production route mounted by `backend/server.js` after `locationRoutes` and before `complianceRoutes`. It lists active units with live coordinates, assigned crew and attached fleet-vehicle status, and handles unit-status transitions/history/events/overrides.
- The canonical Units route imports `withTenant`, `requireAuth`, `broadcastUnitStatusChange`, and dispatch transition/audit helpers from sibling backend modules. Its prior flat path remains a compatibility re-export.
- Existing `backend/tests/dispatch-lifecycle.test.js` covers the unit status lifecycle, allowed/denied transitions, assignment races, event/history behavior, crew-only-own-unit restrictions, override restrictions and return-to-service crew requirements. `backend/tests/api-client.test.js` covers the `/units` response shape, including an empty crew array for an unstaffed unit. EMS-0027 adds a module-identity and server-registration-order test; it does not replace those functional tests.
- Backend integration tests use a disposable PostgreSQL 16 + PostGIS database and can drop/recreate `public`. Never point them at production, staging-with-data or another valuable database.
- The Compliance `/pcr-review` endpoint is a read-only GET guarded by `requireAuth` and `requireRole("qa_qi", "compliance_officer", "read_only_auditor")`. It reads through `withTenant(req.user.tenantId)` and calls `auditView` for the patient-care-record list. It does not approve or flag charts. EMS-0028 aggregates `pcr_completeness_check(p.pcr_id)` once per pending PCR with a `LEFT JOIN LATERAL`, preserving the `passed`, `total` and `failed` response fields. This query optimization does not change authorization, tenant context, audit behavior or route registration.
- The Compliance implementation now lives at `backend/routes/compliance.routes.js`; the old `backend/backend_routes_compliance.js` path is a one-line compatibility re-export. EMS-0029 changes only the module path and import. Its three endpoint contracts, PCR read-only reviewer roles, `withTenant` scope and `auditView` call remain unchanged.
- The Facilities router provides authenticated tenant-scoped facility reads and supervisor/IT-admin create/update operations. Preserve `withTenant(req.user.tenantId)` on every facilities database access, the `FACILITY_TYPES` contract, active/all filtering and bounded pagination, geocoding behavior, coordinate handling, duplicate conflict/404 responses and existing response fields. EMS-0030 changes only the module path and retains the prior path as a compatibility re-export.
- The Inspections router exposes authenticated checklist and unit-check status reads, supervisor/IT-admin checklist editing/import and periodic vehicle inspections, and current-crew/clinical-role-gated vehicle/BLS/ALS checks. Preserve `router.use(requireAuth)`, `ADMIN = requireRole("supervisor", "it_admin")`, all existing unit/driver/clinical checks, every `withTenant(req.user.tenantId)` boundary, SQL, table writes and response fields. EMS-0031 changes only the module path; its mount remains after QA and before Facilities.
- Compatibility aliases for Incidents, Fleet, Schedule, Units and Compliance are one-line re-exports, not duplicate business logic. EMS-0030 added Facilities to that set; EMS-0031 adds Inspections. Keep all aliases until manual dynamic/runtime-reference review and regression tests justify a separate checksum-verified deletion release.

## 3. Architecture and safety invariants

- Maintain one active application tree. `backend/` and `web/` are the application roots; `releases/` stores manifests, receipts, audit evidence and narrowly justified backups; `uploads/` is the single pending ZIP inbox.
- Keep `backend/server.js` and `web/src/main.jsx` as stable composition roots while modules are migrated behind them incrementally.
- PostgreSQL remains authoritative for agency data. Preserve restricted runtime roles, row-level security, server-derived tenant/user context, MFA/session controls, audit integrity, immutable incident history and mutual-aid privacy.
- Never trust client-supplied tenant or user IDs as authorization context. Frontend visibility is not authorization.
- Do not change dispatch permissions, clinical access, authentication, account lifecycle or tenant isolation under unrelated structural work. Permission changes remain deferred.
- Routine structure and documentation releases declare `requires_database:false`. DDL requires explicit manifest declaration, disposable upgrade testing and separate owner approval.
- Preserve unit status transition rules, row locking, tenant-scoped `withTenant`, crew-only-own-unit checks, supervisor/dispatcher override checks, reason validation, status history, incident events and metadata-only status broadcasts.
- Preserve Compliance PCR Review as a read-only, authenticated, tenant-scoped and audited listing. Its reviewer role gate remains `qa_qi`, `compliance_officer` or `read_only_auditor`; do not add approval/flagging writes or widen access during structural route migration.
- Realtime remains a metadata-only invalidation hint; authenticated REST/database reads and reconciliation remain authoritative.
- Use invented/demo data only. EMS is not approved for real patient or staff information.

## 4. Architecture and migration state

The intended destination and route boundaries are in [`docs/architecture/TARGET_ARCHITECTURE.md`](docs/architecture/TARGET_ARCHITECTURE.md). `backend/routes/` contains canonical Incidents, Fleet, Schedule, Units, Compliance, Facilities and Inspections modules. Other route domains remain at their current paths until reviewed individually.

- EMS-0021 published the cleaned documentation foundation and target architecture; EMS CI #82 passed on its exact apply commit.
- EMS-0022 added incident API regression coverage; hosted preflight and EMS CI #83 passed.
- EMS-0023 moved Incidents to `backend/routes/incidents.routes.js`; EMS CI #84 passed on exact apply commit `025bb848fbe19710df1484b1f3730025172b8ea1`.
- EMS-0024 moved Fleet to `backend/routes/fleet.routes.js`; EMS CI #85 passed on exact apply commit `0bc31890718825d5465cdc2c5fb5f4996c0fd9ae`.
- EMS-0025 added Schedule API regression coverage. The corrected fixture keeps login `users.user_id` distinct from generated `crew_members.crew_member_id`; hosted preflight and EMS CI #88 passed on exact apply commit `1db3832a162fae8f80326669e475488bfe0d5c6d`.
- EMS-0026 published the Schedule route migration to `backend/routes/schedule.routes.js`; candidate preflight and EMS CI #89 passed on exact apply commit `46fc4f4c4b11c178f472efd5d9687b341619f25b`.
- EMS-0027 published the Units route-path migration to `backend/routes/units.routes.js`, retaining the previous flat path as a compatibility re-export and preserving the server mount position. Its hosted candidate preflight passed backend/PostGIS, web tests and production build; the deployment receipt and EMS-0027 static audit remain immutable evidence.
- EMS-0028 optimized the existing read-only Compliance PCR Review query using a lateral aggregate and added a source-contract regression test. Its hosted candidate preflight passed and the source release was published; EMS-0029 carried forward the resulting implementation.
- EMS-0029 moved the unchanged Compliance router implementation into `backend/routes/compliance.routes.js`, preserved the legacy path as a one-line re-export, and retained server mount order. Its corrected hosted preflight passed, and the generated audit reports 165 files, 190 resolved relative dependencies and no unresolved imports/local links. The owner-supplied manual EMS CI #98 log checked out `abb608d1389719f804b8ed8af7a28c0af2434e69` (the EMS-0029 apply commit and EMS-0030 package base): 126/126 backend tests, 120 web tests across 7 files and production build passed. Because the event was `workflow_dispatch`, this proves those tests passed on the EMS-0029 source, not that an automatic `workflow_run` started after EMS-0030 publication or that EMS-0030 itself was tested.
- EMS-0030 moved the existing Facilities router implementation into `backend/routes/facilities.routes.js`, retained the former path as a self-identifying compatibility re-export, and preserved the mount after Inspections and before Schedule. It was applied at `e6ef32c93827c65a7465ac4358dbf81fc43b6b8d`; its receipt records successful backend/PostgreSQL 16 + PostGIS, web-test and production-build candidate preflight. The generated EMS-0030 audit reports 169 files, 99 source modules, 193 resolved dependencies and no unresolved imports or local Markdown links. No endpoint, SQL, role, tenant, audit or schema behavior changed; no database migration.
- EMS-0031 moved the existing Inspections router to `backend/routes/inspections.routes.js`, retained `backend/backend_routes_inspections.js` as a compatibility re-export, and preserved QA → Inspections → Facilities → Schedule registration order. Its corrected package was based on `e6ef32c93827c65a7465ac4358dbf81fc43b6b8d`, applied at `1d3d4948cb667471fa0240bb6b199a8b07e63415`, and declared no database upgrade or endpoint/SQL/role/tenant/schema behavior change.
- EMS-0031 candidate preflight passed backend/PostgreSQL 16 + PostGIS tests, web tests and production build. Its generated static audit reports 173 files, 101 source modules, 104 dependency files, 196 resolved dependencies, 0 unresolved imports and 0 broken local Markdown links.
- EMS CI #101 passed on exact apply commit `1d3d4948cb667471fa0240bb6b199a8b07e63415` via the automatic `workflow_run` trigger. The run completed backend/PostgreSQL 16 + PostGIS tests and web tests/production build. This verifies post-publication CI, not Vercel deployment.
- Vercel deployment and live `/api/version` after EMS-0031 remain unverified and must be checked as a separate deployment gate.
<details>
<summary>Concurrent HANDOFF edits retained — EMS-0037 (overlap 4)</summary>

<pre>
CURRENT MAIN VERSION (preserved)


INCOMING RELEASE VERSION EMS-0037 (preserved)
- EMS-0032 and EMS-0033 are documentation/registry releases. EMS-0033 documented the one-shared-version rule and kept the abandoned historical version selector dormant.
- EMS-0034 recorded the gated NextReport Report Studio evaluation; it did not add a production reporting dependency.
- EMS-0035 added the isolated NextReport proof-of-concept runner and guarded candidate-only backend script. Its public workflow summary does not expose the detailed per-gate report; no adoption decision is authorized from a green upload alone.
- EMS-0036 moved the Dispatch freshness indicator from a fixed viewport overlay into the Dispatch header using a React portal and added focused layout regression tests. It changed no backend routes, database objects, roles or permissions. Its receipt records successful backend/PostGIS, web-test and production-build candidate preflight.
- EMS CI #110 was reported successful on the exact EMS-0036 apply commit `832d113e6750d20c195a044d9f253a6b950e1b72`; re-check the exact Actions run when using this fact for a later release.
</pre>
</details>
## 5. Known technical debt and deferred decisions

- **Report engine candidate:** NextReport remains candidate-only, pinned to upstream commit `fb79bb5c9d4fd07548cf40ff43f49e4fa2517258`. EMS-0035 runs an isolated hosted POC with invented data during its upload candidate preflight. A successful automated run is not production approval; manual drag/drop, keyboard, accessibility, desktop/tablet/phone, licensing and operational gates remain. See [`docs/architecture/REPORTING_ENGINE_EVALUATION.md`](docs/architecture/REPORTING_ENGINE_EVALUATION.md). Do not add a production dependency until every critical gate passes.
- If NextReport fails a critical gate, stop; evaluate another open-source engine or build an EMS-owned engine in a separate repository with independent tests/CI/versioning, then integrate through a stable package/API. Do not force a failed candidate into EMS.
- Report templates must never access PostgreSQL directly. Any future data explorer/SQL studio must use a server-side, tenant-scoped, read-only and permission-filtered data gateway; no arbitrary browser SQL, DDL, writes or script execution. Use invented data only.

- Compatibility aliases remain for Incidents, Fleet, Schedule, Units, Compliance, Facilities and Inspections (after EMS-0031 applies). Do not remove any alias based solely on static scanner output; use a separate manual runtime-reference review and exact checksum-verified deletion declaration.
- `backend/scripts/dev_token.js` remains local-only pending separate review.
- The former Platform Release Manager version selector and `.github/workflows/deploy-release.yml` are abandoned/dormant. Do not use them to select historical versions or deploy a per-company release. Their source and workflow remain in place pending a separate dependency/configuration review and an explicitly scoped retirement decision.
- The current production source is intended to be the one shared application version from `main`; the Vercel Git integration/production-branch setting is external configuration and has not been independently verified. Confirm the deployed source commit and live `/api/version` observationally; do not invoke the abandoned version selector.
- Browser `localStorage` session storage, the unapproved final dispatch permission matrix, incomplete clinical encryption/key management and ePCR workflow gaps, audit anchoring/coverage, and lack of independent security/operational readiness review remain open. Do not represent EMS as ready for real patient/staff data.
- Keep future route migrations, frontend organization, database structures, permission changes, authentication, clinical workflow changes and realtime changes isolated from one another. The automatic post-updater CI trigger is verified by EMS CI #101 on the exact EMS-0031 apply commit; do not reopen that workflow without a separate failure or requirement.

## 6. Verification and delivery evidence

Record only commands actually executed and observed results. Keep these gates separate. EMS-0037 is a documentation/product-roadmap increment; the package-preparation checks cover archive integrity and manifest/payload consistency. The hosted Protocol v3 candidate workflow remains responsible for the repository candidate preflight after upload; no backend or browser test result is claimed here.

1. Local package construction and archive/manifest/hash checks.
2. Protocol v3 candidate preflight: backend PostgreSQL 16 + PostGIS suite, web tests and production build.
3. Source publication and deployment receipt.
4. Post-publication EMS CI on the exact apply commit.
5. Vercel deployment and live `/api/version` confirmation.
6. Owner/browser acceptance on desktop and phone.

EMS-0031 is applied at exact source commit `1d3d4948cb667471fa0240bb6b199a8b07e63415`. Its `releases/EMS-0031/deployment-receipt.json` records the corrected archive SHA-256 `d539782b4fe24cd55a61ddbca7b5394a5235cacdd488d3160ed49c6454118c8c`, source base `e6ef32c93827c65a7465ac4358dbf81fc43b6b8d`, no database upgrade, and successful candidate backend/PostgreSQL 16 + PostGIS tests, web tests and production build. The generated EMS-0031 static audit reports 173 files, 101 source modules, 104 dependency files, 196 resolved static dependencies, 0 unresolved imports and 0 broken local Markdown links. EMS CI #101 ([run](https://github.com/n0nam3-bot/EMS/actions/runs/48452344238)) passed on the exact EMS-0031 apply commit through `workflow_run`, completing backend/PostGIS and web tests/build. Vercel deployment, live `/api/version` and owner/browser acceptance remain separate, unverified gates. EMS-0032 is applied at exact source commit `5d63e497c1eb57731e0c5d4b1622bf390484790d`. Its receipt records archive SHA-256 `d999cfb059b2cd89e52815aba669cb1f63f4d649da325db846bfed706c83eb0a`, source base `1d3d4948cb667471fa0240bb6b199a8b07e63415`, no database upgrade, and successful candidate backend/PostgreSQL 16 + PostGIS tests, web tests and production build. Post-publication EMS CI for EMS-0032 has not been independently confirmed in this review. Vercel Production deployment, the actual deployed source commit, live `/api/version` and owner/browser acceptance remain unverified.

EMS-0034 is applied at exact source commit `8b0be38eab8c0187b3d9a3d101936949ef9ecce9`. Its `releases/EMS-0034/deployment-receipt.json` records archive SHA-256 `d38d73e3b3647ce4b02752fec7d77cf8ff6fb24168c669904ab2bd932b130de2`, source base `45b5041e86ffacd7e3a6ff66764f428bbef6cb9a`, no database upgrade and successful backend/PostgreSQL 16 + PostGIS tests, web tests and production build. EMS-0034 changed documentation and release metadata only; no NextReport production dependency was added. Post-publication EMS CI and live Vercel `/api/version` remain independently unverified.

EMS-0033 is applied at exact source commit `45b5041e86ffacd7e3a6ff66764f428bbef6cb9a` (parent `d7b5115b59d4b7b71d4cf175ab1829cdcab2a034`). Its `releases/EMS-0033/deployment-receipt.json` records archive SHA-256 `329632d0483c0b073da0d6754c4418967de726599fdfe5c858db6a73ceff8b84`, source base `5d63e497c1eb57731e0c5d4b1622bf390484790d`, no database upgrade and successful candidate backend/PostgreSQL 16 + PostGIS tests, web tests and production build. Post-publication EMS CI, Vercel Production and live `/api/version` remain unverified in this review.

## 7. Reproducible project checks

From the repository root, run the Inspections migration checks and repository-wide checks:

```bash
node --check backend/routes/inspections.routes.js
node --check backend/backend_routes_inspections.js
node --check backend/server.js
node --test backend/tests/inspections-router-module-location.test.js
node --test backend/tests/repository-entrypoint-audit.test.js
npm --prefix backend run test:nextreport-poc  # safely skips except in the exact EMS-0035 upload candidate preflight
node scripts/check-project-map.mjs
node scripts/check-repository-references.mjs
```

Backend integration tests require an empty disposable PostgreSQL 16 + PostGIS database. The suite may drop the `public` schema and reset the test runtime-role password. Never use production or any database containing valuable data:

```bash
cd backend
npm ci --no-audit --no-fund
TEST_DATABASE_URL="postgres://<test-owner>:<test-password>@localhost:5432/<empty-disposable-db>" npm test
```

Frontend checks:

```bash
cd web
npm ci --no-audit --no-fund
npm test
npm run build
```

## 8. Mobile owner release procedure

For a normal release, upload exactly one schema-v3 ZIP named `EMS-####-<lowercase-title-slug>.zip` directly into `uploads/` using GitHub's web interface on a phone and commit to `main`. Do not extract it, upload inner files individually, use local Git, use a root `ems-update.zip` or manually click **Run workflow**. A normal `uploads/` commit triggers Protocol v3 automatically. Exactly one pending ZIP is allowed.

Never include `.github/workflows/` in an ordinary package. Never weaken base-commit ancestry, changed-target hashes, archive-membership, registry merge, HANDOFF or database-approval guards to force a release.
<details>
<summary>Concurrent HANDOFF edits retained — EMS-0037 (overlap 5)</summary>

<pre>
CURRENT MAIN VERSION (preserved)
## 9. Next action

EMS-0036 corrects the Dispatch freshness status placement. The prior component rendered a `position: fixed` overlay at the viewport bottom-right, obscuring content such as the unit board. The new implementation portals the existing status into the Dispatch header controls (`.dispatch-root &gt; div:nth-of-type(1) &gt; div:nth-of-type(2)`) and relies on that row&#x27;s existing flex-wrap behavior. It remains visible only on Dispatch, preserves live/syncing/stale/error states, last-sync detail and pending-action count, and follows delayed header mount/replacement without covering the work area.

The new `web/src/__tests__/dispatch-reliability-layout.test.jsx` checks header placement, no fixed positioning, delayed console mounting, header replacement and removal when leaving Dispatch. The first EMS-0036 candidate reached the web test stage but failed two assertions: pending writes were labeled `Dispatch data live`, and the remount test retained a stale pre-portal DOM reference. The replacement keeps fresh reads with outstanding writes in `Live data syncing`, then returns to `Dispatch data live` after writes settle; the remount test queries the current portal node after React changes its target. The next candidate passed 127/128 web tests; its remaining failure was a contradictory layout-test assertion: that fixture deliberately contains `pendingActions: 2` but expected the settled `Dispatch data live` label. The component correctly displayed `Live data syncing` and `Saving 2…`. The layout assertion now expects syncing, while the separate zero-pending test verifies the settled live label. This corrects the test to match its data fixture; it does not weaken application behavior. The replacement candidate must pass the full backend/PostGIS suite, all web tests and production build. After publication, visually inspect desktop and phone layouts in both themes, especially narrow widths and long sync/error messages. Automated DOM tests do not replace visual acceptance.

NextReport remains a separate candidate evaluation. EMS-0035 is published and its normal preflight/CI succeeded, but the available public summary does not expose the POC&#x27;s per-gate report. Do not adopt NextReport or add production dependencies until the actual upstream build/test, package-distribution, React 18 embedding, HTML/PDF, performance, mobile and manual designer acceptance evidence is reviewed. If a critical gate fails, switch to another open-source candidate or develop an EMS-owned engine in a separate repository.
All companies continue using the one shared application version from root `version.json` on `main`. The old per-version selector/deployment path remains abandoned. Use invented data only; no real patient, staff, billing or agency data is authorized by this experiment.

INCOMING RELEASE VERSION EMS-0037 (preserved)
## 9. Product direction and next action
EMS is being developed as a connected end-to-end EMS operations platform intended to compete across the capability areas offered by ESO, ImageTrend and Traumasoft. The goal is complete workflows, operational reliability and safe data handling—not a larger menu of disconnected screens. The capability baseline, competitor evidence links, target workflows and acceptance gates are documented in [`docs/product/COMPETITIVE_CAPABILITY_ROADMAP.md`](docs/product/COMPETITIVE_CAPABILITY_ROADMAP.md).

The next functional slice should close the existing R18 staffing and driver-eligibility acceptance gap: personnel records must show the assigned unit, the person&#x27;s current role on that unit and the current vehicle, while driver eligibility is an employee-level qualification attribute rather than an unrestricted crew/seat editor. Verify that dispatch/crew assignment respects eligibility, preserve existing role and tenant boundaries, and add backend/API/UI regression tests. Keep this isolated from theme work, ePCR expansion, permissions redesign and database restructuring.

R17 Light/Dark visual acceptance also remains open: Team, OPS, Schedule, map keys, date/time pickers, selected states and dialogs need desktop and phone review in both themes. Report Studio remains gated by the actual NextReport POC report and manual designer acceptance. No production dependency or real patient/staff data is authorized by this roadmap increment.

EMS-0037 changes documentation/version metadata only; it does not claim that the competitive capabilities in the roadmap are already implemented. The existing Protocol v3 `uploads/` trigger remains the sole normal-release delivery path. Use invented/demo data only.

COMMON BASE VERSION (for comparison)
## 9. Next action
EMS-0036 corrects the Dispatch freshness status placement. The prior component rendered a `position: fixed` overlay at the viewport bottom-right, obscuring content such as the unit board. The new implementation portals the existing status into the Dispatch header controls (`.dispatch-root &gt; div:nth-of-type(1) &gt; div:nth-of-type(2)`) and relies on that row&#x27;s existing flex-wrap behavior.
It remains visible only on Dispatch, preserves live/syncing/stale/error states, last-sync detail and pending-action count, and follows delayed header mount/replacement without covering the work area.
The new `web/src/__tests__/dispatch-reliability-layout.test.jsx` checks header placement, no fixed positioning, delayed console mounting, header replacement and removal when leaving Dispatch. The first EMS-0036 candidate reached the web test stage but failed two assertions: pending writes were labeled `Dispatch data live`, and the remount test retained a stale pre-portal DOM reference.
The replacement keeps fresh reads with outstanding writes in `Live data syncing`, then returns to `Dispatch data live` after writes settle; the remount test queries the current portal node after React changes its target. The next candidate passed 127/128 web tests; its remaining failure was a contradictory layout-test assertion: that fixture deliberately contains `pendingActions: 2` but expected the settled `Dispatch data live` label. The component correctly displayed `Live data syncing` and `Saving 2…`.
The layout assertion now expects syncing, while the separate zero-pending test verifies the settled live label. This corrects the test to match its data fixture; it does not weaken application behavior. The replacement candidate must pass the full backend/PostGIS suite, all web tests and production build. After publication, visually inspect desktop and phone layouts in both themes, especially narrow widths and long sync/error messages. Automated DOM tests do not replace visual acceptance.
NextReport remains a separate candidate evaluation. EMS-0035 is published and its normal preflight/CI succeeded, but the available public summary does not expose the POC&#x27;s per-gate report. Do not adopt NextReport or add production dependencies until the actual upstream build/test, package-distribution, React 18 embedding, HTML/PDF, performance, mobile and manual designer acceptance evidence is reviewed.
If a critical gate fails, switch to another open-source candidate or develop an EMS-owned engine in a separate repository.
All companies continue using the one shared application version from root `version.json` on `main`. The old per-version selector/deployment path remains abandoned. Use invented data only; no real patient, staff, billing or agency data is authorized by this experiment.
</pre>
</details>

<!-- EMS-HANDOFF-RECONCILIATION:START -->
### HANDOFF merge reconciliation (automatically maintained)

The updater preserved 5 overlapping edit block(s) for **EMS-0037**. Each collapsible block retains the current `main` wording, the incoming release wording, and the common base where available. Nothing was silently discarded. Review these blocks when next editing the affected section; do not remove either version without reconciling it.
<!-- EMS-HANDOFF-RECONCILIATION:END -->
