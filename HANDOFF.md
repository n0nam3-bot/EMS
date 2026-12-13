<!-- EMS-HANDOFF-META {"format_version":1,"project_id":"n0nam3-bot/EMS","release_id":"EMS-0056","release_sequence":56,"revision":56} -->
# EMS Handoff — Current Project State

## 0.1 Mandatory source verification
Before every task or release:
1. Resolve the full 40-character `main` SHA. Prefer `git ls-remote https://github.com/n0nam3-bot/EMS.git refs/heads/main` or a full Git fetch. If Git transport is unavailable, fetch a cache-busted `https://github.com/n0nam3-bot/EMS/commit/main.patch?cachebust=<unique>` and verify its first `From <SHA>` line, subject, date and parent. Do not infer `main` from a cached branch page or an upload-only commit.
2. Read the complete SHA-pinned `HANDOFF.md`, `AGENTS.md`, `PROJECT_MAP.md`, `docs/README.md`, `docs/architecture/INVARIANTS.md`, `docs/architecture/SOURCE_INVENTORY.md`, `version.json`, `.ems-project.json`, the latest deployment receipt, release audit and `.github/workflows/update-and-setup.yml`.
3. Follow the current product roadmap and relevant architecture/test documents. Compare the latest documented release state with immutable Git history and read every commit newer than the last applied release.
4. Reconcile immutable `main`, `version.json`, `.ems-project.json`, deployment receipt, candidate preflight, post-publication CI, Vercel Production and live `/api/version`. These are separate evidence states; never infer one from another.
5. Before deleting, renaming or moving paths, inspect the live Protocol v3 updater and prove the manifest, backups and ZIP membership match its exact requirements.

The public repository is the source of truth. The owner works through the GitHub web UI on a phone: provide one validated Protocol v3 ZIP for `uploads/`; do not require local Git, extraction or individual-file uploads. Do not commit to the repository on the owner's behalf.

## 0.2 Applied baseline entering EMS-0056
- Immutable `main` HEAD before this release: `a4d21ef09705ec92dc0dd9e568a6e4f6f637b74a`, subject `Apply EMS-0055 (validated EMS update)`, dated 2026-12-13 17:24:19 UTC.
- Root `version.json` is EMS-0055, sequence 55, backend build 23. `.ems-project.json` records HANDOFF revision 55, Protocol v3 `merge_current`, release state `applied`, and `requires_database: false`.
- EMS-0055 archive: `EMS-0055-shared-control-state-fixes.zip`; SHA-256 `b1231bab1bb0fca6d2f5b0fe1da67eda19392b43ee001ec79f560316e1082b52`. Its deployment receipt is `releases/EMS-0055/deployment-receipt.json` and records successful candidate backend/PostgreSQL 16 + PostGIS tests, all web tests and production build.
- The owner reported the four EMS-0055 visual issues appear better and asked to continue. Treat this as owner-reported improvement, not exhaustive sign-off of every theme state.
- Vercel Production alignment and live `/api/version` are separate verification gates and are not confirmed by this package preparation.

## 0.3 EMS-0056 — Dispatch Outcome Reconciliation
- Release: `EMS-0056-dispatch-outcome-reconciliation.zip`; Protocol v3 schema 3; sequence 56; previous sequence 55; HANDOFF revision 56; `project_registry.mode: merge_current`; `requires_database: false`.
- Source base is immutable `main` commit `a4d21ef09705ec92dc0dd9e568a6e4f6f637b74a`.
- The focused gap is ambiguous outcomes for existing Dispatch writes: a request can reach the server and commit, while the browser loses the response or receives HTTP 408/5xx. The previous client guard coalesced only in-flight writes and did not require authoritative list reconciliation before another attempt.
- EMS-0056 updates `web/src/dispatch_reliability.js` and `web/src/DispatchReliability.jsx`, and creates `web/src/__tests__/dispatch_outcome_reconciliation.test.js`.
- For the existing Dispatch write routes (incident creation, incident assignment/release/cancel/complete and unit status), a network exception or HTTP 408/5xx marks the action outcome uncertain. The identical action is blocked until authenticated GET reads of both `/incidents` and `/units`, started after the failure, return successful JSON arrays.
- The existing `ems-calls-changed` invalidation event requests the established Dispatch refresh. The server-backed lists remain authoritative; no client-side action is replayed. The status wording explicitly asks the dispatcher to verify the incident and assignment before retrying and never claims the failed action succeeded or failed definitively.
- HTTP success without a valid list-shaped JSON response does not clear the retry guard. Reads already in flight before the uncertain write cannot satisfy reconciliation.
- Request-body-derived write keys remain internal to in-memory Maps/Sets. They are not included in emitted event details, browser snapshots or refresh-event payloads.

## 0.4 Scope limits and known technical debt
- This is a client-side ambiguity/reconciliation safeguard, not durable server-side idempotency. The retry guard is held in memory and resets if the Dispatch page is reloaded; no durable operation ledger or server idempotency-key contract is added in this release.
- No offline write queue, automatic replay, write retry, optimistic success, database migration, backend/API route change, permission change, tenant-policy change or account reset is included. `backend_build` remains 23.
- The guard covers the current Dispatch write routes classified in `dispatch_reliability.js`. New Dispatch write endpoints must be reviewed and added to that classification and its regression coverage before use.
- The existing authenticated REST reads remain authoritative. Realtime/browser events are metadata-only invalidation hints and never carry incident details or request bodies.

## 0.5 Verification evidence for this package
- Local one-off Node harness: five focused scenarios passed, covering lost response, HTTP 504, pre-failure read exclusion, invalid/malformed list responses, and browser-event privacy.
- `node --experimental-default-type=module --check web/src/dispatch_reliability.js`: passed.
- `node --experimental-default-type=module --check web/src/__tests__/dispatch_outcome_reconciliation.test.js`: passed.
- TypeScript `transpileModule` JSX parse of `web/src/DispatchReliability.jsx`: passed.
- The first hosted EMS-0056 candidate preflight reached the web tests and failed on test-harness integration (not on a reported production assertion): the wrapped `window.fetch` was incorrectly asserted as a Vitest spy; the existing `dispatch-reliability-layout.test.jsx` module mock omitted the newly imported message helper, cascading into the header status lookup failures. The corrected package asserts against the original fetch spy and uses a partial module mock that retains the real helper export; it also adds explicit rendering coverage for uncertain and reconciled action messages.
- The manual Node harness covers five reconciliation scenarios and passed before this test-only correction. Both JavaScript source files pass syntax checks and the updated JSX passes parsing. The complete repository Vitest suite, backend/PostgreSQL 16 + PostGIS suite and production build must pass in the Protocol v3 candidate preflight before source publication.
- No production database or real agency data was accessed or changed.

## 0.6 Clinical, security and operational limits
- EMS remains in development and is not approved for real patient or staff information. Use invented/demo data only. Do not claim live clinical readiness because a migration or CI succeeds.
- PostgreSQL is authoritative for operational and clinical state. Tenant identity comes only from the authenticated session and transaction-local tenant context; every query remains tenant-scoped and every authorization check server-side.
- Preserve MFA, session revocation, role checks, RLS, hash-chained audit integrity, append-only incident history, mutual-aid grants/redaction and finalized-PCR protections. Frontend navigation is not an authorization boundary.
- Never put patient values, real staff details, credentials, KMS material, bearer tokens, database dumps or confidential agency data in Git, ZIPs, tests, logs, screenshots or metadata. Secrets belong only in the approved hosting secret manager.
- Root `version.json` is the sole application-version authority. `.ems-project.json` is the Protocol v3 registry; every release uses `project_registry.mode: merge_current`.
- Normal releases use one schema-v3 archive named `EMS-####-<lowercase-title-slug>.zip`, directly in `uploads/`. Do not include `.github/workflows/`, nested directories, `.sql`, `.pem`, `.key`, `.env` or another ZIP in an ordinary update archive. Do not use the retired root `ems-update.zip` convention.
- Ordinary upload commits trigger validation automatically. Manual dispatch is only for retrying the exact pending `uploads/<filename>.zip` path or an explicitly approved exceptional action. Keep company and platform-admin setup disabled unless a separate account-bootstrap task requires it.
- Candidate preflight, production DDL approval, source publication, post-publication EMS CI, Vercel Production, live `/api/version` and owner/browser acceptance are distinct gates.

## 0.7 Next action
- Upload the single EMS-0056 ZIP directly to `uploads/` on `main`; do not manually dispatch the updater for this ordinary no-DDL release.
- Review the automatic candidate backend/PostGIS tests, full web tests and production build. Only after those pass should the updater publish the source changes.
- After application, verify the separate post-publication EMS CI, Vercel Production and live `/api/version`. Then test the uncertain-outcome behavior in a demo/test environment: simulate a dropped write response and a 5xx, confirm the identical retry is blocked, confirm both authoritative reads restore current state, and verify the UI still asks for human confirmation before an explicit retry.
- Keep durable server-side idempotency and the broader incident-to-field lifecycle as separate, later increments requiring their own architecture and acceptance review.
