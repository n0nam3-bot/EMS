import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { findMissingLegacyClinicalKeyVersions } from "../backend_pcr_key_provider.js";

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const migration = read("scripts/upgrade_pcr_kms.js");
const migrator = read("migrate.js");
const upgradeCli = read("scripts/run_upgrade.js");
const route = read("backend_routes_pcr_detail.js");
const kms = read("backend_pcr_kms.js");

test("KMS envelope schema is tenant-forced-RLS, immutable and protected by exact key references", () => {
  assert.match(migration, /CREATE TABLE IF NOT EXISTS tenant_clinical_kms_config/);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS tenant_clinical_kms_key_versions/);
  assert.match(migration, /users_user_id_tenant_id_unique UNIQUE \(user_id, tenant_id\)/);
  assert.ok(migration.indexOf("users_user_id_tenant_id_unique") < migration.indexOf("CREATE TABLE IF NOT EXISTS tenant_clinical_kms_config"), "composite FK target exists before KMS tables are created");
  assert.match(migration, /ENABLE ROW LEVEL SECURITY/);
  assert.match(migration, /FORCE ROW LEVEL SECURITY/);
  assert.match(migration, /tenant_id = current_setting\('app\.current_tenant_id'\)::UUID/);
  assert.match(migration, /CREATE UNIQUE INDEX IF NOT EXISTS tenants_encryption_key_ref_kms_unique/);
  assert.match(migration, /prevent_tenant_clinical_kms_envelope_change/);
  assert.match(migration, /guard_tenant_encryption_key_ref/);
  assert.match(migration, /REVOKE INSERT, UPDATE, DELETE ON tenant_clinical_kms_config, tenant_clinical_kms_key_versions FROM ems_app_runtime/);
  assert.match(migration, /SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp/);
  const enumTypedAdminChecks = migration.match(/'it_admin'::user_role = ANY\(COALESCE\(u\.extra_roles, ARRAY\[\]::user_role\[\]\)\)/g) || [];
  assert.equal(enumTypedAdminChecks.length, 2, "both protected KMS functions compare IT-admin membership using the existing user_role[] enum type");
  assert.doesNotMatch(migration, /COALESCE\(u\.extra_roles, ARRAY\[\]::TEXT\[\]\)/i, "enum-backed extra_roles must never be coerced to text[]");
});

test("both migration entrypoints apply the KMS upgrade and runtime grants", () => {
  assert.match(migrator, /UPGRADE_PCR_KMS_SQL/);
  assert.match(migrator, /upgrade \(tenant-managed clinical KMS\)/);
  assert.match(migrator, /GRANT EXECUTE ON FUNCTION configure_tenant_clinical_kms/);
  assert.match(migrator, /GRANT EXECUTE ON FUNCTION activate_tenant_clinical_kms_key_version/);
  assert.match(upgradeCli, /UPGRADE_PCR_KMS_SQL/);
});

test("PCR read/write uses tenant-aware KMS dispatch while preserving existing crypto format", () => {
  assert.match(route, /decryptTenantPcrClinicalDetails/);
  assert.match(route, /encryptTenantPcrClinicalDetails/);
  assert.match(kms, /encryptPcrClinicalDetailsWithMasterKey/);
  assert.match(kms, /decryptPcrClinicalDetailsWithMasterKey/);
  assert.match(kms, /FOR SHARE/);
  assert.match(kms, /AWS_SESSION_TOKEN|awsKmsConfigurationStatus/);
  assert.match(route, /requireRole\("it_admin"\)/);
  assert.match(route, /req\.body\?\.confirm !== true/);
  assert.doesNotMatch(route, /req\.body\?\.tenantId|req\.body\?\.kmsKeyArn/);
});


test("KMS provisioning fails closed when any existing legacy ciphertext version is unavailable", () => {
  assert.deepEqual(findMissingLegacyClinicalKeyVersions([1, 2, 3, 2], [1, 3]), [2]);
  assert.deepEqual(findMissingLegacyClinicalKeyVersions([1, 2], [1, 2]), []);
  assert.deepEqual(findMissingLegacyClinicalKeyVersions([], []), []);
});
