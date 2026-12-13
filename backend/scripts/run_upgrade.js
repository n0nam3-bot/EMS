#!/usr/bin/env node
/** Explicit CLI entry point for the existing-database upgrade. */
import "dotenv/config";
import pg from "pg";
import { UPGRADE_SQL } from "./upgrade.js";
import { UPGRADE_DISPATCH_SQL } from "./upgrade_dispatch.js";
import { UPGRADE_PCR_CLINICAL_SQL } from "./upgrade_pcr_clinical.js";
import { UPGRADE_PCR_KMS_SQL } from "./upgrade_pcr_kms.js";
import { UPGRADE_STAFFING_AUDIT_SQL } from "./upgrade_staffing_audit.js";
function getMigrationConnectionString() {
  const value = process.env.MIGRATION_DATABASE_URL;
  if (!value) throw new Error("MIGRATION_DATABASE_URL is required for a database upgrade.");
  let parsed;
  try { parsed = new URL(value); } catch { throw new Error("MIGRATION_DATABASE_URL must be a valid PostgreSQL connection URL."); }
  if (!["postgres:", "postgresql:"].includes(parsed.protocol) || !parsed.hostname || !parsed.pathname || parsed.pathname === "/") {
    throw new Error("MIGRATION_DATABASE_URL must identify a PostgreSQL database host and database name.");
  }
  return value;
}
let client;
let connected = false;
let transactionOpen = false;
try {
  client = new pg.Client({
    connectionString: getMigrationConnectionString(),
    connectionTimeoutMillis: 15_000,
    statement_timeout: 120_000,
    application_name: "ems-schema-upgrade",
  });
  await client.connect();
  connected = true;
  await client.query("BEGIN");
  transactionOpen = true;
  await client.query(UPGRADE_SQL);
  await client.query(UPGRADE_DISPATCH_SQL);
  await client.query(UPGRADE_PCR_CLINICAL_SQL);
  await client.query(UPGRADE_PCR_KMS_SQL);
  await client.query(UPGRADE_STAFFING_AUDIT_SQL);
  await client.query("COMMIT");
  transactionOpen = false;
  console.log("Database upgrade completed: core, dispatch, encrypted PCR clinical details, tenant-managed KMS and staffing assignment audit committed together.");
} catch (error) {
  if (connected && transactionOpen) {
    try {
      await client.query("ROLLBACK");
      transactionOpen = false;
      console.error("Database upgrade transaction rolled back.");
    } catch (rollbackError) {
      console.error("Database upgrade rollback also failed:", rollbackError.message);
    }
  }
  console.error("Database upgrade failed:", error.message);
  process.exitCode = 1;
} finally {
  if (connected) {
    try { await client.end(); } catch (closeError) {
      console.error("Could not close the migration database connection cleanly:", closeError.message);
      process.exitCode = 1;
    }
  }
}
