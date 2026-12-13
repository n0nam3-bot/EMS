import React from "react";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import DispatchReliability from "../DispatchReliability.jsx";

const { getSnapshot } = vi.hoisted(() => ({ getSnapshot: vi.fn() }));
vi.mock("../dispatch_reliability.js", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    DISPATCH_RELIABILITY_EVENT: "ems:dispatch-reliability-test",
    DISPATCH_STALE_AFTER_MS: 60_000,
    getDispatchReliabilitySnapshot: getSnapshot,
  };
});

function makeSnapshot() {
  const now = Date.now();
  return {
    pendingActions: 2,
    lastActionStatus: null,
    reads: {
      incidents: { lastAttemptAt: now, lastSuccessAt: now, serverTime: new Date(now).toISOString() },
      units: { lastAttemptAt: now, lastSuccessAt: now, serverTime: new Date(now).toISOString() },
    },
  };
}
function dispatchMarkup() {
  return `
    <div class="dispatch-root">
      <style></style>
      <div class="dispatch-header">
        <div><span>Agency</span><strong>Citywide Dispatch</strong></div>
        <div data-testid="dispatch-header-controls" class="flex items-center gap-3 flex-wrap"></div>
      </div>
      <section data-testid="unit-board">UNIT BOARD</section>
    </div>
  `;
}
function mountDispatchShell() {
  const root = document.createElement("div");
  root.id = "root";
  root.innerHTML = dispatchMarkup();
  document.body.appendChild(root);
  return root;
}

beforeEach(() => {
  window.location.hash = "#/dispatch";
  getSnapshot.mockReturnValue(makeSnapshot());
});

afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
  vi.clearAllMocks();
});

describe("Dispatch freshness status layout", () => {
  it("renders inside the Dispatch header controls, not as a fixed board overlay", async () => {
    const root = mountDispatchShell();
    render(<DispatchReliability />);

    const status = await screen.findByRole("status", { name: /Dispatch data freshness/ });
    const controls = root.querySelector('[data-testid="dispatch-header-controls"]');
    expect(controls.contains(status)).toBe(true);
    expect(status.style.position).not.toBe("fixed");
    // This fixture has two pending writes, so the component must remain in
    // the syncing state. A separate zero-pending test verifies the settled
    // "Dispatch data live" state.
    expect(status.textContent).toContain("Live data syncing");
    expect(status.textContent).toContain("Last sync");
    expect(status.textContent).toContain("Saving 2");
    expect(controls.className).toContain("flex-wrap");
  });

  it("reports live data once all writes have settled", async () => {
    const snapshot = makeSnapshot();
    snapshot.pendingActions = 0;
    getSnapshot.mockReturnValue(snapshot);
    mountDispatchShell();
    render(<DispatchReliability />);
    const status = await screen.findByRole("status", { name: /Dispatch data freshness/ });
    expect(status.textContent).toContain("Dispatch data live");
    expect(status.textContent).not.toContain("Saving");
  });

  it.each([
    ["Live data syncing", (snapshot) => {}],
    ["Dispatch data may be stale", (snapshot, now) => {
      snapshot.reads.incidents.lastSuccessAt = now - 120_000;
      snapshot.reads.units.lastSuccessAt = now - 120_000;
      snapshot.reads.incidents.serverTime = new Date(now - 120_000).toISOString();
      snapshot.reads.units.serverTime = new Date(now - 120_000).toISOString();
    }],
    ["Connection issue", (snapshot, now) => {
      snapshot.reads.units.lastErrorAt = now + 1;
    }],
  ])("preserves the %s state", async (label, adjust) => {
    const snapshot = makeSnapshot();
    adjust(snapshot, Date.now());
    getSnapshot.mockReturnValue(snapshot);
    mountDispatchShell();
    render(<DispatchReliability />);
    const status = await screen.findByRole("status", { name: /Dispatch data freshness/ });
    expect(status.textContent).toContain(label);
  });

  it.each([
    [{ kind: "connection", at: Date.now() }, "Action outcome uncertain"],
    [{ kind: "reconciled", at: Date.now() }, "Action needs verification"],
  ])("renders the explicit operational write outcome %s", async (lastActionStatus, expectedLabel) => {
    const snapshot = makeSnapshot();
    snapshot.pendingActions = 0;
    snapshot.lastActionStatus = lastActionStatus;
    getSnapshot.mockReturnValue(snapshot);
    mountDispatchShell();
    render(<DispatchReliability />);
    const status = await screen.findByRole("status", { name: /Dispatch data freshness/ });
    expect(status.textContent).toContain(expectedLabel);
  });

  it("waits for the Dispatch header when the console mounts after the shell", async () => {
    const root = document.createElement("div");
    root.id = "root";
    document.body.appendChild(root);
    render(<DispatchReliability />);

    act(() => {
      root.innerHTML = dispatchMarkup();
    });

    const status = await screen.findByRole("status", { name: /Dispatch data freshness/ });
    expect(root.querySelector('[data-testid="dispatch-header-controls"]').contains(status)).toBe(true);
  });

  it("reattaches to the replacement header controls after a console remount", async () => {
    const root = mountDispatchShell();
    render(<DispatchReliability />);
    await screen.findByRole("status", { name: /Dispatch data freshness/ });
    const oldControls = root.querySelector('[data-testid="dispatch-header-controls"]');
    const replacement = document.createElement("div");
    replacement.dataset.testid = "dispatch-header-controls";
    replacement.className = "flex items-center gap-3 flex-wrap";
    act(() => {
      oldControls.replaceWith(replacement);
    });

    await waitFor(() => {
      // React recreates portal children when the target container changes.
      // Assert the current node, not the pre-remount DOM reference.
      const currentStatus = screen.getByRole("status", { name: /Dispatch data freshness/ });
      expect(replacement.contains(currentStatus)).toBe(true);
      expect(oldControls.contains(currentStatus)).toBe(false);
    });
  });

  it("removes the status when navigation leaves Dispatch", async () => {
    mountDispatchShell();
    render(<DispatchReliability />);
    await screen.findByRole("status", { name: /Dispatch data freshness/ });

    act(() => {
      window.location.hash = "#/ops";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });

    await waitFor(() => expect(screen.queryByRole("status", { name: /Dispatch data freshness/ })).toBeNull());
  });
});
