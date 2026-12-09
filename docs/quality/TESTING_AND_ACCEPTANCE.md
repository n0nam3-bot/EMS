# Testing and Acceptance

A test result is evidence only for the command and environment actually run. Read [`HANDOFF.md`](../../HANDOFF.md) for the latest observed CI status and [`DEPLOYMENT.md`](../../DEPLOYMENT.md) for the current Node/PostgreSQL service configuration.

## 1. Repository checks

From the repository root:

```bash
node scripts/check-project-map.mjs
```

Run this after updating `PROJECT_MAP.md` or `project-map.json`. It validates that mapped repository-relative files exist and that map entries are safe and unique within each scope.

## 2. Backend checks

CI uses Node.js 26 and PostgreSQL 16 with PostGIS. From `backend/`:

```bash
npm ci --no-audit --no-fund
TEST_DATABASE_URL="postgres://<test-owner>:<test-password>@127.0.0.1:5432/<empty-disposable-db>" npm test
```

`npm test` discovers `tests/*.test.js` and runs the backend suites serially. Integration setup may rebuild the test schema with `DROP SCHEMA public CASCADE` and may reset test-role credentials. The database must be empty/disposable and must not contain records worth preserving.

Never point backend tests at production, the live database, staging with useful data or any database the owner needs to keep.

## 3. Web checks

From `web/`:

```bash
npm ci --no-audit --no-fund
npm test
npm run build
```

Vitest runs the browser/component test suite. The production build checks Vite compilation and bundling; it does not prove visual usability or successful deployment.

## 4. Candidate-release checks

The protected Protocol v3 candidate preflight runs the backend/PostgreSQL/PostGIS test suite, web test suite and production build before source publication. Database DDL is not part of a routine package. A manifest-declared migration requires separate explicit owner approval after candidate tests.

After publication, the separate EMS CI workflow must pass against the apply commit. Do not use an earlier green CI run as evidence for a newer commit.

## 5. Acceptance beyond automated tests

For a UI or workflow change, define and verify relevant acceptance criteria:
- Correct role and tenant access, including denied/cross-tenant cases.
- Successful, invalid, duplicate and interrupted actions.
- Loading, empty, error and recovery states.
- Audit/event trail and data persistence.
- Desktop, tablet and actual phone layout where relevant.
- Both Light and Dark themes for changed screens.
- Keyboard/focus and touch target behavior.
- No clipping, hidden controls, inaccessible selections or accidental data loss.

A source build or green test suite is not owner acceptance and is not proof that the product is ready for real EMS operations.

## 6. Evidence labels

Record outcomes as one of:

- **Source-reviewed:** file/commit was read; no test claim.
- **Locally executed:** exact command and environment observed.
- **Candidate preflight passed:** protected updater records tests/build as passed.
- **Post-publication CI passed:** EMS CI passed against the apply commit.
- **Production deployed:** existing Release Manager/Vercel deployment completed.
- **Live version confirmed:** `/api/version` and user-facing panels agree.
- **Owner accepted:** owner/browser acceptance recorded.

Never promote one status to another without evidence.
