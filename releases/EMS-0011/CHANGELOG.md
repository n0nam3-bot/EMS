# EMS-0011 — Release Manager Actions dropdown and requester attribution

## What changed

- Replaces the manual `release_id` string input in `Deploy published EMS release` with a GitHub Actions `choice` dropdown containing `latest-published`, `EMS-0010` and `EMS-0011`.
- Removes the manual `requested_by` input. A GitHub-initiated manual run records `github.actor` and `github.actor_id` automatically.
- Keeps the Platform Administration Release Manager as the dynamic dropdown for all receipt-verified published releases.
- Changes the backend integration from the Actions `workflow_dispatch` API to the repository `repository_dispatch` API. The server sends the actual authenticated `req.platformAdmin.id` in the event's `client_payload`; it is never exposed as a text box or editable client-supplied identity.
- Uses a GitHub App installation token restricted to repository `Contents: write` on the EMS repository. `Actions: write` is no longer needed after the new backend is live.
- Adds `validate-deploy-workflow.py` as a reproducible check of the workflow form schema and all embedded Bash scripts.
- Keeps forward-only deployment checks, receipt validation, no-DDL restriction, Vercel CLI production build/deploy, live `/api/version` confirmation and shared-company deployment scope.

## User experience

In GitHub Actions → Deploy published EMS release → Run workflow, the form shows one dropdown named **Published EMS release**. Its default `latest-published` choice selects the newest release with a permanent valid receipt. Exact EMS-0010 and EMS-0011 options are available in the static workflow list. GitHub does not support dynamically populated workflow-dispatch choice lists; the Release Manager in Platform Administration remains the dynamically populated option for every verified release. The manual form contains no requester field.

## Transition and permissions

The protected workflow companion must replace `.github/workflows/deploy-release.yml` separately through the GitHub web UI; it is not included as a root workflow payload in this application ZIP. Update the existing GitHub App's Repository permissions to add Contents: write and approve the change on its existing installation. Retain the current Actions: write permission temporarily during cutover if desired; after EMS-0011 is live, remove Actions: write and approve that permission change. The App ID, installation ID, private key, existing Vercel project, Vercel Production variables and GitHub Actions `VERCEL_*` secrets are reused.

No new GitHub App, Vercel project, Vercel environment variable, database migration, account reset, tenant schema change or dispatch permission change is introduced.
