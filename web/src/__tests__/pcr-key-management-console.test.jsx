import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const source = fs.readFileSync(path.join(process.cwd(), "src/consoles/pcr_key_management_console.jsx"), "utf8");
const css = fs.readFileSync(path.join(process.cwd(), "src/consoles/pcr_key_management_console.css"), "utf8");
const app = fs.readFileSync(path.join(process.cwd(), "src/App.jsx"), "utf8");
const route = fs.readFileSync(path.join(process.cwd(), "../backend/backend_routes_pcr_detail.js"), "utf8");

describe("tenant clinical encryption key management", () => {
  it("shows version and record-count metadata without exposing key material or clinical values", () => {
    expect(source).toContain("/pcr/clinical-encryption/rotation-status");
    expect(source).toContain("configuredVersions");
    expect(source).toContain("missingKeyVersions");
    expect(source).not.toMatch(/localStorage|sessionStorage|indexedDB|encryptedPayload|patientName|clinicalNarrative/);
    expect(source).toContain("No key material or AWS credentials are displayed or sent to this browser");
  });

  it("requires a deliberate confirmation before starting a bounded rotation batch", () => {
    expect(source).toContain("window.confirm(");
    expect(source).toContain('apiRequest(session, "POST", "/pcr/clinical-encryption/rotate"');
    expect(source).toContain("confirm: true");
    expect(source).toContain("batchSize: status.batchSizeDefault || 5");
    expect(route).toContain('req.body?.confirm !== true');
    expect(route).toContain("MAX_ROTATION_BATCH_SIZE");
  });

  it("provisions tenant KMS without collecting or persisting AWS credentials in the browser", () => {
    expect(source).toContain("/pcr/clinical-encryption/kms/configure");
    expect(source).toContain("/pcr/clinical-encryption/kms/rotate");
    expect(source).toContain('id="pcr-kms-key-arn"');
    expect(source).toContain("AWS credentials must be supplied to the EMS server environment");
    expect(source).not.toMatch(/AWS_SECRET_ACCESS_KEY|AWS_SESSION_TOKEN|secretAccessKey|accessKeyId/);
    expect(route).toContain('req.body?.confirm !== true');
    expect(route).toContain('requireRole("it_admin")');
  });

  it("keeps finalized records visible as protected old-key references", () => {
    expect(source).toContain("Finalized / protected");
    expect(source).toContain("Finalized charts remain unchanged");
    expect(source).toContain("retirementSafe");
    expect(source).toContain("Keep those keys available");
  });

  it("restricts key-management navigation and API access to tenant IT administrators", () => {
    expect(app).toContain('clinical_keys: { label: "Clinical Keys", Component: PcrKeyManagementConsole }');
    expect(app).toContain('it_admin: ["ops", "schedule", "reports", "team", "clinical_keys"]');
    expect(app).not.toContain('const DEMO_VIEWS = ["dispatch", "field", "epcr", "clinical", "compliance", "clinical_keys"]');
    expect(route).toContain('requireRole("it_admin")');
  });

  it("provides responsive, theme-aware, keyboard-visible controls", () => {
    expect(css).toContain("@media (max-width: 760px)");
    expect(css).toContain("@media (max-width: 460px)");
    expect(css).toContain('body[data-ems-theme="light"]');
    expect(css).toContain(":focus-visible");
  });
});
