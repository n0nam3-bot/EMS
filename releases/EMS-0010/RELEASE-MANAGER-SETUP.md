# EMS-0010 Release Manager — remaining setup and first activation

This guide is intentionally tailored to the owner’s current setup. **Do not create another Vercel project, GitHub App, or deployment workflow.** Reuse the existing `n0nam3-bot/EMS` repository, existing EMS Vercel project and existing GitHub App.

## Already completed [owner report]

The owner reports the following are already done:

- The protected workflow exists at `.github/workflows/deploy-release.yml` in the EMS repository. Do not upload or create a duplicate.
- The GitHub App `EMS Release Manager` has been created and installed on `n0nam3-bot/EMS`.
- The existing Vercel EMS project has Production environment variables `EMS_RELEASE_GITHUB_APP_ID`, `EMS_RELEASE_GITHUB_APP_INSTALLATION_ID` and `EMS_RELEASE_GITHUB_APP_PRIVATE_KEY`.

Do not paste any secret into chat, the repository, a ZIP, an issue or a screenshot. Never regenerate the private key unless the current one is known to be compromised or the app settings require rotation.

## 1. Verify the existing GitHub Actions workflow

1. Open <https://github.com/n0nam3-bot/EMS/tree/main/.github/workflows>.
2. Confirm `deploy-release.yml` appears exactly once.
3. Open <https://github.com/n0nam3-bot/EMS/actions/workflows/deploy-release.yml>. Confirm the workflow is listed as **Deploy published EMS release**.
4. Do not click **Run workflow** now. The manager queues it automatically after a platform administrator confirms a release.

## 2. Add the three Vercel deployment secrets to GitHub Actions

These are different from the three GitHub App variables already added to Vercel. The protected workflow runs on GitHub Actions, so it needs Vercel CLI credentials stored as **GitHub repository secrets**.

### 2.1 Find the values in the existing Vercel project

1. Open <https://vercel.com/dashboard> and select the **existing EMS project** (the project currently serving `https://ems-delta-indol.vercel.app/`). Do not click Add New Project.
2. Open **Settings → General**. Find and copy the **Project ID**.
3. Find the owning Vercel team/account **Team ID (Org ID)** from the team settings or the project's Vercel project metadata. Copy the ID, not the team display name.
4. Open Vercel **Account/Team Settings → Tokens** and create a token for the owner/team that owns this EMS project. Give it the narrowest available scope that can pull this project's production configuration and deploy this project. Label it `EMS GitHub Actions deployment`. Copy the token when shown; Vercel may not show it again.

### 2.2 Save them as GitHub repository secrets

1. Open <https://github.com/n0nam3-bot/EMS/settings/secrets/actions>.
2. Under **Repository secrets**, click **New repository secret**.
3. Add each row below separately. Do not put these under Actions Variables.

| Secret name (exact) | Value to paste |
|---|---|
| `VERCEL_TOKEN` | The Vercel token you just created |
| `VERCEL_ORG_ID` | The owning Vercel team/account ID (Org ID) |
| `VERCEL_PROJECT_ID` | The Project ID from the existing EMS Vercel project |

4. Confirm all three names appear in the Repository secrets list. GitHub deliberately does not show secret values after saving. That is expected.

## 3. Replace the failed EMS-0010 candidate already in uploads

The first `EMS-0010-release-manager.zip` upload was identified and extracted by Protocol v3. Its backend/PostGIS preflight ran 98 tests: 97 passed and one failed because `backend/tests/api-client.test.js:117` expected sequence 9 instead of the EMS-0010 sequence 10. The updater correctly stopped before any production migration or source publication and intentionally left the failed ZIP in `uploads/`. The corrected replacement keeps the same EMS-0010 release ID and filename; do not advance to EMS-0011.

1. Open <https://github.com/n0nam3-bot/EMS/tree/main/uploads>.
2. Open the existing `EMS-0010-release-manager.zip`. Use the GitHub file delete/trash control and commit the deletion to `main`. Delete **only this pending ZIP**.
3. Protocol v3 ignores deletion-only inbox pushes, so that commit should not run a candidate release. Confirm `uploads/` contains no pending ZIP.
4. Do not delete release receipts, any `releases/` folder, the workflow, or other files.

## 4. Upload the corrected EMS-0010 package

1. Open the `uploads/` folder.
2. Choose **Add file → Upload files**.
3. Upload the corrected `EMS-0010-release-manager.zip` directly into `uploads/`. Do not unzip it or put it in a subfolder.
4. Commit the upload to `main`.
5. The normal push automatically starts **Update and set up**. Do not click **Run workflow** for this normal upload, and do not enable the database/migration option: this package declares `requires_database: false`.
6. The corrected candidate fixes only the stale version-sequence assertion (`9` → `10`). The next run must pass all backend/PostGIS tests, all web tests and the production build before the updater publishes source. If any step fails, stop and preserve the package and failure logs; do not rename it or make an ad hoc rerun.

1. Open the `uploads/` folder.
2. Choose **Add file → Upload files**.
3. Upload exactly `EMS-0010-release-manager.zip` directly into `uploads/`. Do not unzip it or put it in a subfolder.
4. Commit the upload to `main`.
5. The normal push automatically starts **Update and set up**. Do not click **Run workflow** for this normal upload, and do not enable the database/migration option: this package declares `requires_database: false`.
6. Wait for validation, backend/PostGIS tests, web tests and production build. If any step fails, stop and preserve the package and failure logs; do not rename it or make an ad hoc rerun.

## 5. Confirm the bootstrap on the existing Vercel deployment

1. After publication and the normal Vercel Git production build, open <https://ems-delta-indol.vercel.app/api/version>.
2. Verify `releaseId` is `EMS-0010`, `releaseSequence` is `10`, and `channel` is `production`.
3. Open the same existing EMS Vercel project's Settings → Build & Deployment → Ignored Build Step.
4. Only after the live version is confirmed, choose the preset **Only build preview** and save. This preserves preview deployments while preventing ordinary `main` pushes from automatically replacing production.
5. Do not disconnect or replace the existing Vercel project/repository connection. Future Release Manager deployments use the existing project with the protected Vercel CLI workflow.

## 6. Verify the Release Manager

1. Sign in with the separate Platform Administration account.
2. Open **Platform Administration → Release Manager** and choose **Refresh releases**.
3. EMS-0010 should show as the current shared production release after bootstrap. There may be no newer choice until another release is published; that is expected.
4. Once EMS-0011 or a later release is published with a valid no-DDL deployment receipt, it will appear in the version dropdown.
5. Select the newer release, verify the displayed archive SHA and **All companies · shared production deployment**, choose **Review deployment**, then **Confirm and queue deployment**.
6. The UI will report **queued**, not deployed. Follow the linked GitHub Actions run through receipt checks, Vercel build/deploy and live `/api/version` confirmation.

## 7. Scope and safety

- One existing Vercel production deployment is shared by all companies. This stage updates all companies together.
- The Specific company option remains disabled. Independent company releases require the isolated deployment architecture in R19; do not change a company version label without routing it to separately deployed code.
- The manager accepts only a newer release ID in the verified published-receipt catalog. It does not offer a rollback, arbitrary commit, branch or project target.
- The package has `requires_database: false`; no DDL, account reset or dispatch permission change is required.
