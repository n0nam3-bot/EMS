# HANDOFF — EMS Dispatch & Operations Platform

> **Read this entire file at the start of every new chat.** It is the project's operating record: current state, architecture, invariants, known issues, owner decisions, roadmap and delivery workflow. If it conflicts with `README.md`, `DEPLOYMENT.md`, `backend/README.md` or `docs/DISPATCH_SPRINT1.md`, use this file and correct the conflicting document when appropriate.

| | |
|---|---|
| Repository | <https://github.com/n0nam3-bot/EMS> — public, default branch `main` |
| Clone URL | `https://github.com/n0nam3-bot/EMS.git` |
| Live site | <https://ems-delta-indol.vercel.app/> |
| Current working baseline | **`df8ff93`** — owner identified this as the current `main` HEAD on 2026-12-04; use it as the baseline for this handoff refresh. |
| Commit details | `df8ff93` (“Apply update”), parent `d25a34c`; 8 files changed, 210 additions and 50 deletions. |
| Backend build number at `df8ff93` | **13**, read from `backend/server.js` (`/health` and `/api/health`). The UI delivery prepared in this chat increments the source marker to **14**; the live Vercel value remains unverified until deployment. |
| Last full automated verification recorded before `df8ff93` | 2026-11-29: backend 90/90, web 72/72, web build passed. `df8ff93` also changes test files, so those totals must not be presented as a fresh run against `df8ff93`. |
| Live deployment status | **Unverified for `df8ff93`** until the owner checks the workflow and `/api/health`. The homepage URL is known; do not infer the deployed build from the source commit. |

## Evidence labels

- **[verified]** — actually run or observed, with date and environment stated.
- **[code]** — read in the source; not executed.
- **[owner]** — reported or decided by the owner.
- **[docs]** — stated by another project document; not independently confirmed.
- **[unverified]** — not checked. Never upgrade this label without evidence.

---

## 0. Paste this at the start of a new chat

```text
Project: EMS dispatch and operations platform.
Repo: https://github.com/n0nam3-bot/EMS.git (branch main)
Direct handoff: https://github.com/n0nam3-bot/EMS/blob/main/HANDOFF.md
Live site: https://ems-delta-indol.vercel.app/

Read HANDOFF.md completely, and follow AI Agent Execution Rules and Architecture & Invariants. Preferred: clone the public repo and compare git log --oneline -8 with this handoff. If the execution environment cannot clone, use the public GitHub main/commit pages and raw.githubusercontent.com URLs to inspect the same current branch files. Verify the current main HEAD SHA from GitHub before editing, then inspect the full diff from the handoff baseline. Do not ask the owner for a repository ZIP merely because git clone is unavailable.

The owner works only through the GitHub web UI and does not use local Git. Give click-by-click instructions. Deliver only the changed files in a delta-only ems-update ZIP, with repo-relative paths and the updated root HANDOFF.md.

Clearly separate what you ran, what you only read, and what remains unverified.
Today I want to: ...
```

---

## 1. AI Agent Execution Rules

1. **Start from the repository's current `main` HEAD.** Preferred: clone `https://github.com/n0nam3-bot/EMS.git` and run `git log --oneline -8`; compare `git log -1` with the newest entry in §15. If cloning is unavailable in the execution environment, inspect the public GitHub `main` page, commit history and commit diff, then read the complete files being touched through `raw.githubusercontent.com/n0nam3-bot/EMS/main/...`. Verify the current HEAD SHA from GitHub before editing. Never ask the owner for a repository ZIP just because cloning is unavailable; the public URLs are the source. If any required current file or diff cannot be retrieved, stop before editing and clearly identify the missing evidence. Do not use a stale upload, an earlier chat, or memory as the code baseline.
2. **Read every file you will touch at current HEAD.** Never reconstruct a whole source file from memory or an earlier copy. Make the smallest targeted change that solves the task.
3. **Preserve existing working behaviour.** Do not replace unrelated screens, workflows, APIs, architecture or styling. Do not silently revert or omit changes already on `main`.
4. **Test before and after.** Backend tests require a disposable PostgreSQL database with PostGIS. Run every backend suite, including `tests/dispatch-lifecycle.test.js`; run web `npm test` and `npm run build`. State exact commands, counts and failures. Do not say a test passed if it was not run.
5. **Label every claim** as verified, code-read, owner-reported or unverified. Do not claim to have checked Vercel, Neon, GitHub Actions, production environment variables or live records unless you actually did.
6. **Owner workflow is GitHub-web-UI-only.** Do not require the owner to install Git, use a terminal, clone locally, or apply a command-line patch. Give numbered, tap-by-tap/click-by-click steps.
7. **Deliver delta-only.** The ZIP must contain only changed/new files, at their exact repo-relative paths, with no wrapper directory. Include the updated root `HANDOFF.md`. The ZIP name must begin `ems-update`. List deletions separately because unzipping cannot delete files. Do not include new `.sql` files or `.github/workflows/*` files in a routine ZIP.
8. **Database changes go only in `UPGRADE_SQL` in `backend/scripts/upgrade.js`.** Make them idempotent. Any new tenant table requires RLS and `tenant_isolation`, explicit runtime-role grants, and append-only revokes where applicable. Test upgrades against an existing database, not only a fresh one.
9. **Never rotate `SESSION_SECRET` casually.** It signs sessions and derives the current MFA encryption key. Rotation without a key migration/re-enrolment plan can lock out every user.
10. **Bump `build` in `backend/server.js` for every application release.** Tell the owner the expected value. A green `/api/health` response proves neither that the database schema is current nor that call creation works.
11. **No secrets, real patient information or real staff information in this public repository, sample data, screenshots, tests or ZIPs.** The long-term goal is to support real patient and staff information, but the current platform is not approved for that use (§11.11).
12. **Keep this handoff true.** Whenever a delivery changes status, an issue, roadmap, environment variable, pipeline or owner decision, update the relevant section and §15 in the same delivery. When a known issue is fixed, record the commit and evidence; do not simply delete its history.
13. **Do not change dispatch permissions in the current development phase.** The owner explicitly deferred the proposed permission-matrix work. Keep the existing authorization gap visible as a serious known issue; revisit it before any real-data pilot or operational use. No proposed matrix is approved yet.
14. **Do not invent the reason for the November 8 rollback.** The owner does not remember why it happened. Treat the cause as unknown; historical technical explanations remain hypotheses only.

---

## 2. Current State

### 2.1 Product and stack

EMS is a multi-tenant EMS dispatch and operations platform. It includes call intake, a dispatch board, unit assignment and status, OPS/crew management, field-unit workflow, ePCR, QA/QI, scheduling, fleet and inspections, response-time reporting, compliance, and platform administration. New York is the reference regulatory implementation; other jurisdictions would need their own validated rules.

**Stack [code]:** Node.js and Express 4; PostgreSQL 16 with PostGIS, pgcrypto and pg_trgm; React 18, Vite 5 and Tailwind 3; Leaflet loaded from a CDN; `node --test` for backend tests; Vitest, Testing Library and jsdom for web tests. Socket.IO code is disabled on Vercel; screens poll for updates.

**Deployment shape [code/docs; production status unverified]:** GitHub `main` → Vercel (Express backend and Vite web app, `/api/*` routed to backend) → Neon PostgreSQL. The repository is public. Owner changes are made through GitHub's web UI and the repository's manual “Update and set up” Actions workflow.

### 2.2 State at commit `df8ff93`

- **Dispatch Sprint 1 reliability work is restored** and the owner previously confirmed the restored build live on 2026-11-25 (`build` 10). Later source records build 13; current production deployment still needs a fresh check.
- **Manual map pinning is supported** for pickup and destination. A dispatcher can place or drag a pin when the address is not returned precisely by the geocoder. A manual pin is retained when the typed address is edited; a search-derived pin is cleared when its source text changes.
- **The map picker supports nearby/cross-street searching.** It passes the map's current centre as search context. In `df8ff93`, the geocoder route forwards optional `span`, and Nominatim bounds that preference to 0.005–0.5 degrees. This is a geographic preference, not a hard result filter. A human-dropped pin remains the way to select an exact spot the services do not know.
- **The `df8ff93` source sets backend build 13** in `backend/server.js` [code]. This is not proof that build 13 is live.
- The latest documented full sandbox test run is 2026-11-29: backend 90/90, web 72/72 and web build passed. Those are historical results; commit `df8ff93` changes geocoding and web test files, so rerun against the exact current HEAD before using those totals as current.
- **New Call window controls and title contrast**: the prepared UI delta adds a full-window expand/restore control to the existing New Call header, keeps the existing minimize-to-draft-tray action, preserves the underlying draft state, and explicitly styles the title. The DOM/layout behaviour has not yet been exercised in a real browser.
- **Appearance settings**: the prepared UI delta adds a Settings → Appearance panel with Dark and Light choices and cross-console light-palette overrides. The choice is stored per signed-in user in that browser's local storage, so it survives reload/sign-out/sign-in on the same browser. It is **not cloud-synced across devices**; account-backed preference storage requires a future user-profile migration/API. The rendered coverage still needs a browser audit across each console.
- **Future data goal:** the owner intends EMS eventually to handle real patient and staff information. That is a future product goal, not permission to use real data now. Keep all development and testing on invented data until the readiness gates in §11.11 are satisfied.

### 2.3 What `df8ff93` changed

GitHub identifies `df8ff93` as “Apply update”, parent `d25a34c`, with 8 files changed (+210/−50). The commit includes `HANDOFF.md`, geocoding route/service changes, `backend/server.js`, geocoding tests, web render tests, `web/src/consoles/call_form.jsx`, and removal of the previous tracked `ems-update.zip`. `backend/server.js` changes the health build value from 12 to 13.

**Verification boundary:** this handoff refresh reads the commit and raw source. It does not run the project's backend or web suites and does not establish the live Vercel deployment state. Do not add fresh test totals or claim live verification without running/checking them.

---

## 3. Owner Workflow and Product Preferences

- The owner works exclusively through the GitHub web UI. Do not make local Git usage part of the owner's steps.
- Deliver a delta-only ZIP, named `ems-update.zip` (or a browser-renamed `ems-update (1).zip`), with repo-relative paths and no wrapper folder. Include root `HANDOFF.md` whenever it has changed.
- The owner uploads the ZIP through GitHub's **Add file → Upload files** workflow and starts **Actions → Update and set up → Run workflow**.
- Give clear click-by-click steps and say exactly which files are in the ZIP and which files, if any, must be deleted manually.
- Do not include unchanged files “for convenience”. Do not deliver a full repository ZIP as an incremental update.
- Maintain the existing EMS look and working features unless a change explicitly targets them. Keep UI usable on desktop and mobile; test actual sizing/scrolling when browser tooling is available.

### Owner-confirmed decisions

| Topic | Current decision |
|---|---|
| November 8 rollback reason | Unknown; owner does not remember. Do not infer a cause or attempt to reconstruct the rollback. |
| Long-term data use | EMS is intended eventually to support real patient and staff information. It is **not approved for real data today**. |
| Dispatch permission changes | Deferred while EMS is still in development. Do not change the current permission matrix now. Revisit before any real-data pilot or operational use. |
| New Call desktop window | Add expand-to-page, restore-to-compact and minimize states; minimizing must preserve the draft. |
| New Call title contrast | Fix black title text in dark mode with an explicit theme-appropriate foreground. |
| Appearance | Add user-selectable dark/light appearance in Settings. The current delta stores a per-user preference in browser local storage; cross-device synchronization is not included because the current backend has no preferences field/API. Apply consistently across all screens and plan account-backed sync separately. |

---

## 4. Delivery Pipeline and Runbooks

### 4.1 Existing update flow

1. Owner uploads `ems-update*.zip` to the repository through GitHub's web UI.
2. Owner runs **Actions → Update and set up**.
3. The workflow unpacks the ZIP into the repository, deletes the ZIP, commits “Apply update”, and pushes to `main`.
4. Vercel sees the push and redeploys the backend and web app.
5. When selected, the workflow upgrades the database and can optionally create/reset the company owner and create a platform admin.

### 4.2 Instructions to give the owner

1. Upload the supplied `ems-update.zip` through **Add file → Upload files** and commit it.
2. Open **Actions → Update and set up → Run workflow**.
3. Leave **Set up / upgrade the database too** ticked for routine releases (the upgrade is intended to be repeatable).
4. Untick **Create / reset the company owner login** for routine releases. Ticking it resets the owner password to `ADMIN_PASSWORD`, clears lockouts, reactivates the account and rewrites owner name/email from the workflow fields.
5. Leave the platform administrator email blank unless creating a platform administrator.
6. Wait for every workflow step to finish. If a step fails, have the owner share that step's log; do not assume the app and database are in sync.
7. After deployment, open `https://ems-delta-indol.vercel.app/api/health` and check the expected `build` and `sessionSecret: "valid"`. This is a code/config check, not a schema or workflow proof.
8. For a dispatch release, create a synthetic test call and assign a correctly staffed, available unit. Do not use real patient or staff data for this smoke test.

### 4.3 Pipeline limitations

- Unzipping overwrites/adds files; it does not delete or rename old files. List deletions separately and have the owner remove them in GitHub.
- New `.sql` files are ignored by the current `.gitignore`/workflow path; put later DDL in `UPGRADE_SQL` in `backend/scripts/upgrade.js`.
- Do not include `.github/workflows/*` in a routine ZIP. Workflow changes must be made by the owner in the GitHub web UI.
- The workflow does not run backend/web tests. Tests must be run before packaging when the execution environment permits.
- The workflow pushes application files before completing the database step. A new deployment can briefly run against an old schema; the owner must wait for all steps to go green and test a synthetic call.
- The workflow's “Create / reset the company owner login” option defaults on; remind the owner to untick it for routine updates.

### 4.4 Database migration invariant

All later database DDL belongs in idempotent SQL inside `UPGRADE_SQL` in `backend/scripts/upgrade.js`. Existing-database releases run this upgrade path; they do not replay all base migrations.

Any new table containing `tenant_id` must:
1. Enable row-level security and the `tenant_isolation` policy.
2. Be added to the explicit `GRANT` list for `ems_app_runtime`.
3. Be added to the `REVOKE UPDATE, DELETE` list if append-only.
4. Be tested by upgrading a database made from the previous commit, then running the new upgrade at least twice, then exercising the affected API using the restricted runtime role.

Tests may blanket-grant the runtime role during test setup and therefore miss a missing production grant. A passing test suite alone is not sufficient evidence for a new table.

### 4.5 Rollback

- Code rollback: use a known-good Vercel deployment if available.
- Source correction: build a small corrective ZIP from exact files at an exact commit and state the exact files to delete.
- **Never** upload an old repository ZIP or restore a stale whole-repo snapshot. The November history demonstrates that this can erase unrelated, already completed work.

---

## 5. Architecture & Invariants

### 5.1 Repository layout (key files)

```text
.github/workflows/update-and-setup.yml   manual update/setup workflow
vercel.json                              backend/web routing
backend/server.js                        Express entry point and /health build number
backend/backend_db.js                    pool, withTenant(), RLS/isolation checks
backend/backend_auth.js                  sessions, auth and role helpers
backend/backend_mfa.js                   TOTP/recovery codes and MFA encryption
backend/backend_dispatch.js              call/unit lifecycle rules and timeline helper
backend/backend_geocode.js               Census + Nominatim search
backend/backend_routes_*.js               API routers by domain
backend/migrate.js                       first-time schema migrations/runtime role
backend/migrations/*.sql                  base schema (fresh database only)
backend/scripts/upgrade.js                UPGRADE_SQL; only later DDL path
backend/scripts/upgrade_dispatch.js       incident_events/call timeline DDL
backend/scripts/bootstrap.js              company and owner bootstrap
backend/scripts/bootstrap_platform.js     platform admin bootstrap
backend/tests/*.test.js                   backend test suites
web/src/App.jsx                           login, session, navigation and role-to-screen mapping
web/src/api.js                            API client and bearer-token handling
web/src/consoles/*.jsx                    application screens and shared UI
web/src/consoles/call_form.jsx             call intake, address search and manual pin picker
web/src/consoles/map_kit.jsx               shared Leaflet helpers
web/src/__tests__/render.test.jsx          web rendering/interaction tests
```

### 5.2 Multi-tenancy and database

- **Database row-level security is the tenant boundary.** Company-owned tables use `tenant_id`, RLS and `tenant_isolation`, with the current tenant set by `withTenant()` per transaction.
- Two database logins are used: migration/owner credentials for schema/bootstrap, and restricted `ems_app_runtime` credentials for the API. The runtime role must not bypass RLS.
- Authentication before a tenant is known uses specific `SECURITY DEFINER` functions; do not create casual cross-tenant query paths.
- Audit records, unit status history, PCR amendments/events, checks and other evidence tables are append-only for the runtime role. Do not add update/delete capability without a documented design decision.
- Audit records are hash-chained per company. Actions and refused requests are recorded; never log patient values or secrets.
- Use `withTenant()` for tenant data; do not rely on frontend filtering or a client-provided tenant identifier.

### 5.3 Authentication and sessions

- Company sign-in is password plus mandatory authenticator/MFA. Passwords use scrypt. The platform-admin session is separate.
- `SESSION_SECRET` signs HS256 sessions and is also the root key for current MFA-secret encryption. Never rotate it without a migration and re-enrolment plan.
- Requests re-check the user, company and current role so deactivation and role changes take effect promptly.
- The browser currently stores the session in `localStorage["ems:session"]` (security issue §11.12).
- The role list includes `dispatcher`, `crew`, `supervisor`, `qa_qi`, `compliance_officer`, `biller`, `it_admin` and `read_only_auditor`. Users may hold multiple roles; clinical field levels include MVO, EMT, AEMT and paramedic.

### 5.4 Authorization reality — do not misrepresent it

The frontend menu is a presentation filter, not a security boundary. Server-side authorization must decide every action.

At `df8ff93`, dispatch/incident operations still have a known authorization gap: incident routes and some unit status operations accept broader access than the intended product policy. The owner has explicitly deferred changing dispatch permissions during the current development phase. Keep the gap visible; do not silently change roles or claim it is safe. Revisit and resolve it before any real-data pilot or operational use.

### 5.5 Realtime behaviour

Socket.IO code exists but is disabled on Vercel; no console currently relies on push updates. Dispatch/field screens poll about every 10 seconds and OPS about every 15 seconds. A future real-time design requires a separate always-on host or managed pub/sub; do not assume sockets are active on Vercel.

### 5.6 Maps, routing and geocoding

- `GEOCODE_ENABLED=true` is required for server address search. The server uses the US Census geocoder and OpenStreetMap Nominatim.
- The web map uses Leaflet 1.9.4 from a CDN. Route/ETA uses the public OSRM demo service. Optional traffic display requires `VITE_TOMTOM_KEY`. These free public services have no production SLA.
- The optional geocoder `span` narrows the geographic preference around a supplied point. It is clamped to 0.005–0.5 degrees and is not a hard filter.
- Manual pin placement is supported for pickup and destination. Manual coordinates remain tied to the dispatcher-selected position, while search-derived pins are tied to the searched text.
- Each Leaflet map must remain in its own stacking context (`isolation: isolate`) so Leaflet's high z-index layers do not cover dialogs or sheets.
- A manually placed pin is not reverse-geocoded yet; the typed address can differ from the nearest mapped address. Treat the coordinates as manually selected, not independently address-verified.

### 5.7 Web app and appearance

- The app is a hash-routed single page; `ROLE_VIEWS` in `web/src/App.jsx` controls the menu only.
- `App.jsx` currently uses a fixed dark colour palette. Console components also contain inline colour values; there is no full-application appearance setting at `df8ff93` [code].
- A future light theme must centralize/shared-theme tokens and cover every screen, dialog, form, map overlay, input, text and status state. Do not add a toggle that changes only the top-level background.
- The user's requested preference should persist per user. Check the existing account/settings architecture before choosing storage; browser-only storage may not follow the user to another device.

---

## 6. Domain Model and Vocabulary

| Term | Meaning |
|---|---|
| Company / agency / tenant | One customer. Company-owned records must be isolated by database RLS. |
| Unit | A crewed team (e.g. Medic 1) with BLS, ALS or CCT capability. A unit is not the physical ambulance. |
| Fleet vehicle | The physical ambulance in `fleet_vehicles`. OPS assigns it to a crewed unit; vehicles are offered only when in service and free. Inspections belong to the vehicle. |
| Crew seat | `driver` or `non_driver`; at most three people per unit. Field level/certification rules constrain staffing. |
| Incident / call | `emergency_911`, `ift_scheduled`, `ift_on_demand` or `mutual_aid`; priority is critical, emergent, urgent or routine. Has a scene and optional destination. |
| Assignment | `incident_unit_assignments`, with primary, ALS intercept, support or mutual-aid role. Database constraints prevent multiple active primary assignments and one unit taking multiple active calls. |
| Call timeline | Append-only `incident_events`, written with lifecycle changes. It contains operational event metadata, not patient narrative. |
| ePCR | Draft → submitted → QA approve/reopen → finalized. Finalized charts are locked; amendments are separate records. |
| Mutual aid | Time-limited read-only access to a shared call; patient/contact fields are redacted. |
| Unit position | Often inferred from call status unless a recent/opted-in location fix exists. Inferred map positions are dashed. Vehicle-bound AVL is future work. |

Unit status moves follow the existing lifecycle rules in `backend_dispatch.js`. Do not bypass them in UI code or create a new direct status path. Overrides require the applicable elevated role and a written reason recorded in the audit log. Do not casually change certification, crew/vehicle ownership, unit/vehicle identity or append-only evidence semantics.

---

## 7. API Map and Current Role Notes [code]

All application routes are under `/api`. Sign-in/challenge routes are public; other company routes require a session; platform routes require the separate platform session. The names below describe the source at `df8ff93`, not a proposed permission matrix.

| Area | Main routes / purpose | Current source-level access note |
|---|---|---|
| Health | `GET /health`, `/api/health` | Public; returns status, build, JWT-key and session-secret status. |
| Sign-in | `/auth/login`, MFA setup/enable/verify | Public challenge flow. |
| Me | `/auth/me`, `/me/stats`, change password | Signed-in company user. |
| Incidents | list/read/create/update/cancel/assign/release/complete, plus `/incidents/:id/events` | Any authenticated role at this baseline; known gap §11.2. |
| Mutual aid | grant/revoke | Supervisor and compliance officer. |
| Units/location | list, status and location | Status route has limited own-unit handling for primary crew role; known access gap remains. |
| Admin/staffing | users, units, crew seats, certifications, roster | ADMIN/STAFFING helper sets in backend; do not infer from UI alone. |
| Geocoding | `GET /geocode?q=&lat=&lon=&span=` | Authenticated user; `GEOCODE_ENABLED` required. |
| Fleet/inspections/facilities | vehicles, checks, saved facilities | Role rules vary by action; inspect router before changes. |
| Schedule | schedule create/update/delete/apply, own schedule | STAFFING for management; signed-in access to own schedule. |
| ePCR | create/read/edit chart, vitals, procedures, meds, disposition, submit | Per-chart access rules. |
| QA | review, approve and reopen | `qa_qi`. |
| Compliance/reports/audit | certifications, PCR review, response report, audit log/verify | Role-specific routes; inspect exact guards in source. |
| Platform | tenant/account management | Platform admin only; deliberately no call/chart read access. |

Backend helper groups documented in source: `ADMIN` = supervisor and IT admin; `STAFFING` = supervisor, IT admin and dispatcher; `AUDIT` = compliance officer and read-only auditor. These groups do not establish a final dispatch authorization matrix.

---

## 8. Web Screens

The `ROLE_VIEWS` menu mapping is in `web/src/App.jsx`; server routes remain the authority.

| Screen | File | Purpose |
|---|---|---|
| Dispatch | `dispatch_console.jsx`, `call_form.jsx`, `map_kit.jsx` | Map, transport queue, unit board, New Call intake, draft tray, assignment/release/complete/cancel and trip preview. |
| OPS | `ops_console.jsx` | Crew/unit seating and assignment of available fleet vehicles. |
| Schedule | `schedule_console.jsx` | Shifts and overlap warnings. |
| Field Unit | `field_unit_console.jsx` | Crew member's own unit, call, status, checks, shifts and profile. |
| ePCR | `epcr_charting.jsx` | Patient-care charting; PHI security gaps remain. |
| QA/QI | `qa_console.jsx` | Submitted chart review and approve/send-back. |
| Reports | `reports_console.jsx` | Response-time reporting. |
| Compliance | `compliance_console.jsx` | Certifications/fleet views and compliance workflow. Investigations may still be demo-only; re-check before changing. |
| Team | `team_console.jsx` | People, roles, certifications, units, vehicles, checklists and saved places. |
| Platform | `platform_console.jsx` | Platform-level company/account management; no incident/chart access. |

### New Call intake and appearance backlog

- Current New Call form supports address search, a Map action for manual pinning, cross-street/nearby search in the pin picker, and a draft tray.
- **Prepared in the current delta [code, not browser-verified]:** an expand/restore control is mounted into the existing New Call header; the existing minimize button remains intact. The form's existing draft state is not replaced or reinitialized by the size change. The panel is raised above the map and triggers a window resize so embedded maps can recalculate.
- **Prepared in the current delta [code, not browser-verified]:** the New Call title is assigned an explicit theme-aware foreground.
- **Prepared in the current delta [code, not browser-verified]:** Settings → Appearance offers Dark and Light. Light mode remaps the shared dark palette values and common form surfaces across the app. Per-user choice is stored in the current browser, not in the account database; it will not roam to another device until an account preferences endpoint/migration is added. A complete visual sweep of every console still requires browser verification.

---

## 9. Testing and Verification

### 9.1 Historical verified results

The following are the latest full test results recorded before commit `df8ff93`; they are historical and must not be represented as a fresh run of that commit:

| Check | Last recorded result | Evidence date |
|---|---:|---|
| Backend tests (isolation, API client, auth/admin, geocode, dispatch lifecycle, manning) | 90/90 passed | 2026-11-29 |
| Web tests (`web/src/__tests__/render.test.jsx`) | 72/72 passed | 2026-11-29 |
| Web `npm run build` | Passed; bundle recorded as 457 kB JS / 133 kB gzip | 2026-11-29 |
| Fresh-database migrate, upgrade twice, bootstrap twice | Passed | Earlier sandbox run; see original delivery history |
| Production-style upgrade of an existing database | Passed for the 2026-11-24 Sprint 1 restore | 2026-11-24 |
| Live smoke test of restored backend | 20/20 operations | 2026-11-24 sandbox |
| Owner production confirmation | Build 10; test call created and unit assigned | 2026-11-25 |

`df8ff93` modifies geocoding and web test files. Exact post-commit totals are **not recorded here** until the suites are rerun against the exact commit.

### 9.2 Required test procedure

- Backend: install with `npm ci`; use a disposable PostgreSQL 16 + PostGIS database; set `TEST_DATABASE_URL`; run `npm test` and separately run `node --test --test-concurrency=1 --test-timeout=60000 tests/dispatch-lifecycle.test.js` if the package script does not include every suite.
- Web: from `web/`, run `npm test` and `npm run build`.
- For DDL: create a database at the previous commit, run migrations/upgrade; switch to the new code; run only `node scripts/upgrade.js` twice; start the backend as the restricted runtime user; test the changed routes.
- Visual/UI work: jsdom does not prove layout. Use a real browser at desktop and phone dimensions when available; inspect z-index, clipping, scroll height, focus, keyboard handling, form preservation and pointer targets.
- Do not point destructive test suites at a database containing information you care about. Test setup can drop the public schema and reset the cluster-wide `ems_app_runtime` password.
- The current workflow does not run tests automatically. A green deployment workflow is not evidence that the test suite passed.

---

## 10. Environment Variables (names only; never put values in this file)

| Where | Variable | Purpose / note |
|---|---|---|
| Vercel backend | `DATABASE_URL` | Restricted `ems_app_runtime` connection. |
| Vercel backend | `SESSION_SECRET` | 32+ random characters; session signing and current MFA encryption root. Never rotate casually. |
| Vercel backend | `GEOCODE_ENABLED` | Must be exactly `true` to enable address search. |
| Vercel backend | `ALLOWED_ORIGIN` | Recommended site origin for CORS. |
| Vercel backend | `PG_POOL_MAX` | Pool size; default 3 on Vercel. |
| Vercel backend | `JWT_PUBLIC_KEY` | Legacy RS256 path; normally unset. |
| Vercel backend | `WS_REVALIDATE_MS` | WebSocket session recheck; sockets are not used on Vercel. |
| Vercel web build | `VITE_API_URL` | Defaults to the site's own `/api`. |
| Vercel web build | `VITE_TOMTOM_KEY` | Optional public traffic map key. It is visible in the browser bundle by design. |
| GitHub Actions | `MIGRATION_DATABASE_URL` | Direct Neon owner/migration connection. |
| GitHub Actions | `RUNTIME_DB_PASSWORD` | Password for restricted runtime role during first setup. |
| GitHub Actions | `ADMIN_PASSWORD` | Company owner password; routine workflow runs must not reset it. |
| GitHub Actions | `PLATFORM_ADMIN_PASSWORD` | Used only when creating platform admin. |
| Tests only | `TEST_DATABASE_URL`, `NO_SHIM` | Disposable database and optional storage-shim diagnostic. |

The owner alone can confirm which variables are currently set in Vercel/GitHub. Do not ask the owner to paste secret values into chat or commit them.

---

## 11. Known Issues (keep numbering stable)

Priority labels: **P0** = unsafe/wrong dispatch-path behaviour; **P1** = important security/reliability/platform gap; **P2** = other product or maintenance debt. Append new issues; do not renumber old ones. Mark fixed issues in §15 with commit and evidence.

### 11.1 Dispatch Sprint 1 restore — fixed, historically owner-confirmed

Sprint 1 was restored in the 2026-11-24 release. The owner confirmed on 2026-11-25 that `/api/health` showed build 10, a test call could be created and a unit assigned. Keep this as history; do not reintroduce the old broken implementation.

### 11.2 Dispatch route authorization — P0, still open; owner deferred changes

Prior probes showed that roles such as `read_only_auditor` could create, assign and complete incidents, and a biller could change unit status. Incident reads also expose patient/contact fields too broadly. This is a material security gap.

**Owner decision (2026-12-04): do not change dispatch permissions yet because the platform is still being developed.** No proposed permissions matrix is approved. Keep the issue open and do not change access in this development task. Before any real patient/staff data, operational pilot or production use, define the matrix, enforce it server-side, redact unnecessary patient/contact fields, and add negative tests per role. The UI menu is not a security control.

### 11.3 Test discovery — P1, partially fixed

The backend `npm test` script has historically used a hand-written file list. A new test can be skipped silently unless added. Confirm the current package script includes all `tests/*.test.js`; prefer automatic directory discovery where compatible.

### 11.4 Documentation drift — P1

`README.md`, `DEPLOYMENT.md`, `backend/README.md`, `docker-compose.yml` and related comments have historically lagged the implementation. `HANDOFF.md` is the current operational source of truth. Refresh the secondary docs when a related feature is changed; do not assume old docs are accurate.

### 11.5 Update pipeline failure modes — P1

The ZIP workflow cannot delete/rename files; new `.sql` and workflow files have special handling; it does not run tests; stale files can erase newer work; and the owner-reset option can change login credentials. Follow §4 and §1 exactly.

### 11.6 MFA key coupling — P1

`SESSION_SECRET` also protects stored MFA secrets. A future independent `MFA_ENCRYPTION_KEY` with key versions is needed before safe key rotation.

### 11.7 Incident data exposure — P1

Incident list/read routes return fields more broadly than the intended role policy. Resolve with the dispatch authorization work before real patient data; do not treat current access as acceptable for PHI.

### 11.8 No continuous integration — P1

Nothing currently guarantees that backend tests, web tests and build run on every push. A CI workflow with PostGIS is proposed; workflow-file edits must be made by the owner in the GitHub UI.

### 11.9 Public free map/geocoding/routing services — P1

OpenStreetMap tiles, Nominatim, US Census geocoder, public OSRM demo routing and CDN Leaflet do not provide a production SLA. Before real operations, evaluate reliable/contractually suitable providers, caching, rate limits, fallback behaviour and terms of use.

### 11.10 No realtime push on Vercel — P2

Polling is the current update mechanism. Decide whether polling plus a stale-data indicator is sufficient or a separate host/managed pub-sub is required.

### 11.11 Not approved for real patient or staff data — P1, hard constraint

The owner has confirmed the **long-term product goal** is to support real patient and staff information. The current platform is **not ready or approved** for that use. Gaps recorded in the source include missing application-level encryption for patient-identifying fields, incomplete ePCR signatures/object storage, missing controlled-substance/protocol workflows, no confirmed BAA-capable hosting, no independent penetration test/security readiness assessment, and audit-chain limitations. The public repository is an additional risk.

Until these gaps are closed and hosting, compliance, security and operational readiness are independently reviewed, use invented/demo data only. Do not place real patient/staff data into the repository, test environment, screenshots, issue reports or chat. A future real-data milestone needs explicit owner approval after readiness gates are met.

### 11.12 Browser/session hardening — P2

The session token is stored in `localStorage["ems:session"]`; scripts running in the page can read it. Content Security Policy/security headers and broader request-rate limiting were not recorded as implemented. Review a safer session/cookie strategy and security headers without breaking MFA/session behaviour.

### 11.13 Repository hygiene — P2

The repository is public. The historical `.gitignore` lacked `node_modules/` and `dist/` and ignores `*.sql` and `*.zip`. Verify current ignore rules before using any local `git add -A`. Keep secrets, generated build artefacts, databases and patient/staff records out of the repo.

### 11.14 Smaller technical debt — P2

Date-only values may shift across time zones; destructive tests reset the runtime-role password; large console files should not be replaced wholesale; response-time metrics depend on recorded assignments/status changes; investigate stale comments and demo-only console sections when touching them.

### 11.15 Code can deploy before database upgrade finishes — P1

The workflow commits/pushes code before the database step completes. New code can briefly run against an old schema. The Sprint 1 call timeline requires `incident_events`; a healthy `/api/health` alone does not prove call creation works. Wait for the database step and run a synthetic call smoke test.

### 11.16 Unit can return available with no crew after a mid-call crew removal — P2

A prior sandbox probe showed that removing crew while the unit is on a call can leave the unit available with zero crew after the call ends, potentially allowing reassignment. Proposed fix R14: reconcile crew and vehicle state whenever a call frees the unit; update fixtures to use properly crewed units.

### 11.17 Geocoder does not know every address — P2, mitigated but not eliminated

Some addresses return only street-level/no exact matches. Manual pinning lets dispatchers select the actual point; nearby/cross-street search helps find the correct block. Reverse-geocoding, better intersection matching, query normalization and failure logging remain future improvements (R15). A manual pin is not a verified postal address.

### 11.18 New Call window and application appearance — P2, owner-requested 2026-12-04

Prepared in the current UI delta (not yet owner-applied or browser-verified):
- Desktop New Call intake can expand to the available viewport and restore to its existing compact dimensions. The existing minimize control is retained; the form's React draft state remains mounted only while open and is still held by the existing draft tray when minimized.
- The title is explicitly assigned a theme-aware foreground.
- Settings → Appearance offers Dark and Light. A shared stylesheet remaps the common dark palette and form controls across consoles. Browser QA is still required to catch any screen-specific hardcoded colours that need additional mapping.
- Preference is keyed by signed-in user and stored in that browser's local storage. Cross-device account synchronization remains open because the backend has no current preference schema/API. No database DDL is included in this UI-only delta.

---

## 12. Roadmap

The owner decides priorities. Large or security-sensitive changes still require explicit agreement. **Current owner-selected UI work is R16/R17. R2 remains an open security issue but its permission changes are explicitly deferred for this development phase.**

### Current owner-selected work

| # | Item | Done when | Size |
|---|---|---|---|
| **R16** | New Call desktop window controls and title contrast (issue 18) | UI controls are included in the prepared delta: expand/restore and the existing minimize-to-tray control; title receives an explicit theme-aware colour. Still requires owner application, browser interaction tests and desktop/mobile layout verification. | M |
| **R17** | Application appearance settings (issue 18) | Settings offers Dark and Light; the prepared delta applies a common palette override and saves a separate preference per signed-in user in the current browser. Remaining work: browser QA across every console, extend the palette where screens have unique hardcoded colours, and add account-backed storage/API if preferences must sync across devices. | M/L |

### Security and reliability work — keep visible; sequence with owner

| # | Item | Notes | Size |
|---|---|---|---|
| **R2** | Enforce roles on dispatch routes | Issue 2. **Deferred by owner on 2026-12-04; do not implement now.** Revisit before real-data or operational use; agree role matrix and field redaction first. | M |
| **R3** | Complete test discovery and add CI | Ensure every backend test file runs; add PostGIS-backed CI plus web tests/build, with workflow changes made by owner. | M |
| **R4** | Refresh secondary documentation | Make README/DEPLOYMENT/backend README and environment examples agree with this file; fix stale comments/compose or remove unsupported claims. | S |
| **R5** | Harden the update pipeline | Owner-managed workflow improvements: safer default for owner reset, schema upgrade ordering/status, explicit deletion support, stale-file protections and robust upgrade script invocation. | M |
| **R6** | Dispatch console reliability UI | Stale-data indicator using `X-Server-Time`, double-submit locks, remove dead capability heuristic, show clear server refusal messages; browser and phone testing. | M |
| **R7** | Reports from call timeline | Compute dispatch/turnout/travel/response using `incident_events` and `dispatched_at`; add per-call timeline view. | M |
| **R8** | Audit-trail screen and Investigations decision | Expose audit records/verification in an appropriate screen; decide whether demo-only Investigations remains. | M |
| **R9** | Realtime decision | Managed pub/sub, separate always-on host, or keep polling with stale indicator. | S to decide; L to build |
| **R10** | Mutual-aid screen and wiring | Build console and connect workflows to the existing grant routes. | M |
| **R11** | Separate MFA encryption key | Add versioned `MFA_ENCRYPTION_KEY` with a safe migration path. | M |
| **R12** | Replace public free geo services | Reliable/contracted or self-hosted tiles, routing and geocoding; caching and visible fallback. | M |
| **R13** | Vehicle-bound location | Register a vehicle device, issue device credentials, add vehicle-keyed location endpoint and map current vehicle position. | L |
| **R14** | Reconcile units when a call frees them | Ensure an empty unit becomes out of service and releases its vehicle after completion/cancel/release; fix test fixtures. | M |
| **R15** | Better address matching/intersections/reverse geocoding | Offer nearest address for dropped pin, improve intersection/query matching, add provider if needed and log unresolved searches. | M |

### Later — only after patient-data readiness gates

PHI field encryption and key management; signature capture on secure object storage; controlled-substance chain-of-custody routes; protocol-document workflows; remaining ePCR schema/workflow gaps; hospital pre-notification; billing/RCM; advanced analytics; certified NEMSIS export and validation; field PWA; facility/partner portal; NG911/EIDO; BAA-capable hosting; independent penetration test; security/compliance readiness and operational validation. None of this roadmap means the current system is approved for real data.

---

## 13. Architecture Decisions and Lessons to Preserve

### 13.1 Decisions/invariants — do not undo without asking

1. Tenant isolation is enforced by database row-level security, not by frontend filtering.
2. The database is authoritative for user/company/role state on every request.
3. Sign-in is password plus mandatory authenticator code; platform admins use a separate session.
4. Audit, status history, chart amendments, unit checks and call events are append-only for the runtime role.
5. Platform admins manage companies/accounts but cannot read calls or charts.
6. A unit is a crewed team; a fleet vehicle is the physical ambulance. Vehicle assignment follows crew in OPS.
7. Database changes are idempotent JavaScript SQL in `UPGRADE_SQL` to fit the current upload workflow.
8. Vercel currently uses polling; do not assume Socket.IO is active there.
9. Be honest about evidence. Use identical account-safe wording for authentication failures.
10. `/api/health` has a manually bumped build number: **13 at `df8ff93`**; the prepared UI delta increments it to **14**. The live value must be checked after the owner runs the workflow.
11. Public free map/geocoding/routing services are an interim cost choice, not a production guarantee.
12. Dispatch queues are bounded panes; retain the compact, scannable layout and visible safety hints.
13. Manual map pinning is a deliberate fallback because no geocoder knows every address.
14. Do not change dispatch permissions during the current development phase; revisit before real-data use.
15. The owner wants eventual real patient/staff data support, but invented data only remains mandatory until security and compliance readiness is proven.

### 13.2 Lessons from repository history

- A build based on an older snapshot once erased completed work. Always start from `main` HEAD and compare every outgoing file against it.
- The November 8 manual rollback reverted more than the intended commit range. The owner does not remember why it happened; **the cause is unknown**. Do not repeat an unsupported explanation as fact.
- A test command can omit a test file; check file discovery, not just pass counts.
- A status document must cite its commit and actual test evidence. Do not call code “implemented” based on a proposal or mock.
- Test against real PostgreSQL/PostGIS for database behaviour; mocks alone do not validate RLS, grants, transactions or races.
- Very large console files are risky to replace wholesale. Use targeted edits.
- A green health endpoint does not prove database schema readiness or end-to-end call creation.
- Inspect the actual UI in a browser. jsdom does not calculate layout, z-index, overflow or touch geometry.
- Third-party map widgets have their own stacking contexts and z-indexes; keep map isolation and verify all dialogs/sheets remain above the map.
- A broad geographic bias is not a local search. Use a small `span` for a nearby-address lookup.

---

## 14. Open Questions for the Owner

Resolved questions have been removed from the active question list and recorded in §3 and §15.

1. Which environment variables are currently configured in Vercel and GitHub Actions—especially `GEOCODE_ENABLED`, `ALLOWED_ORIGIN` and `VITE_TOMTOM_KEY`? Do not request secret values in chat.
2. Should the public repository remain public, given the long-term patient-data goal? No secrets or real data belong in it either way.
3. Is polling every 10 seconds acceptable for dispatch, or is true realtime push required (R9)?
4. Does the owner want informative commit messages for each GitHub upload/workflow run?
5. Should a crewed unit without an assigned vehicle be prevented from going in service? This affects scheduled crewing and requires an owner decision.
6. Is there an `AGENTS.md` outside the repository that should be merged into these rules? No such file was present in the repository at the last review.

**Resolved 2026-12-04:**
- Why the November 8 rollback happened: owner does not remember; cause unknown. Do not investigate by guessing or treat the old schema-failure theory as confirmed.
- Data-use objective: eventual support for real patient and staff information. Current deployment remains demo/development only with invented data until readiness is approved.
- Dispatch permissions: defer changes while the product is still in development. No permission matrix approved yet.

---

## 15. Status Log (newest first)

| Date | Commit / status | Entry |
|---|---|---|
| 2026-12-04 | **Prepared UI delta; pending owner upload** (based on owner-supplied `df8ff93`; expected build 14) | Adds a New Call expand/restore control while retaining the existing minimize-to-tray behaviour, fixes the title foreground, and adds Settings → Appearance with Dark/Light modes. Preference is stored separately per signed-in user in this browser's local storage (not cloud-synced). The release increments the source health build marker from 13 to 14. Source was read through the public GitHub `main` and raw-file URLs; no Git clone or owner-supplied repository ZIP was required. Pure helper smoke checks and source parser checks were run; the React/Vite test suite, production build and browser layout tests were not run in this environment. Owner should verify desktop/mobile interaction and each console after applying. Replace “pending owner upload” with the resulting workflow commit SHA after application. |
| 2026-12-04 | `df8ff93` | **Apply update** (parent `d25a34c`; 8 files, +210/−50). Geocoding route/service now forwards and applies optional `span` for a more local search preference; the call-form map picker passes its current map centre as search context. `backend/server.js` health build is 13. Geocoding and web render tests were updated. The owner reports this update enables selecting a place that the address geocoder does not find precisely by finding the nearby block and setting the pin manually. Code read from this commit; exact test totals after this commit and live Vercel build are not verified in this handoff pass. No database schema change is recorded in this commit. |
| 2026-11-29 | `01338be` | Owner confirmed the manual pin worked and requested cross-street/nearby address search to make exact locations easier to find. The December 4 work refines local search context. |
| 2026-11-27 | `84a32ae` | Manual pinning, map stacking fix and geocoder duplicate-label cleanup delivered; owner later confirmed vehicle workflow. |
| 2026-11-25 | `b491bbb` | Owner confirmed the Dispatch Sprint 1 restore live at build 10; test call creation and unit assignment succeeded. |
| 2026-11-24 | `69d4b37` / restore delivery | Dispatch Sprint 1 restored on top of current code; `upgrade.js` applies dispatch timeline DDL; build 9 → 10. Backend 85/85 and web 55/55 recorded in sandbox, plus a 20/20 live-style probe. |
| 2026-11-23 | `c767532` | Initial `HANDOFF.md` created. The Sprint 1 restore gap, dispatch authorization gap, stale secondary documentation and pipeline risks were documented. |

---

## Appendix A — Selected Repository Timeline

| Date | Commit(s) | Milestone |
|---|---|---|
| 2026-10-29 | `48dc599` … `316c9a4` | Repository created; backend foundation, first consoles, deployment docs, Vercel routing and database workflow; health build 3. |
| 2026-10-30 | `c796e1f`, `f4e7627` | Update/setup workflow, password sign-in, auth/admin routes, Team console and geocoding; build 5. |
| 2026-11-01 | `2b8203c` | MFA, platform admin, QA/QI and inspections; build 6. |
| 2026-11-02 | `0375503` | Facilities, OPS and call form; build 7. |
| 2026-11-03 | `1b0ecbb` | Dispatch Sprint 1 first delivered. |
| 2026-11-03 | `5720fca` | Schedule/Reports update overwrote Sprint 1; build 8. |
| 2026-11-08 | `8443a29` then `22ca61b` … `cc8205e` | Sprint 1 was re-applied and later manually rolled back. Owner does not remember why; cause unknown. |
| 2026-11-22 | `902f7c4` … `c767532` | Geocoding precision, fleet vehicles/swaps, inspections, map kit, Team and OPS updates; build 9. |
| 2026-11-24 | `69d4b37` and restore delivery | Dispatch Sprint 1 restored; build 10. |
| 2026-11-25 | `b491bbb` | Owner confirmed restored dispatch flow live; build 10. |
| 2026-11-27 | `0388aa8`, `84a32ae` | Vehicle-follows-crew and dispatch board work, plus manual pinning/map fixes; build 11. |
| 2026-11-29 | `fd742dc`, `01338be` | The 2026-11-27 release was uploaded/applied; build 12 was live and the owner confirmed the manual pin. A follow-up local-search/picker update was prepared in the November 29 handoff and then committed in `df8ff93` on December 4. |
| 2026-12-04 | `df8ff93` | Current owner-supplied baseline: local geocoder span refinement, test updates, health build 13 and handoff changes. |

---

## Appendix B — Delivery Checklist

- [ ] Started from the exact current `main` HEAD and compared `git log -1` with this status log.
- [ ] Read every source file being modified at HEAD; inspected intervening diffs if the repository was newer than this handoff.
- [ ] Changed only necessary files; compared the outgoing file list/diff against HEAD.
- [ ] Backend tests run, including dispatch lifecycle; exact counts and command recorded.
- [ ] Web `npm test` and `npm run build` run; exact counts and command recorded.
- [ ] UI changes checked in a real browser at desktop and phone sizes where possible.
- [ ] Database DDL, if any, is idempotent in `UPGRADE_SQL`, has RLS/policy/grants/revokes, and was tested against an existing database.
- [ ] Backend `build` number bumped for an application release and communicated to owner.
- [ ] ZIP contains only changed/new repo-relative files, no wrapper directory, and includes updated root `HANDOFF.md`.
- [ ] Any deletions are listed separately for manual removal; no new `.sql` or workflow files are hidden in the ZIP.
- [ ] Owner's upload/run instructions are click-by-click; routine workflow instructions explicitly untick owner reset.
- [ ] No real patient/staff information, credentials or secrets are included.
- [ ] §2, §11, §12 and §15 reflect the actual changes and evidence.
- [ ] Reply distinguishes what was run, what was only inspected and what remains unverified.
