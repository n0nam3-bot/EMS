#!/usr/bin/env node
/**
 * Encrypted, tenant-isolated clinical details attached to an existing PCR.
 * Idempotent and safe for both first-run schema setup and existing EMS DBs.
 */
import "dotenv/config";
import pg from "pg";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const UPGRADE_PCR_CLINICAL_SQL = `
-- The chart id is globally unique already. This additional key lets the new
-- child resources enforce that their tenant id matches the parent PCR.
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'patient_care_records_pcr_tenant_unique'
      AND conrelid = 'patient_care_records'::regclass
  ) THEN
    ALTER TABLE patient_care_records
      ADD CONSTRAINT patient_care_records_pcr_tenant_unique UNIQUE (pcr_id, tenant_id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'users_user_tenant_unique'
      AND conrelid = 'users'::regclass
  ) THEN
    ALTER TABLE users ADD CONSTRAINT users_user_tenant_unique UNIQUE (user_id, tenant_id);
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS pcr_clinical_details (
  pcr_id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(tenant_id),
  encrypted_payload BYTEA NOT NULL,
  key_version SMALLINT NOT NULL CHECK (key_version BETWEEN 1 AND 99),
  revision INTEGER NOT NULL CHECK (revision > 0),
  updated_by_user_id UUID NOT NULL REFERENCES users(user_id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pcr_clinical_details_parent_fk
    FOREIGN KEY (pcr_id, tenant_id)
    REFERENCES patient_care_records(pcr_id, tenant_id),
  CONSTRAINT pcr_clinical_details_actor_tenant_fk
    FOREIGN KEY (updated_by_user_id, tenant_id)
    REFERENCES users(user_id, tenant_id)
);

CREATE TABLE IF NOT EXISTS pcr_clinical_detail_events (
  event_id BIGSERIAL PRIMARY KEY,
  pcr_id UUID NOT NULL,
  tenant_id UUID NOT NULL REFERENCES tenants(tenant_id),
  revision INTEGER NOT NULL CHECK (revision > 0),
  key_version SMALLINT NOT NULL CHECK (key_version BETWEEN 1 AND 99),
  payload_sha256 TEXT NOT NULL CHECK (payload_sha256 ~ '^[0-9a-f]{64}$'),
  actor_user_id UUID NOT NULL REFERENCES users(user_id),
  action TEXT NOT NULL CHECK (action IN ('created', 'updated')),
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pcr_clinical_detail_events_revision_unique UNIQUE (tenant_id, pcr_id, revision),
  CONSTRAINT pcr_clinical_detail_events_parent_fk
    FOREIGN KEY (pcr_id, tenant_id)
    REFERENCES patient_care_records(pcr_id, tenant_id),
  CONSTRAINT pcr_clinical_detail_events_actor_tenant_fk
    FOREIGN KEY (actor_user_id, tenant_id)
    REFERENCES users(user_id, tenant_id)
);

CREATE INDEX IF NOT EXISTS pcr_clinical_detail_events_chart_time
  ON pcr_clinical_detail_events (tenant_id, pcr_id, occurred_at DESC);

ALTER TABLE pcr_clinical_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE pcr_clinical_details FORCE ROW LEVEL SECURITY;
ALTER TABLE pcr_clinical_detail_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE pcr_clinical_detail_events FORCE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public'
      AND tablename = 'pcr_clinical_details' AND policyname = 'tenant_isolation'
  ) THEN
    CREATE POLICY tenant_isolation ON pcr_clinical_details
      USING (tenant_id = current_setting('app.current_tenant_id')::UUID)
      WITH CHECK (tenant_id = current_setting('app.current_tenant_id')::UUID);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public'
      AND tablename = 'pcr_clinical_detail_events' AND policyname = 'tenant_isolation'
  ) THEN
    CREATE POLICY tenant_isolation ON pcr_clinical_detail_events
      USING (tenant_id = current_setting('app.current_tenant_id')::UUID)
      WITH CHECK (tenant_id = current_setting('app.current_tenant_id')::UUID);
  END IF;
END $$;

-- Preserve the parent PCR's finalized immutability rule for both the current
-- encrypted resource and its append-only metadata events. The trigger function
-- is installed by pcr_finalization_schema.sql earlier in the migration order.
DO $$ BEGIN
  IF to_regprocedure('prevent_finalized_pcr_child_change()') IS NULL THEN
    RAISE EXCEPTION 'PCR finalization protection is missing; refusing clinical-record upgrade';
  END IF;
END $$;
DROP TRIGGER IF EXISTS trg_pcr_clinical_details_finalized ON pcr_clinical_details;
CREATE TRIGGER trg_pcr_clinical_details_finalized
  BEFORE INSERT OR UPDATE OR DELETE ON pcr_clinical_details
  FOR EACH ROW EXECUTE FUNCTION prevent_finalized_pcr_child_change();
DROP TRIGGER IF EXISTS trg_pcr_clinical_detail_events_finalized ON pcr_clinical_detail_events;
CREATE TRIGGER trg_pcr_clinical_detail_events_finalized
  BEFORE INSERT OR UPDATE OR DELETE ON pcr_clinical_detail_events
  FOR EACH ROW EXECUTE FUNCTION prevent_finalized_pcr_child_change();

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ems_app_runtime') THEN
    GRANT SELECT, INSERT, UPDATE ON pcr_clinical_details TO ems_app_runtime;
    GRANT SELECT, INSERT ON pcr_clinical_detail_events TO ems_app_runtime;
    GRANT USAGE, SELECT ON SEQUENCE pcr_clinical_detail_events_event_id_seq TO ems_app_runtime;
    REVOKE DELETE ON pcr_clinical_details FROM ems_app_runtime;
    REVOKE UPDATE, DELETE ON pcr_clinical_detail_events FROM ems_app_runtime;
  END IF;
END $$;
`;

async function run() {
  const connectionString = process.env.MIGRATION_DATABASE_URL;
  if (!connectionString) throw new Error("MIGRATION_DATABASE_URL is required for the PCR clinical upgrade.");
  const client = new pg.Client({ connectionString, connectionTimeoutMillis: 15_000, statement_timeout: 120_000 });
  await client.connect();
  try {
    await client.query("BEGIN");
    await client.query(UPGRADE_PCR_CLINICAL_SQL);
    await client.query("COMMIT");
    console.log("PCR clinical record upgrade applied.");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("PCR clinical record upgrade failed:", error.message);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  await run();
}
