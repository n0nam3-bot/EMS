# Owner Guide — Updating EMS From a Phone

This guide is written for the repository owner using GitHub in a mobile browser. You do not need local Git, a terminal, a plugin or a full repository ZIP.

## Normal update: one ZIP upload

For an ordinary source release, the assistant provides one validated file named like:

`EMS-0015-documentation-foundation-and-handoff-cleanup.zip`

1. Download the supplied ZIP to your phone. Keep its exact filename.
2. Open <https://github.com/n0nam3-bot/EMS> and sign in.
3. Open the `uploads/` folder.
4. Check that there is no older failed/pending ZIP. Protocol v3 accepts one pending archive at a time. If one is pending, inspect its Actions failure before deleting it and committing the deletion.
5. Tap **Add file → Upload files**.
6. Select the supplied ZIP. Upload the ZIP itself—do not open or extract it.
7. Commit directly to `main`, using the default upload commit flow.
8. Open the repository **Actions** tab and select the automatically started **Update and set up** run for that upload commit.
9. Wait for the run to finish and inspect its first failed step if it is red. A failed run is not a published release.
10. After successful source publication, confirm the generated receipt under `releases/EMS-####/` and the follow-up **EMS CI** run.
11. Production deployment is separate. Confirm the existing Release Manager/Vercel deployment and live `/api/version` before describing the change as live in production.

## Do not do these things for a normal release

- Do not extract the ZIP or upload its internal files one by one.
- Do not rename the archive or change its manifest.
- Do not upload it at the repository root.
- Do not use the old root `ems-update.zip` convention.
- Do not click **Run workflow** for a normal release.
- Do not upload more than one pending ZIP at once.
- Do not change database approval controls unless the manifest explicitly declares a migration and the owner is being asked to approve that exact DDL.

## If an update fails

1. Open the failed **Update and set up** run in Actions.
2. Open the failed job and read the **first red step** and its complete error message.
3. Send the error text or a screenshot to the assistant. Do not guess at a fix or rename the ZIP.
4. Do not reupload the same archive unchanged. The assistant must rebuild against a current verified source baseline if a source file or hash changed.
5. Keep the application unchanged until the validator and candidate preflight pass.

## Protected workflow changes

Files under `.github/workflows/` are protected companion files and are not included in routine update ZIPs. A one-time or exceptional workflow change may require a separate, narrowly scoped GitHub web-editor action. The assistant must explain why it is outside the normal ZIP contract and provide the exact file and replacement block. This should be rare; routine development must return to one ZIP upload.

## What the status words mean

| Status | Meaning |
|---|---|
| Uploaded | GitHub received the ZIP. No source change is implied. |
| Validated | Manifest, archive, paths and hashes passed validation. |
| Candidate preflight passed | Candidate backend/PostGIS tests, web tests and build passed. |
| Published | Validated source files and release metadata were committed to `main`. |
| Post-publication CI passed | The separate EMS CI run passed on the publication commit. |
| Production deployed | Existing Release Manager/Vercel deployment completed. |
| Live version confirmed | Live `GET /api/version` matches the app version panels. |

A release is not production-live merely because it unzipped or published.
