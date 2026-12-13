<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0052","release_sequence":52,"revision":52} -->
# EMS Handoff — Current Project State

## 0.1 Mandatory source verification
Before every task or release:
1. Resolve the full 40-character `main` SHA. Prefer `git ls-remote https://github.com/n0nam3-bot/EMS.git refs/heads/main` or a full Git fetch. If Git transport is unavailable, fetch a cache-busted `https://github.com/n0nam3-bot/EMS/commit/main.patch?cachebust=<unique>` and verify its first `From <SHA>` line, subject, date and parent. Do not infer `main` from a cached branch page or an upload-only commit.
2. Read the complete SHA-pinned `HANDOFF.md`, `AGENTS.md`, `PROJECT_MAP.md`, `docs/README.md`, `docs/architecture/INVARIANTS.md`, `docs/architecture/SOURCE_INVENTORY.md`, `version.json`, `.ems-project.json`, the latest deployment receipt, release audit and `.github/workflows/update-and-setup.yml`.
3. Follow the current product roadmap and relevant architecture/test documents. Compare the latest documented release state with immutable Git history and read every commit newer than the last applied release.
4. Reconcile immutable `main`, `version.json`, `.ems-project.json`, deployment receipt, candidate preflight, post-publication CI, Vercel Production and live `/api/version`. These are separate evidence states; never infer one from another.
5. Before deleting, renaming or moving paths, inspect the live Protocol v3 updater and prove the manifest, backups and ZIP membership match its exact requirements.

The public repository is the source of truth. A failed clone is not a reason to request a ZIP, local Git, a plugin or repository access from the owner. The owner works through the GitHub web UI on a phone: provide one validated Protocol v3 ZIP for `uploads/`; do not require local Git, extraction or individual-file uploads. Do not commit to the repository on the owner's behalf.

## 0.2 Applied baseline entering EMS-0052
- EMS-0051 is the applied baseline. Its immutable apply commit is `8bf023ed463606d4982598acc45cd477d40fd22d`, subject `Apply EMS-0051 (validated EMS update)`, dated 2026-12-13 05:42:52 UTC.
- Before EMS-0052 publication, root `version.json` is EMS-0051, sequence 51, backend build 22. `.ems-project.json` records Protocol v3, HANDOFF revision 51, and release state `applied`.
- EMS-0051 receipt: `releases/EMS-0051/deployment-receipt.json`. It records archive `EMS-0051-tenant-clinical-aws-kms-retry2.zip`, successful hosted backend/PostgreSQL 16 + PostGIS tests, web tests and production build, and completed database upgrade. Read that receipt for the exact candidate evidence.
- The EMS-0051 receipt is not proof of post-publication EMS CI, Vercel Production alignment, live `/api/version`, AWS account smoke testing or owner/browser acceptance. Those remain separate checks unless independently observed.

## 0.3 EMS-0052 — Staffing Assignment Audit Trail
- This isolated R18 completion slice wires existing `unit_crew_assignments` and `shifts` rows into the existing hash-chained audit log using `public.audit_row_change()`.
- `unit_crew_assignments` is audited by `assignment_id`; scheduled `shifts` are audited by `shift_id`. INSERT, UPDATE and DELETE events record tenant, actor, action, table, record id and (for UPDATE) changed column names only. Row values, names, schedule notes and other free text are never copied into `audit_log`.
- The upgrade is idempotent and adds no tables, columns, roles, grants, permissions, API endpoints or UI redesign. It requires existing `audit_row_change()`, `unit_crew_assignments` and `shifts`; both migration entry points run it after the existing core, dispatch, clinical and KMS upgrades, when those prerequisites exist.
- Automated regression coverage checks one trigger per table after repeated migration runs; INSERT/UPDATE/DELETE events; tenant and authenticated actor attribution; metadata-only details; and tenant hash-chain verification. Existing staffing API tests cover driver eligibility and assignment enforcement; existing Team tests cover read-only staffing display and mobile roster layout.
- This is a database-changing release: manifest `requires_database` must be `true`. The normal upload workflow runs disposable PostgreSQL 16 + PostGIS backend tests, all web tests and the production build before its production-DDL approval gate. Do not enable `approve_database_migration` until the exact candidate's hosted preflight passes and the migration has been reviewed. A failed approval gate is not evidence that DDL ran.
- After publication, read `releases/EMS-0052/deployment-receipt.json` and independently verify post-publication CI, Vercel Production, live `/api/version` and owner acceptance. The uploaded ZIP alone is not evidence of publication.

## 0.4 Staffing state and next work
- Employee-level `can_drive`, server-side Driver-seat checks, Schedule driver eligibility checks, and Team's read-only assigned-unit/current-role/current-vehicle display already exist in the EMS-0051 source. Do not duplicate them or let Team edit assignment authority.
- EMS-0052 closes the missing database audit coverage for operational crew assignments and scheduled shifts. R18 still needs owner/browser acceptance on desktop and phone; automated tests do not establish that the staffing workflow is usable in the actual UI.
- The next independent roadmap item is R17 Light/Dark visual acceptance. Check the previously reported Team, Units, Vehicles, Places, Ops, Schedule, New Call, map key, and selected date/time states in both themes at desktop and phone widths. Keep it separate from the staffing audit migration.
- After those foundations, continue dispatch lifecycle, offline/retry/reconciliation and the incident-to-field workflow before expanding clinical/billing features.

## 0.5 Clinical, security and operational limits
- EMS is a developing operations/clinical platform and is not approved for real patient or staff information. Use invented/demo data only. Do not claim live clinical readiness because a migration or CI succeeds.
- EMS-0051's AWS KMS adapter currently supports static server-side AWS credentials. Workload identity/federated credentials, escrow, KMS key replacement after provisioning, tested backup/restore and automated disaster recovery remain unimplemented; no real AWS account smoke test is claimed.
- EMS-0048 encrypts only patient demographics and structured assessment/history. Existing vitals, procedures, medications, disposition and narrative remain separate resources and are not covered by that foundation. Signatures/private object storage, certified NEMSIS submission, billing and broader clinical-resource encryption remain separate gates.
- Finalized PCR immutability is non-negotiable. Preserve old keys needed by finalized records, backups, exports, replicas and recovery copies. A live-row reference count alone does not establish retirement safety.

## 0.6 Architecture and release invariants
- PostgreSQL is authoritative for operational and clinical state. Tenant identity comes only from the authenticated session and transaction-local tenant context; keep every query tenant-scoped and every authorization check server-side.
- Preserve MFA, session revocation, role checks, RLS, hash-chained audit integrity, append-only incident history, mutual-aid grants/redaction and finalized-PCR protections. Frontend navigation is not an authorization boundary.
- Never put patient values, real staff details, credentials, KMS material, bearer tokens, database dumps or confidential agency data in Git, ZIPs, tests, logs, screenshots or metadata. Secrets belong only in the approved hosting secret manager.
- Root `version.json` is the sole application-version authority. `.ems-project.json` is the Protocol v3 registry; every release uses `project_registry.mode: merge_current`.
- Normal releases use one schema-v3 archive named `EMS-####-<lowercase-title-slug>.zip`, directly in `uploads/`. Do not include `.github/workflows/`, nested directories, `.sql`, `.pem`, `.key`, `.env`, or another ZIP in an ordinary update archive. Do not use the retired root `ems-update.zip` convention.
- Ordinary upload commits trigger validation automatically. Manual dispatch is only for retrying the exact pending `uploads/<filename>.zip` path or an explicitly approved exceptional action. Keep company and platform-admin setup disabled unless a separate account-bootstrap task requires it.
- Candidate preflight, production DDL approval, source publication, post-publication EMS CI, Vercel Production, live `/api/version` and owner/browser acceptance are distinct gates.

## 1. Source navigation and known documentation debt
- Backend staffing authority: `backend/backend_routes_admin.js`, `backend/routes/units.routes.js`, `backend/routes/schedule.routes.js`.
- Team and operational staffing views: `web/src/consoles/team_console.jsx`, `web/src/consoles/ops_console.jsx`, `web/src/consoles/schedule_console.jsx`.
- Staffing/driver regression coverage: `backend/tests/auth-admin.test.js`, `backend/tests/schedule-api.test.js`, `backend/tests/staffing-assignment-audit.test.js`, and `web/src/__tests__/team-staffing-mobile-roster.test.js`.
- Audit implementation: `backend/migrations/audit_schema.sql`, `backend/scripts/upgrade_staffing_audit.js`, `backend/migrate.js`, `backend/scripts/run_upgrade.js`.
- `PROJECT_MAP.md`, `project-map.json`, `docs/README.md`, `docs/architecture/SOURCE_INVENTORY.md` and the historical generated reference audits have older baselines. Treat them as navigation/history, not proof of a current whole-repository audit. Refresh source navigation in a separately scoped documentation/audit increment; do not delete or move paths based on these snapshots.
