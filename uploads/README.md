# EMS versioned release inbox — Protocol v3

This folder is the input queue for the Protocol-v3 updater. Do not place loose source files here.

## Upload a normal release

1. Commit exactly one ZIP directly into this folder using `EMS-####-lowercase-title-slug.zip`. The filename must exactly match `release.archive_filename` inside the ZIP.
2. Commit directly to `main`. The **Update and set up** workflow starts automatically from that push.
3. Do not manually unzip the package, copy its members, create a root `ems-update.zip`, or click **Run workflow** for a normal release. The workflow reads the versioned ZIP directly from `uploads/`.
4. The workflow retains the original archive as a 90-day Actions artifact, validates the schema-3 manifest and exact payload/base hashes, stages the candidate, then runs backend tests against disposable PostgreSQL 16 + PostGIS, all web tests and the production build before any production database change or source publication.
5. On success, the workflow removes the ZIP from the current `uploads/` tree and commits `uploads/processed/EMS-####.json`. The ZIP remains available in the 90-day Actions artifact and in public Git history.
6. On failure, the ZIP remains in `uploads/` with a 90-day failure-diagnostics artifact. Resolve or retry that package before adding another one. Only one direct `uploads/*.zip` may be pending.

## Database and account safety

- A package with `requires_database: false` never runs production DDL. There is no general-purpose `setup_database` switch.
- A package with `requires_database: true` still runs all candidate tests/build first, then stops before DDL/publication unless the owner manually retries **Update and set up** with `archive_path` set to the exact pending filename and `approve_database_migration` ON. That approval defaults OFF. The manual path is only for reviewed DDL releases or retries, not routine releases.
- `setup_company` and `setup_platform_admin` are separate account-bootstrap/reset options. Both default OFF and must remain OFF unless specifically and separately authorized for that release.

## EMS CI

A successful **Update and set up** source-publication run starts the separate **EMS CI** workflow. CI runs backend/PostGIS tests and web tests/build only after successful updater completion. A failed updater intentionally prevents the post-publication CI run; use the updater's retained failure diagnostics instead. A green updater means preflight passed and source was published; the separate EMS CI result is still required for post-publication verification.

## Manual retry only

Use **Actions → Update and set up → Run workflow** only when retrying a package that remains in `uploads/`, or when approving a manifest-declared database migration. Enter the exact `uploads/<filename>.zip` path. For DDL, explicitly set `approve_database_migration` ON. Keep both account-reset inputs OFF unless separately intended. A normal upload requires no manual action.

## Public-repository warning

A successful release removes its ZIP from the latest repository tree, but cannot erase the archive from public Git history. Never include secrets, credentials, patient/staff data, production database dumps or private operational records.
