import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { apiRequest } from "../api.js";
import "./pcr_clinical_console.css";

const PATIENT_FIELDS = [
  { key: "fullName", label: "Patient full name", type: "text", maxLength: 160, section: "patient" },
  { key: "dateOfBirth", label: "Date of birth", type: "date", maxLength: 10, section: "patient" },
  { key: "sex", label: "Sex", type: "text", maxLength: 40, section: "patient" },
  { key: "weight", label: "Weight and units", type: "text", maxLength: 40, section: "patient" },
  { key: "allergies", label: "Allergies and reactions", type: "textarea", maxLength: 2000, section: "patient" },
  { key: "homeMedications", label: "Home medications", type: "textarea", maxLength: 2000, section: "patient" },
  { key: "pastMedicalHistory", label: "Relevant medical and surgical history", type: "textarea", maxLength: 3000, section: "patient" },
];
const ASSESSMENT_FIELDS = [
  { key: "chiefComplaint", label: "Chief complaint", type: "textarea", maxLength: 500, section: "assessment" },
  { key: "onset", label: "Onset", type: "text", maxLength: 300, section: "assessment" },
  { key: "provocation", label: "Provocation / palliation", type: "text", maxLength: 300, section: "assessment" },
  { key: "quality", label: "Quality", type: "text", maxLength: 300, section: "assessment" },
  { key: "radiation", label: "Radiation", type: "text", maxLength: 300, section: "assessment" },
  { key: "severity", label: "Severity", type: "text", maxLength: 100, section: "assessment" },
  { key: "symptomTime", label: "Symptom timeline", type: "text", maxLength: 160, section: "assessment" },
  { key: "primarySurvey", label: "Primary survey", type: "textarea", maxLength: 2000, section: "assessment" },
  { key: "secondarySurvey", label: "Secondary assessment", type: "textarea", maxLength: 3000, section: "assessment" },
  { key: "mentalStatus", label: "Mental status / neurologic findings", type: "textarea", maxLength: 500, section: "assessment" },
];
const EMPTY = {
  patient: { fullName: "", dateOfBirth: "", sex: "", weight: "", allergies: "", homeMedications: "", pastMedicalHistory: "" },
  assessment: { chiefComplaint: "", onset: "", provocation: "", quality: "", radiation: "", severity: "", symptomTime: "", primarySurvey: "", secondarySurvey: "", mentalStatus: "" },
};
const DEMO = {
  patient: {
    fullName: "Jordan Sample",
    dateOfBirth: "1988-04-12",
    sex: "Not specified",
    weight: "72 kg (training value)",
    allergies: "Training example: penicillin — rash",
    homeMedications: "Training example: none reported",
    pastMedicalHistory: "Training example: hypertension",
  },
  assessment: {
    chiefComplaint: "Training scenario: shortness of breath",
    onset: "Started earlier this afternoon",
    provocation: "Worse with exertion",
    quality: "Patient describes tightness",
    radiation: "No radiation reported in this sample",
    severity: "5/10 (sample only)",
    symptomTime: "Training timeline only",
    primarySurvey: "Airway patent; breathing increased; circulation findings must be documented by crew.",
    secondarySurvey: "Sample narrative only. Replace with actual assessed findings in a properly authorized training environment.",
    mentalStatus: "Alert in this invented scenario",
  },
};

function cloneValue(value) {
  return {
    patient: { ...EMPTY.patient, ...(value?.patient || {}) },
    assessment: { ...EMPTY.assessment, ...(value?.assessment || {}) },
  };
}
function sameValue(left, right) {
  return Object.keys(EMPTY.patient).every((key) => (left.patient?.[key] ?? "") === (right.patient?.[key] ?? ""))
    && Object.keys(EMPTY.assessment).every((key) => (left.assessment?.[key] ?? "") === (right.assessment?.[key] ?? ""));
}
function chartLabel(chart) {
  const address = chart.scene_address || chart.incident_label || chart.incident_id || "Patient care record";
  return `${address} · ${chart.status || "draft"}`;
}

function Field({ field, value, disabled, onChange }) {
  const id = `pcr-clinical-${field.section}-${field.key}`;
  const common = {
    id,
    name: field.key,
    value: value || "",
    maxLength: field.maxLength,
    disabled,
    onChange: (event) => onChange(field.section, field.key, event.target.value),
    className: "pcr-clinical-input",
  };
  return (
    <label className={`pcr-clinical-field ${field.type === "textarea" ? "pcr-clinical-field-wide" : ""}`} htmlFor={id}>
      <span>{field.label}</span>
      {field.type === "textarea"
        ? <textarea {...common} rows={3} />
        : <input {...common} type={field.type} />}
      <small>{String(value || "").length}/{field.maxLength}</small>
    </label>
  );
}

export default function PcrClinicalConsole({ session }) {
  const live = session?.mode === "live";
  const [charts, setCharts] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [record, setRecord] = useState(() => cloneValue(live ? EMPTY : DEMO));
  const [revision, setRevision] = useState(0);
  const [history, setHistory] = useState([]);
  const [loadingCharts, setLoadingCharts] = useState(live);
  const [loadingRecord, setLoadingRecord] = useState(false);
  const [featureReady, setFeatureReady] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(live ? "" : "DEMO ONLY — invented training data. Editing and persistence are disabled.");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const requestGeneration = useRef(0);

  const selectedChart = useMemo(() => charts.find((chart) => chart.pcr_id === selectedId), [charts, selectedId]);
  const canEdit = live && featureReady && Boolean(selectedChart) && !saving && !loadingRecord;

  const loadHistory = useCallback(async (pcrId, generation) => {
    const response = await apiRequest(session, "GET", `/pcr/${pcrId}/clinical-details/history`);
    if (generation === requestGeneration.current) setHistory(response.events || []);
  }, [session]);

  const loadDetails = useCallback(async (pcrId) => {
    if (!pcrId || !live) return false;
    const generation = ++requestGeneration.current;
    setLoadingRecord(true);
    setFeatureReady(false);
    setRecord(cloneValue(EMPTY));
    setRevision(0);
    setHistory([]);
    setDirty(false);
    setError("");
    setNotice("");
    try {
      const response = await apiRequest(session, "GET", `/pcr/${pcrId}/clinical-details`);
      if (generation !== requestGeneration.current) return false;
      setRecord(cloneValue(response));
      setRevision(response.revision || 0);
      setFeatureReady(Boolean(response.encryptionConfigured));
      try {
        await loadHistory(pcrId, generation);
      } catch {
        if (generation === requestGeneration.current) {
          setNotice("Clinical record loaded. Revision history is temporarily unavailable; the saved clinical details remain available.");
        }
      }
      return generation === requestGeneration.current;
    } catch (requestError) {
      if (generation === requestGeneration.current) {
        setFeatureReady(false);
        setRecord(cloneValue(EMPTY));
        setRevision(0);
        setHistory([]);
        setError(requestError.message || "Could not load this clinical record.");
      }
      return false;
    } finally {
      if (generation === requestGeneration.current) setLoadingRecord(false);
    }
  }, [live, loadHistory, session]);

  useEffect(() => {
    if (!live) return undefined;
    let cancelled = false;
    setLoadingCharts(true);
    apiRequest(session, "GET", "/pcr/mine")
      .then((response) => {
        if (cancelled) return;
        const rows = (response.charts || []).filter((chart) => chart.pcr_id && ["draft", "reopened"].includes(chart.status));
        setCharts(rows);
        setSelectedId((current) => rows.some((chart) => chart.pcr_id === current) ? current : (rows[0]?.pcr_id || ""));
        setError("");
      })
      .catch((requestError) => { if (!cancelled) setError(requestError.message || "Could not load your patient care records."); })
      .finally(() => { if (!cancelled) setLoadingCharts(false); });
    return () => { cancelled = true; };
  }, [live, session]);

  useEffect(() => {
    if (live && selectedId) loadDetails(selectedId);
    return () => { requestGeneration.current += 1; };
  }, [live, selectedId, loadDetails]);

  function updateField(section, key, value) {
    setRecord((current) => ({ ...current, [section]: { ...current[section], [key]: value } }));
    setDirty(true);
    setNotice("");
  }

  async function saveRecord(event) {
    event.preventDefault();
    if (!canEdit || !selectedId) return;
    const generation = requestGeneration.current;
    setSaving(true);
    setError("");
    setNotice("Saving clinical record…");
    const submitted = cloneValue(record);
    try {
      const result = await apiRequest(session, "PUT", `/pcr/${selectedId}/clinical-details`, {
        expectedRevision: revision,
        patient: submitted.patient,
        assessment: submitted.assessment,
      });
      const confirmed = await apiRequest(session, "GET", `/pcr/${selectedId}/clinical-details`);
      if (generation !== requestGeneration.current) return;
      if (!sameValue(submitted, confirmed)) {
        setNotice("The server accepted the write, but the read-back did not match. This record is not marked confirmed. Do not submit the PCR; reload and reconcile it.");
        setFeatureReady(false);
        return;
      }
      setRecord(cloneValue(confirmed));
      setRevision(confirmed.revision);
      setDirty(false);
      let historyRefreshed = true;
      try {
        await loadHistory(selectedId, generation);
      } catch {
        historyRefreshed = false;
      }
      if (generation === requestGeneration.current) {
        setNotice(`Server read-back confirmed · revision ${result.revision}${historyRefreshed ? "" : " · revision history could not refresh"}`);
      }
    } catch (requestError) {
      if (generation !== requestGeneration.current) return;
      if (requestError.status === 409) {
        setNotice("A newer revision exists. Your local edits have been kept on screen; use Reload before attempting another save.");
      } else {
        setError(requestError.message || "The clinical record could not be saved.");
        setNotice("Save not confirmed. Keep this screen open and retry only after checking the server state.");
      }
    } finally {
      if (generation === requestGeneration.current) setSaving(false);
    }
  }

  async function reloadRecord() {
    if (!selectedId) return;
    if (dirty && !window.confirm("Reloading will discard the unsaved changes currently on this screen. Continue?")) return;
    const loaded = await loadDetails(selectedId);
    if (loaded) setNotice("Latest server revision loaded.");
  }

  if (!live) {
    return (
      <main className="pcr-clinical-shell">
        <header className="pcr-clinical-header">
          <p className="pcr-clinical-eyebrow">ePCR · Clinical record</p>
          <h1>Patient &amp; assessment</h1>
          <p>Example record for product demonstration. It is invented, read-only and never saved.</p>
        </header>
        <div className="pcr-clinical-notice">{notice}</div>
        <section className="pcr-clinical-section">
          <h2>Patient information</h2>
          <div className="pcr-clinical-grid">{PATIENT_FIELDS.map((field) => <Field key={field.key} field={field} value={record.patient[field.key]} disabled onChange={() => {}} />)}</div>
        </section>
        <section className="pcr-clinical-section">
          <h2>Patient assessment</h2>
          <div className="pcr-clinical-grid">{ASSESSMENT_FIELDS.map((field) => <Field key={field.key} field={field} value={record.assessment[field.key]} disabled onChange={() => {}} />)}</div>
        </section>
      </main>
    );
  }

  return (
    <main className="pcr-clinical-shell">
      <header className="pcr-clinical-header">
        <p className="pcr-clinical-eyebrow">ePCR · Clinical record</p>
        <h1>Patient &amp; assessment</h1>
        <p>Encrypted patient details attached to an existing PCR. Clinical edits are restricted to the chart's assigned crew.</p>
      </header>

      {error && <div className="pcr-clinical-alert" role="alert">{error}</div>}
      {notice && <div className="pcr-clinical-notice" role="status">{notice}</div>}

      <section className="pcr-clinical-section pcr-clinical-chart-picker">
        <label htmlFor="pcr-clinical-chart">Open patient care record</label>
        <select id="pcr-clinical-chart" value={selectedId} onChange={(event) => { requestGeneration.current += 1; setRecord(cloneValue(EMPTY)); setFeatureReady(false); setHistory([]); setRevision(0); setDirty(false); setError(""); setNotice(""); setSelectedId(event.target.value); }} disabled={loadingCharts || saving}>
          <option value="">Choose an open chart</option>
          {charts.map((chart) => <option key={chart.pcr_id} value={chart.pcr_id}>{chartLabel(chart)}</option>)}
        </select>
        {loadingCharts && <p className="pcr-clinical-muted">Loading your charts…</p>}
        {!loadingCharts && charts.length === 0 && !error && <p className="pcr-clinical-muted">No draft or returned charts are available. Start or reopen a chart in ePCR; this workspace attaches to existing PCRs and does not create a second chart.</p>}
      </section>

      {selectedId && (
        <>
          <div className="pcr-clinical-safety" role="note">
            Development status: this feature is not approved for live patient information. Use invented test data only until EMS completes independent clinical, privacy, security, and regulatory validation.
          </div>
          {loadingRecord && <div className="pcr-clinical-muted">Loading encrypted clinical details…</div>}
          {!loadingRecord && !featureReady && (
            <div className="pcr-clinical-alert" role="status">
              The encrypted clinical-record service is not enabled. An administrator must complete the approved database and encryption-key configuration before this screen can read or save data.
            </div>
          )}
          <form onSubmit={saveRecord}>
            <section className="pcr-clinical-section">
              <div className="pcr-clinical-section-heading"><h2>Patient information</h2><span>Encrypted at rest</span></div>
              <div className="pcr-clinical-grid">{PATIENT_FIELDS.map((field) => <Field key={field.key} field={field} value={record.patient[field.key]} disabled={!canEdit} onChange={updateField} />)}</div>
            </section>
            <section className="pcr-clinical-section">
              <div className="pcr-clinical-section-heading"><h2>Patient assessment</h2><span>Encrypted at rest</span></div>
              <div className="pcr-clinical-grid">{ASSESSMENT_FIELDS.map((field) => <Field key={field.key} field={field} value={record.assessment[field.key]} disabled={!canEdit} onChange={updateField} />)}</div>
            </section>
            <div className="pcr-clinical-actions">
              <span className="pcr-clinical-muted">Server revision: {revision}{dirty ? " · unsaved edits" : " · no unsaved edits"}</span>
              <button type="button" className="pcr-clinical-secondary" onClick={reloadRecord} disabled={!selectedId || loadingRecord || saving}>Reload</button>
              <button type="submit" className="pcr-clinical-primary" disabled={!canEdit || !dirty}>{saving ? "Saving…" : "Save & verify"}</button>
            </div>
          </form>
          <section className="pcr-clinical-section">
            <h2>Record history</h2>
            <p className="pcr-clinical-muted">Metadata only. Patient values and ciphertext are not displayed in this history.</p>
            {history.length === 0 && <p className="pcr-clinical-muted">No saved revisions yet.</p>}
            <ol className="pcr-clinical-history">
              {history.map((item) => (
                <li key={`${item.revision}-${item.occurred_at}`}>
                  <strong>Revision {item.revision}</strong>
                  <span>{item.action}</span>
                  <time dateTime={item.occurred_at}>{new Date(item.occurred_at).toLocaleString()}</time>
                  <code>{item.payload_sha256}</code>
                </li>
              ))}
            </ol>
          </section>
        </>
      )}
    </main>
  );
}
