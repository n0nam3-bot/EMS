# EMS Update Process

There is one canonical owner procedure and one canonical technical reference. This page intentionally avoids copying their instructions.

- **Owner using a phone:** follow [`OWNER_GUIDE.md`](OWNER_GUIDE.md). It explains the one-ZIP upload in GitHub, what not to click, and how to inspect a failure.
- **Protocol, hosting and database details:** see [`../../DEPLOYMENT.md`](../../DEPLOYMENT.md).
- **Current release state and evidence:** see [`../../HANDOFF.md`](../../HANDOFF.md) and the generated `releases/EMS-####/deployment-receipt.json` for the relevant release.

Normal releases use one schema-v3 `EMS-####-<lowercase-title-slug>.zip` directly in `uploads/`. Do not extract the archive, upload its internal files individually, use root `ems-update.zip` or manually run the workflow for an ordinary upload. Workflow files are protected companions and are not included in application ZIPs.
