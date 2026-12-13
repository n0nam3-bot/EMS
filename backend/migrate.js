// migrate.js
// Applies schema files and idempotent upgrades in the required order.
import "dotenv/config";
import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
import pg from "pg";
import { UPGRADE_SQL } from "./scripts/upgrade.js";
import { UPGRADE_DISPATCH_SQL } from "./scripts/upgrade_dispatch.js";
import { UPGRADE_PCR_CLINICAL_SQL } from "./scripts/upgrade_pcr_clinical.js";
import { UPGRADE_PCR_KMS_SQL } from "./scripts/upgrade_pcr_kms.js";
import { UPGRADE_STAFFING_AUDIT_SQL } from "./scripts/upgrade_staffing_audit.js";
const MIGRATION_ORDER = [
  "ems_dispatch_core_schema.sql",
  "epcr_clinical_schema.sql",
  "protocol_reference_schema.sql",
  "mutual_aid_schema.sql",
  "multi_unit_incidents_schema.sql",
  "crew_seat_role_schema.sql",
  "pcr_finalization_schema.sql",
  "audit_schema.sql",
];
export async function applyMigrations(client, migrationsDir = "./migrations") {
  for (const file of MIGRATION_ORDER) {
    const filePath = path.join(migrationsDir, file);
    if (!fs.existsSync(filePath)) throw new Error(`Missing migration file: ${filePath}`);
    const sql = fs.readFileSync(filePath, "utf8");
    try {
      await client.query("BEGIN");
      await client.query(sql);
      await client.query("COMMIT");
      console.log(`  ${file} ... done`);
    } catch (err) {
      await client.query("ROLLBACK");
      console.log(`  ${file} ... FAILED`);
      throw new Error(`${file} failed: ${err.message}`);
    }
  }
  const upgrades = [
    ["upgrade (sign-in, call details)", UPGRADE_SQL],
    ["upgrade (dispatch timeline)", UPGRADE_DISPATCH_SQL],
    ["upgrade (encrypted PCR clinical details)", UPGRADE_PCR_CLINICAL_SQL],
    ["upgrade (tenant-managed clinical KMS)", UPGRADE_PCR_KMS_SQL],
    ["upgrade (staffing assignment audit)", UPGRADE_STAFFING_AUDIT_SQL],
  ];
  for (const [label, sql] of upgrades) {
    try {
      await client.query("BEGIN");
      await client.query(sql);
      await client.query("COMMIT");
      console.log(`  ${label} ... done`);
    } catch (err) {
      await client.query("ROLLBACK");
      throw new Error(`${label} failed: ${err.message}`);
    }
  }
}
export async function ensureRuntimeRole(client, password) {
  if (!password) return { created: false, reason: "no password supplied" };
  const escaped = password.replace(/'/g, "''");
  const exists = await client.query("SELECT 1 FROM pg_roles WHERE rolname = 'ems_app_runtime'");
  if (exists.rows.length === 0) await client.query(`CREATE USER ems_app_runtime WITH PASSWORD '${escaped}'`);
  else await client.query(`ALTER USER ems_app_runtime WITH PASSWORD '${escaped}'`);
  await client.query("GRANT USAGE ON SCHEMA public TO ems_app_runtime");
  await client.query("GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO ems_app_runtime");
  await client.query("GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO ems_app_runtime");
  await client.query("REVOKE UPDATE, DELETE ON audit_log, unit_status_history, pcr_amendments, controlled_substance_log, protocol_search_log FROM ems_app_runtime");
  await client.query("REVOKE DELETE ON mutual_aid_links FROM ems_app_runtime");
  await client.query("REVOKE UPDATE, DELETE ON pcr_events, unit_checks, unit_check_items, unit_vehicle_log FROM ems_app_runtime");
  await client.query("REVOKE ALL ON platform_admins FROM ems_app_runtime");
  await client.query("REVOKE UPDATE, DELETE ON incident_events FROM ems_app_runtime");
  await client.query("REVOKE DELETE ON pcr_clinical_details FROM ems_app_runtime");
  await client.query("REVOKE UPDATE, DELETE ON pcr_clinical_detail_events FROM ems_app_runtime");
  await client.query("REVOKE INSERT, UPDATE, DELETE ON tenant_clinical_kms_config, tenant_clinical_kms_key_versions FROM ems_app_runtime");
  await client.query("GRANT SELECT ON tenant_clinical_kms_config, tenant_clinical_kms_key_versions TO ems_app_runtime");
  await client.query("GRANT EXECUTE ON FUNCTION configure_tenant_clinical_kms(TEXT, SMALLINT, SMALLINT, BYTEA) TO ems_app_runtime");
  await client.query("GRANT EXECUTE ON FUNCTION activate_tenant_clinical_kms_key_version(SMALLINT, BYTEA) TO ems_app_runtime");
  await client.query(`DO $$ BEGIN
    IF to_regprocedure('auth_find_user(text)') IS NOT NULL THEN
      GRANT EXECUTE ON FUNCTION auth_find_user(TEXT) TO ems_app_runtime;
      GRANT EXECUTE ON FUNCTION auth_record_login(UUID, BOOLEAN) TO ems_app_runtime;
    END IF;
  END $$`);
  return { created: true };
}
async function migrate() {
  const client = new pg.Client({ connectionString: process.env.MIGRATION_DATABASE_URL || process.env.DATABASE_URL });
  await client.connect();
  console.log(`Connected. Applying ${MIGRATION_ORDER.length} migrations...\n`);
  try {
    await applyMigrations(client, "./migrations");
    console.log("\nAll migrations applied successfully.\n");
  } catch (err) {
    console.error(err.message);
    await client.end();
    process.exit(1);
  }
  const password = process.env.RUNTIME_DB_PASSWORD;
  if (!password) {
    console.log("RUNTIME_DB_PASSWORD not set — skipping runtime role creation.");
    console.log("The API must NOT use the same connection as migrations. Set RUNTIME_DB_PASSWORD");
    console.log("and re-run `npm run migrate`, then point DATABASE_URL at ems_app_runtime.");
  } else {
    await ensureRuntimeRole(client, password);
    console.log("ems_app_runtime ready. Point the API's DATABASE_URL at this role.");
  }
  await client.end();
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  migrate().catch((err) => {
    console.error("Unexpected migration error:", err);
    process.exit(1);
  });
}
