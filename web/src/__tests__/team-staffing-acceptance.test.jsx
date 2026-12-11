import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import TeamConsole from "../consoles/team_console.jsx";
import { defaultSeat } from "../consoles/ops_console.jsx";

const mocks = vi.hoisted(() => ({
  apiRequest: vi.fn(),
  apiRequestPaged: vi.fn(),
  canDrive: true,
  rejectEligibilityUpdate: false,
}));

vi.mock("../api.js", () => ({
  apiRequest: mocks.apiRequest,
  apiRequestPaged: mocks.apiRequestPaged,
}));

const session = { user: { id: "supervisor-demo-1" }, agency: "Demo EMS" };
const person = {
  user_id: "employee-demo-42",
  display_name: "Alex Demo",
  email: "alex.demo@example.test",
  employee_number: "D-42",
  is_active: true,
  mfa_enabled: true,
  field_level: "emt",
  roles: ["crew"],
  crew_member_id: "crew-demo-42",
  unit_id: "unit-demo-4",
  unit_designation: "Medic 4",
  seat_role: "driver",
  vehicle_number: "214",
};

function makeUnit(crew = []) {
  return { unit_id: "unit-demo-4", unit_designation: "Medic 4", crew };
}

beforeEach(() => {
  mocks.canDrive = true;
  mocks.rejectEligibilityUpdate = false;
  mocks.apiRequest.mockReset();
  mocks.apiRequestPaged.mockReset();
  mocks.apiRequest.mockImplementation(async (_session, method, path, body) => {
    if (method === "GET" && path === "/certification-types") return [];
    if (method === "GET" && path === "/certifications?crewMemberId=crew-demo-42") return [];
    if (method === "PATCH" && path === "/users/employee-demo-42") {
      if (mocks.rejectEligibilityUpdate) {
        throw new Error("Driving eligibility cannot be removed while current or future Driver duties remain.");
      }
      if (Object.prototype.hasOwnProperty.call(body || {}, "canDrive")) {
        mocks.canDrive = Boolean(body.canDrive);
      }
      return { can_drive: mocks.canDrive };
    }
    throw new Error(`Unexpected demo API request: ${method} ${path}`);
  });
  mocks.apiRequestPaged.mockImplementation(async () => ({
    rows: [{ ...person, can_drive: mocks.canDrive }],
    total: 1,
  }));
});

afterEach(() => cleanup());

describe("R18 staffing acceptance", () => {
  it("shows unit, seat and vehicle as read-only details in a phone-first layout", async () => {
    render(<TeamConsole session={session} />);

    fireEvent.click(await screen.findByRole("button", { name: /Alex Demo/ }));

    const assignmentHeading = await screen.findByText(/CURRENT UNIT ASSIGNMENT · MANAGED IN OPS/);
    const assignmentGrid = screen.getByText("Assigned unit", { exact: true }).closest("label")?.parentElement;

    expect(assignmentGrid?.className).toContain("grid-cols-1");
    expect(assignmentHeading.parentElement?.querySelector("select")).toBeNull();
    expect(screen.getByText("Medic 4", { exact: true })).toBeTruthy();
    expect(screen.getByText("Driver", { exact: true })).toBeTruthy();
    expect(screen.getByText("Vehicle 214", { exact: true })).toBeTruthy();
  });

  it("persists employee-level driving eligibility without editing the current seat", async () => {
    render(<TeamConsole session={session} />);
    fireEvent.click(await screen.findByRole("button", { name: /Alex Demo/ }));

    const eligibility = await screen.findByRole("checkbox", { name: /Eligible to drive agency vehicles/ });
    expect(eligibility.checked).toBe(true);

    fireEvent.click(eligibility);

    await waitFor(() => {
      expect(mocks.apiRequest).toHaveBeenCalledWith(
        session,
        "PATCH",
        "/users/employee-demo-42",
        { canDrive: false },
      );
    });
    await waitFor(() => expect(eligibility.checked).toBe(false));
    expect(screen.getByText("Driver", { exact: true })).toBeTruthy();
  });

  it("keeps the displayed eligibility unchanged when the API refuses a revocation", async () => {
    mocks.rejectEligibilityUpdate = true;
    render(<TeamConsole session={session} />);
    fireEvent.click(await screen.findByRole("button", { name: /Alex Demo/ }));

    const eligibility = await screen.findByRole("checkbox", { name: /Eligible to drive agency vehicles/ });
    fireEvent.click(eligibility);

    await screen.findByText(/Driving eligibility cannot be removed while current or future Driver duties remain/);
    expect(eligibility.checked).toBe(true);
  });

  it("only defaults an explicitly eligible employee into an empty Driver seat", () => {
    expect(defaultSeat({ can_drive: false }, makeUnit())).toBe("non_driver");
    expect(defaultSeat({ canDrive: true }, makeUnit())).toBe("driver");
    expect(defaultSeat({ can_drive: true }, makeUnit([{ role: "driver" }]))).toBe("non_driver");
  });
});
