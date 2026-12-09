# EMS — AI Engineering Rules

Read `HANDOFF.md` completely, then `PROJECT_MAP.md`, `AGENTS.md` and `docs/architecture/INVARIANTS.md`. The live public `main` branch and its current full SHA are the source of truth.

## Source retrieval and change control

1. Resolve and record the full 40-character `main` SHA before editing. Follow the retrieval fallback ladder in `HANDOFF.md` §0.1. A failed Git clone does not justify asking the owner for a repository ZIP, using a plug-in or asking the owner to run local Git.
2. Read every complete file to be changed at that exact SHA. Compare current content and intervening commits; preserve unrelated work. Never build a full-file replacement from search snippets or stale chat content.
3. Use repository-relative paths from `PROJECT_MAP.md`. Run `node scripts/check-project-map.mjs` after changing a path map. The checker and backend test must fail closed for missing or unsafe paths.
4. Keep one active application source tree on `main`. Do not create copies such as `versions/EMS-####/` or runnable prior-release trees. `releases/EMS-####/` is metadata/evidence only.
5. Every delivery updates root `HANDOFF.md` with exact source SHA, files, base/payload hashes, decisions, DDL, reproducible commands, observed results, unrun checks, evidence and next step.

## Version and release rules

1. Root `version.json` is the sole application-version authority: `version` (`EMS-####`), matching integer `sequence`, and the independent positive `backend_build` marker.
2. `backend/backend_version.js` imports and validates that JSON. `GET /api/version`, the company About EMS view, the platform version panel and the Release Manager must report the same running application version.
3. `.ems-project.json` is the Protocol-v3 project/release/HANDOFF registry, not a competing application-version source. Update it only through manifest `project_registry.mode: merge_current`; never delete it or replace its runtime receipt/history with a partial snapshot.
4. A Protocol-v3 archive is named `EMS-####-<lowercase-title-slug>.zip` and goes directly in `uploads/`. Its manifest release ID/sequence, filename, root `version.json`, backend API and generated receipt must agree. Do not reuse an applied sequence or infer a new release number from a filename.
5. Normal upload commits automatically invoke the installed updater. Do not instruct the owner to unzip files, use root `ems-update.zip`, or click **Run workflow** for a normal release. Manual dispatch is limited to an exact pending-path retry or the explicit approval of a manifest-declared DDL migration.
6. Never include `.github/workflows/` changes in a routine update ZIP. Protected workflow changes require their own reviewed GitHub web-editor instructions.
7. Preserve the existing platform Release Manager and protected production deployment workflow. Source publication, post-publication CI, Vercel deployment, live `/api/version` confirmation and owner acceptance are separate evidence states.
8. Do not bump `backend_build` for documentation-only, test-only or CI-only changes. Do not claim candidate preflight/CI/deployment before observing its result.

## EMS safety invariants

1. PostgreSQL is authoritative for dispatch and clinical state. Tenant isolation depends on restricted database runtime roles and row-level security, not frontend filtering.
2. Tenant and user identity come from authenticated server-side session/database state, never a request-supplied tenant ID.
3. Never add patient/staff information, credentials, private keys, tokens, environment values, production database exports or confidential company data to source, ZIPs, logs, docs, screenshots or release metadata. Use invented data.
4. A tenant-owned table requires RLS, correct tenant policies, least-privilege grants/revokes, idempotent migration behavior and restricted-role integration tests.
5. Production DDL runs only when the schema-v3 manifest declares it and the owner explicitly approves the exact migration after candidate tests. A SQL-looking filename or uploaded ZIP is not approval.
6. Real-time events, if/when used, are minimal invalidation hints. Authenticated REST and PostgreSQL remain authoritative; never broadcast patient identifiers, addresses, clinical fields or free text.
7. Preserve authentication/MFA, audit-chain, immutable incident timeline, dispatch permission and mutual-aid privacy boundaries. Do not change dispatch permissions unless the owner explicitly requests and approves that separate work.
8. EMS is not approved for real patient or staff data until the documented security, privacy, clinical, hosting and operational readiness gates are completed and the owner explicitly approves the milestone.

## Change quality and evidence

- New UI needs accessible keyboard/focus behavior, touch-sized controls, loading/error/empty states and regression tests.
- Tests must cover permitted and refused roles/tenants, not only happy paths.
- Never weaken archive path/member/hash validation, candidate tests, migration approval, RLS or authorization to force a release through.
- Label claims **Verified**, **Source-confirmed**, **Owner-reported** or **Unverified**. State exactly what was read, run, reported and not checked.
