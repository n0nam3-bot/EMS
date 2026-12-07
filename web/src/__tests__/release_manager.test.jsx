import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import ReleaseManager from "../components/release_manager.jsx";

const session = { apiBaseUrl: "https://ems.example.test/api", token: "platform-token" };
const jsonResponse = (body, ok = true, status = 200) => ({ ok, status, json: async () => body });
const catalog = {
  deploymentScope: "shared",
  current: { releaseId: "EMS-0010", releaseSequence: 10 },
  releases: [
    { releaseId: "EMS-0011", releaseSequence: 11, title: "Next release", publishedAt: "2026-12-08T12:00:00.000Z", archiveSha256: "a".repeat(64), deployable: true, requiresDatabase: false },
    { releaseId: "EMS-0010", releaseSequence: 10, title: "Current deployment", publishedAt: "2026-12-07T05:31:16.000Z", archiveSha256: "b".repeat(64), deployable: true, requiresDatabase: false },
  ],
};

beforeEach(() => vi.stubGlobal("fetch", vi.fn()));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("Release Manager", () => {
  it("loads verified releases, keeps company-specific deployment unavailable, and queues a confirmed shared rollout", async () => {
    fetch.mockResolvedValueOnce(jsonResponse(catalog));
    fetch.mockResolvedValueOnce(jsonResponse({
      queued: true,
      status: "queued",
      releaseId: "EMS-0011",
      scope: "shared",
      message: "EMS-0011 was queued for the shared production deployment. It is not deployed yet.",
      workflowUrl: "https://github.com/n0nam3-bot/EMS/actions/workflows/deploy-release.yml",
    }, true, 202));

    render(<ReleaseManager session={session} />);
    expect(await screen.findByText("EMS-0010")).toBeTruthy();
    const version = screen.getByRole("combobox", { name: "Published EMS version" });
    expect([...version.options].some((option) => option.value === "EMS-0011")).toBe(true);
    expect([...version.options].find((option) => option.textContent.includes("EMS-0010")).disabled).toBe(true);
    expect(screen.getByRole("option", { name: /Specific company/ }).disabled).toBe(true);

    fireEvent.change(version, { target: { value: "EMS-0011" } });
    fireEvent.click(screen.getByRole("button", { name: "Review deployment" }));
    expect(screen.getByRole("group", { name: "Confirm production deployment" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Confirm and queue deployment" }));

    expect(await screen.findByText("EMS-0011 queued successfully")).toBeTruthy();
    await waitFor(() => expect(fetch).toHaveBeenLastCalledWith(
      `${session.apiBaseUrl}/platform/releases/deploy`,
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({ Authorization: "Bearer platform-token" }),
        body: JSON.stringify({ releaseId: "EMS-0011", target: "shared" }),
      }),
    ));
    expect(screen.getByRole("link", { name: "View deployment workflow" }).getAttribute("href")).toContain("deploy-release.yml");
  });

  it("explains that deployment integration setup is required without inventing a catalog", async () => {
    fetch.mockResolvedValueOnce(jsonResponse({ error: "Release Manager setup is incomplete." }, false, 503));
    render(<ReleaseManager session={session} />);
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Open one-time Release Manager setup instructions" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Review deployment" })).toBeNull();
  });

  it("does not make an update available when no newer published release exists", async () => {
    fetch.mockResolvedValueOnce(jsonResponse({ ...catalog, releases: [catalog.releases[1]] }));
    render(<ReleaseManager session={session} />);
    expect(await screen.findByText("No newer validated release available")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Review deployment" }).disabled).toBe(true);
  });
});
