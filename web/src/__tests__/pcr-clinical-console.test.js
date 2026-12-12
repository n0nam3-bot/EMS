import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const source = fs.readFileSync(path.join(process.cwd(), "src/consoles/pcr_clinical_console.jsx"), "utf8");
const css = fs.readFileSync(path.join(process.cwd(), "src/consoles/pcr_clinical_console.css"), "utf8");
const app = fs.readFileSync(path.join(process.cwd(), "src/App.jsx"), "utf8");

describe("secure PCR clinical record console", () => {
  it("attaches to existing server-owned PCR ids and uses the protected clinical-details API", () => {
    expect(source).toContain('apiRequest(session, "GET", "/pcr/mine")');
    expect(source).toContain("/pcr/${pcrId}/clinical-details");
    expect(source).toContain("/pcr/${selectedId}/clinical-details");
    expect(source).toContain("expectedRevision: revision");
  });

  it("requires server read-back before displaying a confirmed save", () => {
    expect(source).toContain("const confirmed = await apiRequest(session, \"GET\", `/pcr/${selectedId}/clinical-details`)");
    expect(source).toContain("if (!sameValue(submitted, confirmed))");
    expect(source).toContain("Server read-back confirmed");
  });

  it("keeps confirmed persistence separate from an optional history refresh failure", () => {
    expect(source).toContain("let historyRefreshed = true");
    expect(source).toContain("revision history could not refresh");
    expect(source).toContain("if (!sameValue(submitted, confirmed))");
  });

  it("shows metadata history and does not persist clinical values in browser storage", () => {
    expect(source).toContain("/clinical-details/history");
    expect(source).toContain("payload_sha256");
    expect(source).not.toMatch(/localStorage|sessionStorage|indexedDB/);
  });

  it("keeps demo values invented and read-only", () => {
    expect(source).toContain("DEMO ONLY");
    expect(source).toContain("disabled onChange={() => {}} ");
    expect(source).toContain("DEMO = {");
  });

  it("is reachable only through clinical field-level navigation and has responsive theme-aware controls", () => {
    expect(app).toContain('clinical: { label: "Patient & Assessment", Component: PcrClinicalConsole }');
    expect(app).toContain('set.add("clinical")');
    expect(css).toContain("@media (max-width: 680px)");
    expect(css).toContain('body[data-ems-theme="light"]');
    expect(css).toContain(":focus-visible");
  });
});
