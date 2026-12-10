# EMS Architecture and Safety Invariants

These invariants apply to every feature, refactor, update package and deployment. `HANDOFF.md` is the current operational source of truth; this file preserves the durable architecture constraints.
## 1. One live application tree

`main` contains the only active frontend/backend application tree. Prior releases are not duplicated into runnable directories. `releases/EMS-####/` contains metadata/evidence and any narrowly justified updater-generated backup, not a complete application copy. Every agency using the shared EMS deployment receives the same application version.
## 2. Version and release integrity
- Root `version.json` is the only application-version authority (`version`, matching `sequence`, separate positive `backend_build`).
- `backend/backend_version.js` imports and validates that file; `GET /api/version` is the public read model consumed by the company and platform UI.
- `.ems-project.json` is the Protocol-v3 update registry and HANDOFF continuity record. Update it using `merge_current`; never delete it or replace it with a partial snapshot.
- Archive filename, manifest release ID/sequence, `version.json`, backend response and generated release receipt must agree.
- All companies on the shared deployment use the single version of the application tree deployed from `main`. Do not add company/tenant-specific release pins, historical version selection or parallel runnable application copies.
- The Platform Release Manager UI/API and protected `.github/workflows/deploy-release.yml` version selector are abandoned legacy paths. Do not use or reactivate them to choose or deploy historical versions. Leave their code dormant until a separate dependency/configuration review and narrowly scoped removal decision.
- Source publication, candidate preflight, post-publication CI, Vercel Production deployment and live `/api/version` confirmation are distinct evidence. For production verification, confirm that the existing Vercel Production deployment is built from current `main` and that live `/api/version` matches root `version.json`; this is observational verification, not version selection.
## 3. Tenant isolation and identity

PostgreSQL is authoritative for operational and clinical state. Tenant separation depends on restricted runtime database roles, row-level security and server-side tenant context. Do not substitute frontend filtering for database controls. Tenant and user identity must come from the authenticated server session/database, never a request-supplied tenant ID.
Every new tenant-owned table needs an RLS policy, least-privilege runtime grants/revokes, idempotent migration behavior and restricted-role integration tests. Tests must include cross-tenant allow/deny paths.
## 4. Authentication, authorization and audit

Preserve existing authentication, MFA, role checks, session revocation, audit-chain integrity and immutable incident/event history. Do not broaden dispatch or clinical permissions under an unrelated migration. A successful API write must remain attributable to its authenticated actor. A denied or unauditable sensitive read must fail closed as implemented by the current service.
## 5. Clinical privacy and data handling

EMS is not approved for real patient or staff data. Use invented test data only. Never put patient/staff records, credentials, private keys, bearer tokens, environment values, production database dumps or confidential agency information into repository files, ZIPs, test output, logs, screenshots or release metadata.
Mutual-aid sharing must remain explicitly granted, time-bounded, tenant-scoped, revocable and redacted; do not allow clinical free text or contact details to cross tenant boundaries. Do not expose sensitive data in live-feed events.
## 6. Database migration gate

A routine package defaults to no production DDL. The Protocol-v3 manifest must explicitly declare `requires_database: true` and the owner must separately approve the exact migration after candidate tests. Candidate tests/build precede production migration and source publication. Never reset company-owner/platform-admin accounts during a routine update.
## 7. Realtime and freshness

Any realtime messages are minimal invalidation hints, not authoritative records. Authenticated REST/database reads remain authoritative. Retain polling, reconnect and reconciliation fallbacks. Do not broadcast patient identifiers, precise patient addresses, chart fields or free text.
## 8. Delivery evidence

Record only observed results. Distinguish uploaded, validated, candidate-preflight passed, source-published, post-publication CI passed, Vercel deployed, live `/api/version` confirmed and owner/browser accepted. Record source SHA, changed paths, hashes, exact test commands, actual outcomes, unrun checks and next step in `HANDOFF.md`. Do not label an unobserved state successful.


## 9. Reporting, query and export boundaries
- A report definition or visual designer is never an authorization boundary. Every dataset is resolved server-side using the authenticated user, tenant context, role and permitted data classification.
- The browser must never receive database credentials or query a tenant database directly. Report templates consume approved data payloads from an EMS server-side reporting gateway.
- Any future advanced query/SQL studio is server-side, read-only and permission-filtered. It must use parameterized SQL, allow-listed schemas/views/columns/functions, tenant-scoped transactions/RLS, bounded execution time and row/size limits. No DDL, mutations, arbitrary scripts or user-selected tenant identity.
- Report templates may use only a versioned, approved expression language. Do not execute arbitrary JavaScript or code embedded in a template.
- Report runs and exports must be traceable to actor, tenant, template version/hash, data/metric definition version, filters/parameters (with secrets redacted), run time and output type. Output access must respect the same data classification as its source.
- A reporting-engine candidate is not an adopted production dependency until its license/dependency tree, runtime compatibility, rendering fidelity, performance and security boundaries pass the documented POC. If a candidate fails, stop and evaluate an alternative or a separately maintained EMS-owned engine.
- Development fixtures, screenshots and tests use invented data only; real patient/staff/agency records are not approved.
