// Versioned master-key provider boundary for encrypted PCR clinical records.
// The current provider is environment-backed; a managed KMS adapter can be
// substituted later without changing the AES-GCM or tenant-derivation format.
// This module never exposes key material through status responses.

export const MIN_CLINICAL_KEY_VERSION = 1;
export const MAX_CLINICAL_KEY_VERSION = 99;

export function readClinicalMasterKey(version, env = process.env) {
  if (!Number.isInteger(version) || version < MIN_CLINICAL_KEY_VERSION || version > MAX_CLINICAL_KEY_VERSION) return null;
  const value = env[`EMS_PCR_ENCRYPTION_KEY_V${version}`] || "";
  if (!/^[0-9a-f]{64}$/i.test(value)) return null;
  return Buffer.from(value, "hex");
}

export function configuredClinicalKeyVersions(env = process.env) {
  const versions = [];
  for (let version = MIN_CLINICAL_KEY_VERSION; version <= MAX_CLINICAL_KEY_VERSION; version += 1) {
    if (readClinicalMasterKey(version, env)) versions.push(version);
  }
  return versions;
}

export function activeClinicalKeyVersion(env = process.env) {
  const raw = env.EMS_PCR_ENCRYPTION_ACTIVE_VERSION || "1";
  if (!/^(?:[1-9]|[1-9][0-9])$/.test(raw)) return null;
  const version = Number(raw);
  return version >= MIN_CLINICAL_KEY_VERSION && version <= MAX_CLINICAL_KEY_VERSION ? version : null;
}

export function clinicalKeyProviderStatus(env = process.env) {
  const activeVersion = activeClinicalKeyVersion(env);
  const configuredVersions = configuredClinicalKeyVersions(env);
  return {
    provider: "environment-versioned-keyring",
    activeVersion,
    configuredVersions,
    activeKeyConfigured: Boolean(activeVersion && readClinicalMasterKey(activeVersion, env)),
  };
}

export function findMissingLegacyClinicalKeyVersions(recordVersions, configuredVersions) {
  const configured = new Set((configuredVersions || []).map(Number));
  return [...new Set((recordVersions || []).map(Number))]
    .filter((version) => Number.isInteger(version) && version >= MIN_CLINICAL_KEY_VERSION && version <= MAX_CLINICAL_KEY_VERSION && !configured.has(version))
    .sort((a, b) => a - b);
}
