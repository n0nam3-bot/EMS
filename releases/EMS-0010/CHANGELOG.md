# EMS-0010 — Platform Release Manager and shared deployment control

## What changed

- Adds **Platform Administration → Release Manager** with a version dropdown populated from validated, published EMS deployment receipts.
- Adds a server-side GitHub App integration restricted to the EMS repository's Contents read and Actions write permissions.
- Adds platform-admin-only API routes to inspect verified releases and queue a forward-only deployment of an exact release ID.
- Updates the public `/api/version` contract and About EMS/Platform version fixtures to EMS-0010 / sequence 10 / backend build 19. The Release Manager UI fixture models EMS-0010 as current and EMS-0011 as the next selectable release.
- Adds a two-step confirmation showing the selected release, its archive SHA-256 and the shared deployment target.
- Uses the separately installed protected GitHub Actions workflow to validate the release apply commit, permanent receipt, source version, no-DDL declaration and currently deployed production version before building/deploying the exact source through Vercel CLI.
- Explicitly disables company-specific deployment selection. The existing EMS Vercel project is shared; this release never changes an individual company's displayed version without changing its actual running code.
- Advances the EMS application version to `EMS-0010`, sequence 10, and the independent backend health/build marker from 18 to 19.

## Deployment behavior

EMS-0010 bootstraps the Release Manager on the **existing EMS Vercel project**. Keep its current Git production deployment behavior enabled for this bootstrap. After `/api/version` confirms EMS-0010 on production, configure that same Vercel project to build previews only for Git pushes. The already-installed protected Vercel CLI workflow then becomes the controlled production deployment path. No second Vercel project is created.

Company-specific rollout is deferred to R19 and requires isolated deployments, domains and company-to-deployment routing. No per-company version label is written by EMS-0010.

## Database and permissions

No SQL, DDL, migration, tenant-schema change, dispatch permission matrix change, account reset or production data operation. The platform API routes reuse the existing separate `platformAuth` middleware. Company-user sessions cannot inspect or queue deployments.

## Owner setup status

The owner reports that the protected `.github/workflows/deploy-release.yml` companion is already installed, the least-privilege GitHub App is created/installed for `n0nam3-bot/EMS`, and the App ID, installation ID and PEM private key have already been added to the **existing** EMS Vercel project's Production environment. Do not create another Vercel project, GitHub App or workflow. The remaining setup item to verify is the GitHub Actions repository secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`; see `RELEASE-MANAGER-SETUP.md`.

## Release identity

- Release: EMS-0010 / sequence 10; previous release EMS-0009 / sequence 9.
- HANDOFF: revision 10; exact embedded base is EMS-0009 HANDOFF revision 9.
- `requires_database: false`.

## Candidate preflight correction

The first uploaded candidate's hosted disposable-PostGIS suite reported 97/98 tests passing. The only failure was a stale test assertion in `backend/tests/api-client.test.js` expecting release sequence 9 while EMS-0010 correctly serves sequence 10. The corrected replacement updates the test expectation to 10. No application runtime behavior or database migration is changed by this correction. The corrected candidate still requires a complete new hosted preflight before publication.
