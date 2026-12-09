# EMS Update Process — Protocol v3

This is the current owner runbook. The owner uses GitHub's web UI; no local Git commands, manual archive extraction or repository ZIP are required.
## Before uploading
1. Confirm the prior `Update and set up` run is complete and there is no other pending ZIP in `uploads/`. Protocol v3 accepts one exact pending package at a time.
2. Confirm the supplied archive filename matches `EMS-####-<lowercase-title-slug>.zip` and its manifest `release.archive_filename` exactly matches the name.
3. For an application release, confirm the manifest's `release.id`/`release.sequence`, root `version.json` and intended backend `/api/version` values agree. Never reuse an applied sequence.
4. Review `requires_database`. Routine documentation/source updates should be `false`. If `true`, the exact DDL requires separate owner review and approval; do not enable that approval for an unrelated release.
5. The EMS-0013 root `version.json` import is already source-published. Before production deployment/redeployment, verify the existing Vercel backend service has **Include source files outside of the Root Directory** enabled (see below). This is not a prerequisite for uploading the EMS-0014 documentation package.
## Normal upload — click by click
1. Open <https://github.com/n0nam3-bot/EMS>.
2. Open the `uploads/` folder.
3. Check that no older failed/pending `.zip` remains. If one remains, open it, use the delete/trash action, and commit that deletion to `main` before proceeding. Read its failed Actions run first if the rejection reason is not understood.
4. In `uploads/`, select **Add file → Upload files**.
5. Select the one supplied archive, keeping its exact filename: `EMS-0014-ems-0013-publication-reconciliation.zip`.
6. Commit the upload directly to `main`. Do not extract the archive in GitHub. Do not upload its inner files individually. Do not place it at repository root.
7. Open the repository **Actions** tab and select the automatically triggered **Update and set up** run for the upload commit.
8. Read the validator and candidate-preflight stages. The run checks archive filename, schema-v3 manifest, exact archive member list, safe paths, per-file base and payload SHA-256, HANDOFF base/revision and current project registry. It stages a candidate, runs backend/PostGIS integration tests, web tests and production build, applies DDL only if declared and separately approved, then publishes source and metadata.
9. After publication, confirm the generated `releases/EMS-0014/deployment-receipt.json` and the follow-up **EMS CI** run. Confirm backend/PostGIS and web tests/build all pass.
10. Confirm Vercel production deployment separately. The company About EMS view and platform version panel should report the same value as live `GET /api/version`.
**Do not** click **Run workflow** for an ordinary upload. The upload commit is the automatic trigger. Do not rename a package to alter its release number, rename it `ems-update.zip`, or reupload an already-applied archive.
## Production DDL exception
If (and only if) the schema-v3 manifest explicitly declares `requires_database: true`, candidate backend/PostGIS tests, web tests and build run first. The workflow then waits for the explicit approval control for that declared migration. Review the migration SQL and target before approving. Manual dispatch is only for that explicit approval or retrying the exact pending archive path named in the workflow's recovery instructions. Never approve an unspecified or inferred migration.
## If validation or preflight fails
1. Open the failed **Update and set up** run and read the first failed step and complete error, not only the final status note.
2. Identify the exact rejected archive path, release ID/sequence, base SHA and target file/hash from the validation output.
3. Do not alter the manifest to bypass a hash/path guard. If a target changed, rebuild the delta from the new verified `main` and re-read the complete changed file.
4. Leave the exact failed package pending until its cause is understood. Remove it and commit the deletion before supplying a replacement unless the workflow explicitly supports retrying that exact pending path.
5. A failed candidate must not be described as published. Do not assume a green updater means post-publication CI or Vercel deployment passed.
## Vercel prerequisite for root version.json

In the existing Vercel EMS project:
1. Open **Settings**.
2. Open **Build & Deployment**.
3. Locate the backend service's **Root Directory** settings (the backend root is `backend/`).
4. Enable **Include source files outside of the Root Directory**.
5. Save the setting.
Do not create another Vercel project. This setting is required because the backend statically imports the single root `version.json`. Its current state has not been independently checked; verify it before the next production deployment, not before source publication.
## Privacy and operational limits

The public repository and upload inbox must contain code/tests/docs only. Never upload secrets, credentials, real patient/staff data or production database exports. EMS remains demo-data-only until the readiness gates in `HANDOFF.md` are completed and explicitly approved.
