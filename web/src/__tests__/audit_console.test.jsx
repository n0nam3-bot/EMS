import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import AuditConsole, { detailSummary, queryPath } from "../consoles/audit_console.jsx";

const session = { apiBaseUrl: "https://ems.example.test/api", token: "test-token", agency: "Test EMS" };
const row = (audit_id = 12, overrides = {}) => ({
  audit_id,
  tenant_id: "11111111-1111-4111-8111-111111111111",
  actor_user_id: "22222222-2222-4222-8222-222222222222",
  action: "update",
  table_name: "crew_members",
  record_id: "33333333-3333-4333-8333-333333333333",
  detail: { changed: ["field_level", "can_drive"] },
  occurred_at: "2026-12-05T14:00:00.000Z",
  row_hash: "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
  ...overrides,
});
const jsonResponse = (body, ok = true, status = 200) => ({ ok, status, json: async () => body });

beforeEach(() => vi.stubGlobal("fetch", vi.fn()));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("AuditConsole", () => {
  it("loads and displays read-only audit metadata", async () => {
    fetch.mockResolvedValueOnce(jsonResponse([row()]));
    render(<AuditConsole session={session} />);
    expect(await screen.findByText("Audit trail")).toBeTruthy();
    expect(await screen.findByText("crew_members")).toBeTruthy();
    expect(screen.getByText("Changed columns: field_level, can_drive")).toBeTruthy();
    expect(screen.getByText(/entries loaded/)).toBeTruthy();
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining("/audit?limit=100"), expect.objectContaining({ headers: { "Content-Type": "application/json", Authorization: "Bearer test-token" } }));
  });

  it("applies table and action filters through the existing audit endpoint", async () => {
    fetch.mockResolvedValueOnce(jsonResponse([row()]));
    fetch.mockResolvedValueOnce(jsonResponse([row()]));
    render(<AuditConsole session={session} />);
    await screen.findByText("crew_members");
    fireEvent.change(screen.getByLabelText("Table name"), { target: { value: "crew_members" } });
    fireEvent.change(screen.getByLabelText("Action"), { target: { value: "update" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply filters" }));
    await waitFor(() => expect(fetch).toHaveBeenLastCalledWith(expect.stringContaining("tableName=crew_members"), expect.any(Object)));
    expect(fetch).toHaveBeenLastCalledWith(expect.stringContaining("action=update"), expect.any(Object));
  });

  it("loads older entries by using the last audit ID as the before cursor", async () => {
    const firstPage = Array.from({ length: 100 }, (_, i) => row(1000 - i));
    fetch.mockResolvedValueOnce(jsonResponse(firstPage));
    fetch.mockResolvedValueOnce(jsonResponse([row(800)]));
    render(<AuditConsole session={session} />);
    await screen.findByText("100 entries loaded · newest first");
    fireEvent.click(screen.getByRole("button", { name: "Load older entries" }));
    await waitFor(() => expect(fetch).toHaveBeenLastCalledWith(expect.stringContaining("before=901"), expect.any(Object)));
    expect(await screen.findByText("101 entries loaded · newest first")).toBeTruthy();
  });

  it("runs chain verification and reports both clean and damaged outcomes", async () => {
    fetch.mockResolvedValueOnce(jsonResponse([]));
    fetch.mockResolvedValueOnce(jsonResponse({ ok: false, entriesChecked: 14, problems: [{ audit_id: 8, problem: "row_hash does not match" }] }));
    render(<AuditConsole session={session} />);
    await screen.findByText("No audit entries match these filters.");
    fireEvent.click(screen.getByRole("button", { name: "Verify chain" }));
    expect(await screen.findByText("Integrity problems detected")).toBeTruthy();
    expect(screen.getByText("Entry 8: row_hash does not match")).toBeTruthy();
    expect(fetch).toHaveBeenLastCalledWith(`${session.apiBaseUrl}/audit/verify`, expect.any(Object));
  });

  it("surfaces an API error instead of displaying a false empty state", async () => {
    fetch.mockResolvedValueOnce(jsonResponse({ error: "Audit access unavailable" }, false, 403));
    render(<AuditConsole session={session} />);
    expect((await screen.findByRole("alert")).textContent).toContain("Audit access unavailable");
    expect(screen.queryByText("No audit entries match these filters.")).toBeNull();
  });
});

describe("audit detail helpers", () => {
  it("summarizes known metadata and ignores unknown payload keys", () => {
    expect(detailSummary({ changed: ["status"], patient_name: "Must never appear" })).toBe("Changed columns: status");
    expect(detailSummary({ filters: { action: "view", recordId: "abc", tableName: "" } })).toBe("Filters: action, recordId");
  });

  it("does not expose query-string values from denied-request URLs", () => {
    expect(detailSummary({ method: "GET", path: "/api/pcr/123?search=patient%20name&address=private" })).toBe("GET /api/pcr/123");
  });

  it("does not expose arbitrary free-text reason fields", () => {
    expect(detailSummary({ reason: "synthetic private free-text" })).toBe("Recorded metadata");
  });

  it("builds a stable URL-encoded cursor query", () => {
    expect(queryPath({ tableName: "patient care", action: "view", actorUserId: "", recordId: "" }, 42)).toBe("/audit?limit=100&tableName=patient+care&action=view&before=42");
  });
});
