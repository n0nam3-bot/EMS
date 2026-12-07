# EMS versioned release inbox (Protocol v3)

This public folder is an **incoming package inbox only**. It does not contain extracted source folders or permanent release receipts.

## Submit a release

1. Prepare exactly one schema-v3 application package named `EMS-####-lowercase-title-slug.zip`.
2. Put the ZIP directly in this folder, without an extra wrapper directory.
3. Commit the upload to `main`. The installed **Update and set up** workflow starts automatically from that push.
4. Do not manually unzip the package, create a root `ems-update.zip`, or click **Run workflow** for a normal upload. Manual dispatch is only for an explicitly documented retry of an exact pending `uploads/<filename>.zip` path.
5. Wait for the updater's candidate backend/PostGIS tests, web tests and production build. It publishes source only after preflight succeeds and any manifest-required database migration receives explicit approval.
6. On success, the updater removes the inbox ZIP from the current repository tree and writes `releases/EMS-####/deployment-receipt.json`. The exact uploaded archive remains available in the Git upload commit/history and as a 90-day Actions artifact.
7. On failure, the ZIP remains in this folder with a failure-diagnostics artifact. Read the failed step and correct or deliberately move the pending package before submitting another release.

## Important constraints

- Exactly one direct `uploads/*.zip` package may be pending at a time.
- Only code, tests and documentation may be uploaded. This is a public repository; never include secrets, passwords, tokens, patient/staff records, production database dumps or confidential company data.
- Workflow installation kits are **not** application release packages and must not be uploaded here.
- Permanent history and publication receipts live under `releases/EMS-####/`, not in this inbox.
- Database DDL is applied only when the manifest says `requires_database: true` and the updater receives explicit `approve_database_migration=true`. Company-owner and platform-admin create/reset options default OFF.
