/**
 * Tenant-scoped AWS KMS envelope-key metadata for existing encrypted PCR
 * clinical details. Idempotent, RLS-forced, append-only key envelopes.
 */
export const UPGRADE_PCR_KMS_SQL = `
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = 'tenants' AND column_name = 'encryption_key_ref'
  ) THEN
    RAISE EXCEPTION 'tenants.encryption_key_ref is required for managed clinical KMS';
  END IF;
END $$;

-- PostgreSQL requires an exact unique target for the actor/tenant composite
-- foreign keys used by the KMS configuration and envelope history tables.
-- user_id is already globally unique, but a composite FK must have its own
-- matching unique constraint. Keep this prerequisite idempotent and ahead of
-- both CREATE TABLE statements.
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
     WHERE conrelid = 'public.users'::regclass
       AND conname = 'users_user_id_tenant_id_unique'
       AND contype = 'u'
  ) THEN
    ALTER TABLE users
      ADD CONSTRAINT users_user_id_tenant_id_unique UNIQUE (user_id, tenant_id);
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS tenant_clinical_kms_config (
  tenant_id UUID PRIMARY KEY REFERENCES tenants(tenant_id) ON DELETE RESTRICT,
  kms_key_arn TEXT NOT NULL UNIQUE CHECK (
    kms_key_arn ~ '^arn:(aws|aws-us-gov|aws-cn):kms:[a-z0-9-]+:[0-9]{12}:key/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  ),
  legacy_max_key_version SMALLINT NOT NULL CHECK (legacy_max_key_version BETWEEN 0 AND 99),
  active_key_version SMALLINT NOT NULL CHECK (active_key_version BETWEEN 1 AND 99),
  configured_by_user_id UUID NOT NULL,
  configured_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT tenant_clinical_kms_config_actor_tenant_fk
    FOREIGN KEY (configured_by_user_id, tenant_id) REFERENCES users(user_id, tenant_id)
);

CREATE TABLE IF NOT EXISTS tenant_clinical_kms_key_versions (
  tenant_id UUID NOT NULL REFERENCES tenant_clinical_kms_config(tenant_id) ON DELETE RESTRICT,
  key_version SMALLINT NOT NULL CHECK (key_version BETWEEN 1 AND 99),
  encrypted_data_key BYTEA NOT NULL CHECK (octet_length(encrypted_data_key) >= 64),
  created_by_user_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, key_version),
  CONSTRAINT tenant_clinical_kms_key_versions_actor_tenant_fk
    FOREIGN KEY (created_by_user_id, tenant_id) REFERENCES users(user_id, tenant_id)
);

CREATE INDEX IF NOT EXISTS tenant_clinical_kms_key_versions_tenant_time
  ON tenant_clinical_kms_key_versions (tenant_id, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS tenants_encryption_key_ref_kms_unique
  ON tenants (encryption_key_ref)
  WHERE encryption_key_ref ~ '^arn:(aws|aws-us-gov|aws-cn):kms:[a-z0-9-]+:[0-9]{12}:key/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';

ALTER TABLE tenant_clinical_kms_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_clinical_kms_config FORCE ROW LEVEL SECURITY;
ALTER TABLE tenant_clinical_kms_key_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_clinical_kms_key_versions FORCE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public'
      AND tablename='tenant_clinical_kms_config' AND policyname='tenant_isolation'
  ) THEN
    CREATE POLICY tenant_isolation ON tenant_clinical_kms_config
      USING (tenant_id = current_setting('app.current_tenant_id')::UUID)
      WITH CHECK (tenant_id = current_setting('app.current_tenant_id')::UUID);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public'
      AND tablename='tenant_clinical_kms_key_versions' AND policyname='tenant_isolation'
  ) THEN
    CREATE POLICY tenant_isolation ON tenant_clinical_kms_key_versions
      USING (tenant_id = current_setting('app.current_tenant_id')::UUID)
      WITH CHECK (tenant_id = current_setting('app.current_tenant_id')::UUID);
  END IF;
END $$;

CREATE OR REPLACE FUNCTION guard_tenant_encryption_key_ref()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.encryption_key_ref IS DISTINCT FROM OLD.encryption_key_ref
     AND current_user = 'ems_app_runtime' THEN
    RAISE EXCEPTION 'encryption_key_ref may only be changed by the protected KMS configuration function';
  END IF;
  IF NEW.encryption_key_ref IS DISTINCT FROM OLD.encryption_key_ref
     AND NEW.encryption_key_ref !~ '^arn:(aws|aws-us-gov|aws-cn):kms:[a-z0-9-]+:[0-9]{12}:key/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
     AND NEW.encryption_key_ref <> 'not-yet-used' THEN
    RAISE EXCEPTION 'encryption_key_ref must be a canonical KMS key ARN or the unused placeholder';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS guard_tenant_encryption_key_ref_trigger ON tenants;
CREATE TRIGGER guard_tenant_encryption_key_ref_trigger
  BEFORE UPDATE OF encryption_key_ref ON tenants
  FOR EACH ROW EXECUTE FUNCTION guard_tenant_encryption_key_ref();

CREATE OR REPLACE FUNCTION guard_tenant_clinical_kms_config()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'Tenant clinical KMS configuration is retained and cannot be deleted';
  END IF;
  IF NEW.tenant_id IS DISTINCT FROM OLD.tenant_id
     OR NEW.kms_key_arn IS DISTINCT FROM OLD.kms_key_arn
     OR NEW.legacy_max_key_version IS DISTINCT FROM OLD.legacy_max_key_version
     OR NEW.configured_by_user_id IS DISTINCT FROM OLD.configured_by_user_id
     OR NEW.configured_at IS DISTINCT FROM OLD.configured_at THEN
    RAISE EXCEPTION 'Tenant clinical KMS identity and legacy key boundary are immutable';
  END IF;
  IF NEW.active_key_version IS DISTINCT FROM OLD.active_key_version THEN
    IF current_user = 'ems_app_runtime' OR NEW.active_key_version <= OLD.active_key_version THEN
      RAISE EXCEPTION 'Active KMS key versions may only advance through the protected function';
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM tenant_clinical_kms_key_versions v
       WHERE v.tenant_id = OLD.tenant_id AND v.key_version = NEW.active_key_version
    ) THEN
      RAISE EXCEPTION 'The new active KMS key version has no stored envelope';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS guard_tenant_clinical_kms_config_trigger ON tenant_clinical_kms_config;
CREATE TRIGGER guard_tenant_clinical_kms_config_trigger
  BEFORE UPDATE OR DELETE ON tenant_clinical_kms_config
  FOR EACH ROW EXECUTE FUNCTION guard_tenant_clinical_kms_config();

CREATE OR REPLACE FUNCTION prevent_tenant_clinical_kms_envelope_change()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'KMS-wrapped clinical data-key envelopes are append-only';
END;
$$;
DROP TRIGGER IF EXISTS tenant_clinical_kms_envelope_immutable ON tenant_clinical_kms_key_versions;
CREATE TRIGGER tenant_clinical_kms_envelope_immutable
  BEFORE UPDATE OR DELETE ON tenant_clinical_kms_key_versions
  FOR EACH ROW EXECUTE FUNCTION prevent_tenant_clinical_kms_envelope_change();

CREATE OR REPLACE FUNCTION configure_tenant_clinical_kms(
  p_key_arn TEXT,
  p_legacy_max SMALLINT,
  p_first_version SMALLINT,
  p_encrypted_data_key BYTEA
) RETURNS VOID
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp AS $$
DECLARE
  v_tenant UUID := NULLIF(current_setting('app.current_tenant_id', true), '')::UUID;
  v_actor UUID := NULLIF(current_setting('app.current_user_id', true), '')::UUID;
  v_key_ref TEXT;
BEGIN
  IF v_tenant IS NULL OR v_actor IS NULL THEN RAISE EXCEPTION 'Tenant and actor context is required'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM users u JOIN tenants t ON t.tenant_id=u.tenant_id
     WHERE u.user_id=v_actor AND u.tenant_id=v_tenant AND u.is_active AND t.is_active
       AND (u.role::text='it_admin' OR 'it_admin'::user_role = ANY(COALESCE(u.extra_roles, ARRAY[]::user_role[])))
  ) THEN RAISE EXCEPTION 'An active tenant IT administrator is required'; END IF;
  IF p_key_arn !~ '^arn:(aws|aws-us-gov|aws-cn):kms:[a-z0-9-]+:[0-9]{12}:key/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
     OR p_legacy_max < 0 OR p_legacy_max > 98
     OR p_first_version <> p_legacy_max + 1 OR p_first_version > 99
     OR p_encrypted_data_key IS NULL OR octet_length(p_encrypted_data_key) < 64 THEN
    RAISE EXCEPTION 'The managed KMS key configuration is invalid';
  END IF;
  SELECT encryption_key_ref INTO v_key_ref FROM tenants WHERE tenant_id=v_tenant AND is_active FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'The tenant is not active'; END IF;
  IF v_key_ref IS NOT NULL AND v_key_ref <> '' AND v_key_ref <> 'not-yet-used' THEN
    RAISE EXCEPTION 'The tenant already has an encryption key reference';
  END IF;
  IF EXISTS (SELECT 1 FROM tenant_clinical_kms_config WHERE tenant_id=v_tenant) THEN
    RAISE EXCEPTION 'The tenant already has a managed KMS configuration';
  END IF;
  INSERT INTO tenant_clinical_kms_config
    (tenant_id, kms_key_arn, legacy_max_key_version, active_key_version, configured_by_user_id)
  VALUES (v_tenant, p_key_arn, p_legacy_max, p_first_version, v_actor);
  INSERT INTO tenant_clinical_kms_key_versions
    (tenant_id, key_version, encrypted_data_key, created_by_user_id)
  VALUES (v_tenant, p_first_version, p_encrypted_data_key, v_actor);
  UPDATE tenants SET encryption_key_ref=p_key_arn WHERE tenant_id=v_tenant;
END;
$$;

CREATE OR REPLACE FUNCTION activate_tenant_clinical_kms_key_version(
  p_new_version SMALLINT,
  p_encrypted_data_key BYTEA
) RETURNS VOID
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp AS $$
DECLARE
  v_tenant UUID := NULLIF(current_setting('app.current_tenant_id', true), '')::UUID;
  v_actor UUID := NULLIF(current_setting('app.current_user_id', true), '')::UUID;
  v_current SMALLINT;
BEGIN
  IF v_tenant IS NULL OR v_actor IS NULL THEN RAISE EXCEPTION 'Tenant and actor context is required'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM users u JOIN tenants t ON t.tenant_id=u.tenant_id
     WHERE u.user_id=v_actor AND u.tenant_id=v_tenant AND u.is_active AND t.is_active
       AND (u.role::text='it_admin' OR 'it_admin'::user_role = ANY(COALESCE(u.extra_roles, ARRAY[]::user_role[])))
  ) THEN RAISE EXCEPTION 'An active tenant IT administrator is required'; END IF;
  PERFORM 1 FROM tenants WHERE tenant_id=v_tenant AND is_active FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'The tenant is not active'; END IF;
  SELECT active_key_version INTO v_current FROM tenant_clinical_kms_config
   WHERE tenant_id=v_tenant FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'The tenant has no managed KMS configuration'; END IF;
  IF p_new_version <> v_current + 1 OR p_new_version > 99
     OR p_encrypted_data_key IS NULL OR octet_length(p_encrypted_data_key) < 64 THEN
    RAISE EXCEPTION 'The next KMS data-key version is invalid';
  END IF;
  INSERT INTO tenant_clinical_kms_key_versions
    (tenant_id, key_version, encrypted_data_key, created_by_user_id)
  VALUES (v_tenant, p_new_version, p_encrypted_data_key, v_actor);
  UPDATE tenant_clinical_kms_config SET active_key_version=p_new_version WHERE tenant_id=v_tenant;
END;
$$;

REVOKE ALL ON FUNCTION configure_tenant_clinical_kms(TEXT, SMALLINT, SMALLINT, BYTEA) FROM PUBLIC;
REVOKE ALL ON FUNCTION activate_tenant_clinical_kms_key_version(SMALLINT, BYTEA) FROM PUBLIC;
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='ems_app_runtime') THEN
    GRANT SELECT ON tenant_clinical_kms_config, tenant_clinical_kms_key_versions TO ems_app_runtime;
    REVOKE INSERT, UPDATE, DELETE ON tenant_clinical_kms_config, tenant_clinical_kms_key_versions FROM ems_app_runtime;
    GRANT EXECUTE ON FUNCTION configure_tenant_clinical_kms(TEXT, SMALLINT, SMALLINT, BYTEA) TO ems_app_runtime;
    GRANT EXECUTE ON FUNCTION activate_tenant_clinical_kms_key_version(SMALLINT, BYTEA) TO ems_app_runtime;
  END IF;
END $$;
`;
