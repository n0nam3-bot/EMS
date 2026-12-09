import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AboutEmsButton, EmsVersionPanel } from "../components/ems_version.jsx";

const payload = {
  product: "EMS Dispatch & Operations",
  releaseId: "EMS-0014",
  releaseSequence: 14,
  backendBuild: 20,
  channel: "production",
  sourceCommit: "0123456789abcdef0123456789abcdef01234567",
};
const response = (body = payload, ok = true) => ({ ok, status: ok ? 200 : 503, json: async () => body });

beforeEach(() => vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response())));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("About EMS version visibility", () => {
  it("lets a company user view the deployed release and shared-deployment explanation", async () => {
    render(<AboutEmsButton apiBaseUrl="https://ems.example.test/api" />);
    expect(fetch).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "About EMS" }));
    expect(await screen.findByText("EMS-0014")).toBeTruthy();
    expect(screen.getByText(/All companies using this shared EMS deployment run the same application release/)).toBeTruthy();
    expect(fetch).toHaveBeenCalledWith("https://ems.example.test/api/version", expect.objectContaining({ cache: "no-store", method: "GET" }));
    expect(screen.getByText("Production")).toBeTruthy();
    expect(screen.getByText("20")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Close About EMS" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("shows the same deployed release in the Platform administration panel", async () => {
    render(<EmsVersionPanel apiBaseUrl="https://ems.example.test/api" />);
    expect(await screen.findByText("EMS-0014")).toBeTruthy();
    expect(screen.getByText("Shared by all companies on this deployment.")).toBeTruthy();
    expect(fetch).toHaveBeenCalledWith("https://ems.example.test/api/version", expect.objectContaining({ cache: "no-store" }));
  });

  it("surfaces a failed version lookup instead of showing a stale or invented version", async () => {
    fetch.mockResolvedValueOnce(response({ error: "unavailable" }, false));
    render(<EmsVersionPanel apiBaseUrl="https://ems.example.test/api" />);
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.queryByText("EMS-0014")).toBeNull();
  });
});
