# EMS-0011 Release Manager workflow setup

This is a one-time update to the existing Release Manager installation. **Do not create another GitHub App, another Vercel project or another EMS website.** Reuse the existing `n0nam3-bot/EMS` repository, the existing EMS Release Manager GitHub App, its existing App ID / installation ID / private key, the existing Vercel project and the existing Vercel `VERCEL_*` repository secrets.

## Why this change is needed

The previous `Deploy published EMS release` workflow displayed two free-text inputs: `release_id` and `requested_by`. EMS-0011 replaces the release field with a dropdown and removes the requester field. The GitHub Actions dropdown has a static list (`latest-published`, `EMS-0010`, `EMS-0011`) because GitHub does not dynamically fill `workflow_dispatch` choice inputs from repository files. `latest-published` resolves the newest valid deployment receipt at runtime. For a full dynamic list of every published release, use Platform Administration → Release Manager.

The requester is not an input. When you manually run the workflow in GitHub, the workflow records the GitHub account that clicked Run workflow using `github.actor` and `github.actor_id`. When a platform administrator queues a deployment inside EMS, the backend takes the ID from the authenticated platform-admin session (`req.platformAdmin.id`) and passes it privately in the `repository_dispatch` payload. This prevents someone from typing another administrator's ID and falsely attributing a deployment.

## 1. Update the existing GitHub App permission

Use the GitHub App you already created and installed on only the EMS repository. Do not create or reinstall a second app.

1. Open <https://github.com/settings/apps>.
2. Select **EMS Release Manager**.
3. Open **Permissions & events**.
4. Under **Repository permissions**, find **Contents** and change it from **Read-only** to **Read and write**.
5. During cutover, it is safe to leave the existing **Actions: Read and write** permission temporarily enabled. The EMS-0011 backend requests only `Contents: write`; after EMS-0011 is live, remove the unused Actions permission in a follow-up permission edit and approve that installation update.
6. Click **Save changes**.
7. Open the existing installation's configuration page: <https://github.com/settings/installations> → **EMS Release Manager** → **Configure**. Review/accept the pending permission update for the `n0nam3-bot/EMS` repository if GitHub prompts for approval.

The existing App ID, Installation ID and private key stay the same. Do not regenerate the private key. The existing Vercel Production environment variables remain:

- `EMS_RELEASE_GITHUB_APP_ID`
- `EMS_RELEASE_GITHUB_APP_INSTALLATION_ID`
- `EMS_RELEASE_GITHUB_APP_PRIVATE_KEY`

Do not change or recreate these variables.

## 2. Replace the existing protected workflow companion

This replaces the existing file. Do not add a second workflow with a different name.

1. Open <https://github.com/n0nam3-bot/EMS/blob/main/.github/workflows/deploy-release.yml>.
2. Click the pencil **Edit this file** control.
3. Open the separately supplied `deploy-release.yml` companion file and copy its entire contents.
4. In GitHub's editor, replace the entire existing file contents with the companion contents. The resulting repository path must remain exactly `.github/workflows/deploy-release.yml`.
5. Click **Commit changes** and commit directly to `main`.

After this commit, GitHub Actions → **Deploy published EMS release** → **Run workflow** should show one field named `release_id` with a dropdown. It should not show a `requested_by` text box. Do not use the old workflow while the EMS-0011 application/backend update is still in transition; wait until the new application code is live before using the in-app Release Manager.

## 3. Confirm the existing Vercel deployment secrets

No new Vercel project is needed. Open <https://github.com/n0nam3-bot/EMS/settings/secrets/actions> and verify the existing **Repository secrets** list contains:

| Exact secret name | Purpose |
|---|---|
| `VERCEL_TOKEN` | Vercel account/team token used by the protected deploy workflow |
| `VERCEL_ORG_ID` | Owning Vercel team/account ID for the existing EMS project |
| `VERCEL_PROJECT_ID` | Project ID for the existing EMS project |

Do not paste secret values into GitHub files or the repository. If all three already exist, leave them alone. If a secret is missing, add only that missing secret.

## 4. Upload the EMS-0011 application package

1. Confirm there is no other pending ZIP directly inside `uploads/`. Protocol v3 accepts one pending package at a time.
2. Open <https://github.com/n0nam3-bot/EMS/tree/main/uploads>.
3. Choose **Add file → Upload files**.
4. Upload `EMS-0011-release-manager-action-dropdowns.zip` directly into `uploads/` (do not unzip it and do not put it in a nested folder).
5. Commit the upload to `main`.
6. The normal upload commit automatically starts **Update and set up**. Do not click **Run workflow** for a normal application release, and do not enable the database migration or account-reset options. The manifest declares `requires_database: false`.
7. If candidate tests or the production build fail, leave the failed package and inspect the first failing step/log. Do not rename it or create a second pending package.

## 5. Deploy EMS-0011 to the existing production Vercel project

After the updater has published EMS-0011 and created `releases/EMS-0011/deployment-receipt.json`:

1. Open GitHub Actions → **Deploy published EMS release** → **Run workflow**.
2. The form has one dropdown, **Published EMS release** (`release_id`). Select `EMS-0011`, or select `latest-published` to have the workflow find the newest valid receipt automatically.
3. Click **Run workflow**. No administrator-ID field is shown; the workflow records your GitHub account automatically for this manual run.
4. Wait for receipt validation, forward-only check, Vercel CLI build/deploy and the live version check. The workflow must confirm `https://ems-delta-indol.vercel.app/api/version` reports `releaseId: EMS-0011`, `releaseSequence: 11` and `channel: production`.

This is an intentional manual production deployment after an application source release, not the normal source upload trigger. If Vercel Git production deployments are still enabled, the source publication may already have caused the normal Vercel production build; check `/api/version` first. If EMS-0011 is already live, the deployment workflow reports it as already current and does not rebuild it.

## 6. Finish permission cleanup and test the EMS Release Manager

After EMS-0011 is live:

1. Return to GitHub Settings → Developer settings → GitHub Apps → **EMS Release Manager** → **Permissions & events**.
2. Change the unused Repository **Actions** permission to **No access**. Keep **Contents: Read and write**.
3. Save changes and approve the permission update on the existing installation if prompted.
4. Sign into the existing EMS Platform Administration account.
5. Open **Platform Administration → Release Manager** and click **Refresh releases**. It should list receipt-verified releases and enable only newer, no-DDL releases for forward deployment.
6. Queue a deployment only when a newer release is available. The backend automatically attributes it to the authenticated platform administrator. The GitHub workflow summary should show that platform administrator ID for app-initiated events, not a manually entered string.

The existing Vercel project and its settings remain in use. If its Git integration has already been set to **Only build preview**, leave that setting in place; do not create another Vercel project. If it has not been switched, do not change it until you have verified that the protected Vercel CLI deployment workflow works successfully.

## Scope and safety

- This manager deploys to the one shared EMS production project, so all companies on that deployment receive the same release.
- Company-specific deployments remain deferred to roadmap R19; no per-company version label is written.
- The workflow accepts only exact receipt-backed published releases, requires successful backend/PostGIS + web test + production-build preflight, refuses database-requiring releases and prevents rollback.
- No DDL, tenant database changes, dispatch permission changes, account resets or real patient/staff data are involved.
