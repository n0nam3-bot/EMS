# EMS Project Map

This index describes the current shared application and the source files that own each area. The companion `project-map.json` is the machine-readable path list. Run `node scripts/check-project-map.mjs` after moving files; the backend test suite also runs this check. Update both maps in the same source package whenever a mapped path changes.

| Area | Primary source paths | Notes |
|---|---|---|
| Version and customer/platform visibility | `version.json`; `backend/backend_version.js`; `web/src/components/ems_version.jsx`; `web/src/components/release_manager.jsx`; `web/src/App.jsx` | Root JSON is authoritative; `/api/version` is the shared read model. |
| Authentication and sessions | `web/src/App.jsx`; `web/src/api.js`; `backend/backend_auth.js`; `backend/backend_mfa.js` | Preserve server-side identity, session and MFA boundaries. |
| Dispatch and incident lifecycle | `web/src/consoles/dispatch_console.jsx`; `web/src/consoles/call_form.jsx`; `web/src/consoles/map_kit.jsx`; `backend/backend_routes_example.js`; `backend/backend_dispatch.js`; `backend/migrations/ems_dispatch_core_schema.sql` | PostgreSQL is authoritative; API integration coverage is in `backend/tests/api-client.test.js`. |
| Staffing, units and operations | `web/src/consoles/team_console.jsx`; `web/src/consoles/ops_console.jsx`; `backend/backend_routes_admin.js`; `backend/backend_routes_units.js`; `backend/migrations/crew_seat_role_schema.sql`; `backend/tests/auth-admin.test.js` | Assignment and driver eligibility are distinct from an employee's profile. Verify behavior before changing staffing logic. |
| Schedule and field operation | `web/src/consoles/schedule_console.jsx`; `web/src/consoles/ops_console.jsx`; `backend/backend_routes_example.js`; `backend/tests/api-client.test.js` | Confirm actual API ownership in the route source before extending the schedule workflow. |
| Reports and audit | `web/src/consoles/reports_console.jsx`; `web/src/consoles/audit_console.jsx`; `backend/backend_routes_reports.js`; `backend/tests/auth-admin.test.js` | R7/R8 owner acceptance remains open until explicitly recorded in HANDOFF. |
| Platform administration and releases | `web/src/consoles/platform_console.jsx`; `web/src/components/release_manager.jsx`; `backend/backend_routes_platform.js`; `backend/platform_release_manager.js`; `.github/workflows/deploy-release.yml` | Keep Release Manager and protected deployment path. |
| Database and upgrade safety | `backend/backend_db.js`; `backend/migrate.js`; `backend/scripts/upgrade.js`; `backend/scripts/upgrade_dispatch.js`; `backend/scripts/run_upgrade.js`; `.github/workflows/update-and-setup.yml` | Production DDL requires manifest declaration and explicit approval. |
| Realtime and freshness | `web/src/DispatchReliability.jsx`; `web/src/dispatch_reliability.js`; `backend/backend_dispatch.js`; `backend/server.js` | Preserve REST/database authority and polling/reconciliation fallback. |
| Build, CI and deployment | `.github/workflows/ci.yml`; `.github/workflows/update-and-setup.yml`; `.github/workflows/deploy-release.yml`; `vercel.json`; `DEPLOYMENT.md` | Workflow files are protected companion files, not routine package payloads. |

## Path map maintenance

1. Move/rename the source file in a reviewed source update.
2. Change the corresponding entry in `project-map.json` and this Markdown table.
3. Run `node scripts/check-project-map.mjs` from repository root.
4. Run `cd backend && npm test`; `backend/tests/project-map.test.js` repeats the check in candidate CI.
5. Update `HANDOFF.md` with the exact path changes and verification evidence.

The map is a navigation aid, not a substitute for reading the full implementation, tests and database migration before a change. Do not infer an API router name from a UI feature name.
