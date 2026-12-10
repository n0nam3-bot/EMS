# EMS NextReport isolated proof of concept

This experiment evaluates [`nextreport/engine`](https://github.com/nextreport/engine) at exact commit `fb79bb5c9d4fd07548cf40ff43f49e4fa2517258`. It is not an EMS production dependency and must not be treated as one.

## Scope

- Use only the invented `fixtures/report.json` and `fixtures/data.json` in this directory.
- Clone and test NextReport in runner temporary storage, never inside `web/` or production backend modules.
- Test upstream install/build/lint/typecheck/test, package tarball boundaries, a React 18.3.1 + Vite 5.4.21 designer embed, and synthetic multi-page HTML/PDF generation.
- Test `react-konva` 18.2.16 only through a temporary override in the disposable NextReport clone; do not change EMS's React or lockfiles.
- Store the JSON result and logs under `$RUNNER_TEMP/ems-nextreport-poc/`; the job summary captures gate results, package-distribution and npm visibility, React dependency resolution, and diagnostic output tails so the important evidence remains visible after the runner workspace is discarded.

## How it runs

`backend/package.json` keeps the existing backend test command and its 120-second per-test timeout unchanged, then chains `npm run test:nextreport-poc` only after the complete backend/PostGIS test suite succeeds. The new script invokes `experiments/nextreport-poc/run.mjs` as a separate Node process, so the long POC is not subject to `node --test --test-timeout=120000`.

The runner executes only when all of these match: `GITHUB_ACTIONS=true`, `GITHUB_WORKFLOW=Update and set up`, `GITHUB_EVENT_NAME=push`, `GITHUB_REF=refs/heads/main`, and root `version.json` is exactly EMS-0035 / sequence 35. Local runs, post-publication `workflow_run` CI, other workflows and later releases exit as a clean skip before creating artifacts or contacting the upstream repository.

The runner has a 28-minute internal budget. The updater candidate job has a 50-minute maximum; normal backend tests execute first, the bounded POC runs second, and the preflight then continues to web tests and production build. Its outcome is diagnostic and non-blocking: `NO_GO` and `INCONCLUSIVE` are valid POC findings, not publication failures and not production approval. An unexpected runner exception or inability to write the result report is recorded as a critical `NO_GO` and leaves a diagnostic report.

## Expected outputs

- `$RUNNER_TEMP/ems-nextreport-poc/report.json`
- `$RUNNER_TEMP/ems-nextreport-poc/logs/*.log`
- `$RUNNER_TEMP/ems-nextreport-poc/packed-workspaces/*.tgz`
- `$RUNNER_TEMP/ems-nextreport-poc/designer-desktop.png`
- GitHub Actions job summary section `EMS-0035 — NextReport isolated proof-of-concept`

Manual designer interaction, accessibility, drag/drop, keyboard, visual, tablet/phone usability, license inventory and production hosting acceptance remain necessary even when automated checks pass.

## Mandatory exit decision

If a critical gate fails or requires a substantial incompatible fork, stop. Evaluate another open-source engine or build a separate EMS-owned engine repository with independent CI, tests, versioning, license and package/API boundaries. Do not force NextReport into the EMS application merely because the POC exists.
