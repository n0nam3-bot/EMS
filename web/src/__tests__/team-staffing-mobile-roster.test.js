import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// The updater runs `npm test` with `working-directory: web`. Resolve files from
// that package root rather than import.meta.url: Vitest's hosted runner may
// expose a non-file module URL, which fs.readFileSync cannot open as a file URL.
const webRoot = process.cwd();
const indexHtml = readFileSync(resolve(webRoot, "index.html"), "utf8");
const css = readFileSync(resolve(webRoot, "public/ems-team-roster-mobile.css"), "utf8");
const teamConsole = readFileSync(resolve(webRoot, "src/consoles/team_console.jsx"), "utf8");

describe("R18 mobile Team staffing roster", () => {
  it("loads the roster stylesheet from the Vite application shell", () => {
    expect(indexHtml).toContain('<link rel="stylesheet" href="./ems-team-roster-mobile.css" />');
  });

  it("shows the existing assignment summary only below the phone breakpoint", () => {
    expect(css).toContain("@media (max-width: 639px)");
    expect(css).toContain("display: grid !important");
    expect(css).toContain("grid-template-rows: auto auto");
    expect(css).toContain("grid-column: 2 / 4");
    expect(css).toContain("display: block !important");
  });

  it("scopes the layout to field-person rows with a real assignment summary", () => {
    expect(css).toContain("button[aria-expanded]:has(> span.w-2.h-2.rounded-full.shrink-0)");
    expect(css).toContain(":has(> span:nth-child(4):not(:empty))");
    expect(teamConsole).toContain('className="hidden sm:block text-xs max-w-48 text-right truncate shrink-0"');
    expect(teamConsole).toContain('u.seat_role === "driver" ? "Driver" : "Non-driver"');
    expect(teamConsole).toContain('u.vehicle_number ? ` · #${u.vehicle_number}` : ""');
  });

  it("does not add assignment controls to Team; OPS remains the assignment authority", () => {
    expect(teamConsole).toContain("CURRENT UNIT ASSIGNMENT · MANAGED IN OPS");
    expect(teamConsole).toContain("OPS manages unit and seat assignments");
    expect(teamConsole).not.toContain("Set current unit");
  });


  it("keeps a visible keyboard focus indicator inside the clipped phone roster row", () => {
    expect(css).toContain(":focus-visible {");
    expect(css).toContain("outline: 3px solid #2563eb;");
    expect(css).toContain("outline-offset: -3px;");
    expect(css).toContain("position: relative;");
    expect(css).toContain("z-index: 1;");
  });

  it("limits hover feedback to fine-pointer devices and preserves the phone touch target", () => {
    expect(css).toContain("@media (max-width: 639px) and (hover: hover) and (pointer: fine)");
    expect(css).toContain(":hover:not(:focus-visible) {");
    expect(css).toContain("background-color: rgba(37, 99, 235, 0.10) !important;");
    expect(css).toContain("min-height: 3.65rem;");
  });

});
