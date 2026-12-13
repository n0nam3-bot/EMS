import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../api.js";
import "./pcr_key_management_console.css";

function CountCard({ label, value, detail }) {
  return (
    <section className="pcr-key-card">
      <span>{label}</span>
      <strong>{Number(value || 0).toLocaleString()}</strong>
      {detail ? <small>{detail}</small> : null}
    </section>
  );
}

export default function PcrKeyManagementConsole({ session }) {
  const live = session?.mode === "live" && session?.kind === "tenant";
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rotating, setRotating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [kmsKeyArn, setKmsKeyArn] = useState("");
  const [kmsBusy, setKmsBusy] = useState(false);

  const refresh = useCallback(async () => {
    if (!live) return;
    setLoading(true);
    setError("");
    try {
      const result = await apiRequest(session, "GET", "/pcr/clinical-encryption/rotation-status");
      setStatus(result);
    } catch (requestError) {
      setStatus(null);
      setError(requestError.message || "Clinical key status is unavailable.");
    } finally {
      setLoading(false);
    }
  }, [live, session]);

  useEffect(() => { refresh(); }, [refresh]);

  async function rotateNextBatch() {
    if (!status || rotating || status.eligibleRecords < 1 || status.missingKeyVersions?.length) return;
    const approved = window.confirm(
      `Re-encrypt up to ${status.batchSizeDefault || 5} non-finalized clinical records from older key versions to active key version ${status.activeVersion}? Finalized charts will not be changed. Keep every older key configured until status confirms retirement is safe.`
    );
    if (!approved) return;
    setRotating(true);
    setError("");
    setNotice("");
    try {
      const result = await apiRequest(session, "POST", "/pcr/clinical-encryption/rotate", {
        confirm: true,
        batchSize: status.batchSizeDefault || 5,
      });
      setStatus(result.status);
      setNotice(`${result.rotatedCount} record(s) re-encrypted in this batch. ${result.eligibleWorkComplete ? "No eligible non-finalized records remain." : "Additional eligible batches remain."} ${result.retirementSafe ? "No stored records reference an older key version." : "Older key versions must remain available."}`);
    } catch (requestError) {
      setError(requestError.message || "The rotation batch could not be completed. No partial batch was committed.");
      await refresh();
    } finally {
      setRotating(false);
    }
  }

  async function configureManagedKms() {
    const keyArn = kmsKeyArn.trim();
    if (!keyArn || kmsBusy) return;
    const approved = window.confirm("Configure this tenant to use the selected immutable AWS KMS customer-managed key ARN? EMS will use server-side AWS credentials. Existing clinical records remain readable with their legacy key versions. This key assignment cannot be changed in this release.");
    if (!approved) return;
    setKmsBusy(true); setError(""); setNotice("");
    try {
      const result = await apiRequest(session, "POST", "/pcr/clinical-encryption/kms/configure", { keyArn, confirm: true });
      setKmsKeyArn("");
      setNotice(`Tenant-managed AWS KMS is configured in ${result.region || "the configured AWS region"} at clinical key version V${result.activeVersion}. New clinical records will use the managed key.`);
      await refresh();
    } catch (requestError) {
      setError(requestError.message || "Tenant KMS configuration failed. Existing encryption settings were not replaced.");
    } finally { setKmsBusy(false); }
  }

  async function rotateManagedDataKey() {
    if (!status?.kmsConfigured || kmsBusy) return;
    const approved = window.confirm("Create the next tenant AES-256 clinical data-key version, wrapped by the existing AWS KMS customer-managed key? Older versions remain available for decryption. Existing non-finalized charts can then be re-encrypted in separate bounded batches. Finalized charts will not be changed.");
    if (!approved) return;
    setKmsBusy(true); setError(""); setNotice("");
    try {
      const result = await apiRequest(session, "POST", "/pcr/clinical-encryption/kms/rotate", { confirm: true });
      setNotice(`Managed data-key version V${result.activeVersion} is now active. Run the separate bounded chart-rotation batches to re-encrypt eligible records.`);
      await refresh();
    } catch (requestError) {
      setError(requestError.message || "Managed data-key rotation failed. The previous version remains active.");
    } finally { setKmsBusy(false); }
  }

  if (!live) {
    return (
      <main className="pcr-key-shell">
        <header className="pcr-key-header">
          <p className="pcr-key-eyebrow">Security · ePCR</p>
          <h1>Clinical encryption keys</h1>
          <p>Key rotation is available only to an authenticated tenant IT administrator. Demo and platform sessions cannot access tenant key operations.</p>
        </header>
      </main>
    );
  }

  const canRotate = Boolean(status && status.eligibleRecords > 0 && status.missingKeyVersions?.length === 0 && !rotating && !loading);
  return (
    <main className="pcr-key-shell">
      <header className="pcr-key-header">
        <p className="pcr-key-eyebrow">Security · ePCR</p>
        <h1>Clinical encryption keys</h1>
        <p>Tenant-scoped encryption status and controlled re-encryption of existing clinical details.</p>
      </header>

      <section className="pcr-key-safety" role="note">
        <strong>Protect every existing key.</strong>
        Rotation re-encrypts only non-finalized PCR clinical-detail records. Finalized charts remain unchanged under the existing immutability rule. Do not remove an older key while any stored record still references it.
      </section>

      {error ? <div className="pcr-key-alert" role="alert">{error}</div> : null}
      {notice ? <div className="pcr-key-notice" role="status">{notice}</div> : null}
      {loading && !status ? <p className="pcr-key-muted">Loading tenant key status…</p> : null}

      {status ? (
        <>
          <section className="pcr-key-panel">
            <div className="pcr-key-panel-heading">
              <div>
                <h2>Key provider</h2>
                <p>Current provider: {status.provider}. No key material or AWS credentials are displayed or sent to this browser.</p>
              </div>
              <button type="button" onClick={refresh} disabled={loading || rotating}>Refresh</button>
            </div>
            <dl className="pcr-key-facts">
              <div><dt>Active write version</dt><dd>V{status.activeVersion}</dd></div>
              <div><dt>Configured versions</dt><dd>{status.configuredVersions?.length ? status.configuredVersions.map((v) => `V${v}`).join(", ") : "None"}</dd></div>
              <div><dt>Provider boundary</dt><dd>{status.provider}</dd></div>
              <div><dt>Managed KMS</dt><dd>{status.kmsConfigured ? `Configured · ${status.kmsRegion || "AWS region"}` : "Not configured"}</dd></div>
            </dl>
          </section>

          <section className="pcr-key-counts" aria-label="Clinical encryption record counts">
            <CountCard label="Encrypted records" value={status.totalRecords} />
            <CountCard label="Pending rotation" value={status.pendingRotationRecords} detail="All records still using a non-active key" />
            <CountCard label="Eligible now" value={status.eligibleRecords} detail="Non-finalized charts only" />
            <CountCard label="Finalized / protected" value={status.protectedFinalizedRecords} detail="Never rewritten by this operation" />
          </section>

          {status.missingKeyVersions?.length ? (
            <div className="pcr-key-alert" role="alert">
              Older key material is missing for version(s) {status.missingKeyVersions.map((v) => `V${v}`).join(", ")}. Rotation is blocked. Restore the exact original key material through the server secret-management process before retrying. Do not generate a replacement key for an existing version.
            </div>
          ) : null}

          <section className="pcr-key-panel">
            <h2>Records by key version</h2>
            {status.versions?.length ? (
              <div className="pcr-key-table-wrap">
                <table className="pcr-key-table">
                  <thead><tr><th>Version</th><th>Total</th><th>Eligible</th><th>Finalized</th></tr></thead>
                  <tbody>{status.versions.map((item) => (
                    <tr key={item.keyVersion}>
                      <th scope="row">V{item.keyVersion}{item.keyVersion === status.activeVersion ? " · active" : ""}</th>
                      <td>{item.totalRecords}</td><td>{item.eligibleRecords}</td><td>{item.protectedFinalizedRecords}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            ) : <p className="pcr-key-muted">No encrypted clinical-detail records are stored for this tenant.</p>}
          </section>

          {!status.kmsConfigured ? (
            <section className="pcr-key-panel pcr-key-kms-panel">
              <h2>Configure tenant-managed AWS KMS</h2>
              <p>Provide an immutable ARN for an enabled, customer-managed symmetric AWS KMS key in the configured server AWS region. Aliases are not accepted. AWS credentials must be supplied to the EMS server environment; never enter them here.</p>
              <label htmlFor="pcr-kms-key-arn">AWS KMS key ARN</label>
              <input id="pcr-kms-key-arn" type="text" inputMode="text" autoComplete="off" spellCheck="false" maxLength={256} value={kmsKeyArn} onChange={(event) => setKmsKeyArn(event.target.value)} placeholder="arn:aws:kms:us-east-1:123456789012:key/…" disabled={kmsBusy || loading} />
              <button className="pcr-key-primary" type="button" onClick={configureManagedKms} disabled={!kmsKeyArn.trim() || kmsBusy || loading}> {kmsBusy ? "Configuring…" : "Configure tenant KMS"} </button>
              <p className="pcr-key-muted">The tenant KMS key assignment is immutable in this release. Key replacement requires a separately reviewed migration and backup plan.</p>
            </section>
          ) : (
            <section className="pcr-key-panel pcr-key-rotation-panel">
              <h2>Managed data-key lifecycle</h2>
              <p>Create a new AES-256 data key wrapped by the tenant's existing AWS KMS customer-managed key. The old data-key envelopes are retained so existing records remain decryptable.</p>
              <button className="pcr-key-primary" type="button" onClick={rotateManagedDataKey} disabled={kmsBusy || loading}>{kmsBusy ? "Working…" : "Create next managed data-key version"}</button>
            </section>
          )}

          <section className="pcr-key-panel pcr-key-rotation-panel">
            <div>
              <h2>Controlled rotation</h2>
              <p>Each click processes at most {status.batchSizeMaximum} records in one tenant-scoped transaction. The default batch is {status.batchSizeDefault}. If a batch fails, its database transaction rolls back and it can be retried.</p>
            </div>
            <div className={`pcr-key-retirement ${status.retirementSafe ? "is-safe" : "is-blocked"}`} role="status">
              {status.retirementSafe ? "No database records reference an older key version." : `${status.pendingRotationRecords} record(s) still reference an older key. Keep those keys available.`}
            </div>
            <button className="pcr-key-primary" type="button" onClick={rotateNextBatch} disabled={!canRotate}>
              {rotating ? "Rotating batch…" : "Rotate next batch"}
            </button>
            {status.eligibleRecords === 0 && status.pendingRotationRecords > 0 ? (
              <p className="pcr-key-muted">No non-finalized records remain eligible. Finalized PCRs retain their original key version and require a separate governed retention/recovery decision before any old key can be retired.</p>
            ) : null}
            {status.pendingRotationRecords === 0 ? (
              <p className="pcr-key-muted">All stored records use the active key version. Confirm backup, recovery and external secret-manager retention before removing any prior secret from deployment configuration.</p>
            ) : null}
          </section>
        </>
      ) : null}
    </main>
  );
}
