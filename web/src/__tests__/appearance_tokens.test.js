import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(resolve(process.cwd(), "src", "appearance_tokens.css"), "utf8");
const entry = readFileSync(resolve(process.cwd(), "src", "main.jsx"), "utf8");

function themeTokens(theme) {
  const block = css.match(new RegExp(
    `html\\[data-ems-theme="${theme}"\\],\\s*body\\[data-ems-theme="${theme}"\\]\\s*\\{([^}]*)\\}`,
  ));
  if (!block) throw new Error(`Missing ${theme} theme token block`);
  const read = (name) => {
    const found = block[1].match(new RegExp(`--ems-ui-${name}:\\s*(#[0-9a-fA-F]{6})\\s*;`));
    if (!found) throw new Error(`Missing --ems-ui-${name} in ${theme} theme block`);
    return found[1];
  };
  return {
    background: read("selection-bg"),
    foreground: read("selection-fg"),
    border: read("selection-border"),
  };
}

function luminance(hex) {
  const channels = [0, 2, 4].map((offset) => parseInt(hex.slice(offset + 1, offset + 3), 16) / 255);
  const linear = channels.map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(a, b) {
  const values = [luminance(a), luminance(b)].sort((left, right) => right - left);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

describe("EMS unified theme tokens", () => {
  it.each(["dark", "light"])("defines a readable selected-state pair in %s mode", (theme) => {
    const tokens = themeTokens(theme);
    expect(contrastRatio(tokens.background, tokens.foreground)).toBeGreaterThanOrEqual(4.5);
    expect(tokens.border).toMatch(/^#[0-9a-fA-F]{6}$/);
  });

  it("defines the shared semantic roles used by all consoles", () => {
    for (const token of [
      "--ems-ui-page", "--ems-ui-surface", "--ems-ui-surface-sunken",
      "--ems-ui-text-primary", "--ems-ui-text-secondary", "--ems-ui-border",
      "--ems-ui-action-bg", "--ems-ui-action-fg", "--ems-ui-selection-bg",
      "--ems-ui-selection-fg", "--ems-ui-hover-bg", "--ems-ui-focus-ring",
      "--ems-ui-success", "--ems-ui-warning", "--ems-ui-danger", "--ems-ui-info-bg",
    ]) expect(css).toContain(token);
  });

  it("applies the same selected-state contract to accessible controls", () => {
    expect(css).toContain('html[data-ems-theme] #root button[aria-pressed="true"]');
    expect(css).toContain('#root [aria-selected="true"]');
    expect(css).toContain('#root [data-selected="true"]');
    expect(css).toContain("background-color: var(--ems-ui-selection-bg) !important;");
    expect(css).toContain("color: var(--ems-ui-selection-fg) !important;");
  });

  it("maps the New Call pin-picker legacy dark surface to theme-aware panel tokens", () => {
    expect(css).toContain('[style*="#0F161F"]');
    expect(css).toContain('[style*="rgb(15, 22, 31)"]');
    expect(css).toContain("background-color: var(--ems-ui-map-picker-surface) !important;");
    expect(css).toContain("border-color: var(--ems-ui-map-picker-border) !important;");
  });

  it("loads after the legacy theme compatibility styles", () => {
    expect(entry.indexOf("./appearance_tokens.css")).toBeGreaterThan(entry.indexOf("./appearance_light_fixes.css"));
    expect(entry.indexOf("./appearance_tokens.css")).toBeGreaterThan(entry.indexOf("./map_legend_theme_fix.css"));
  });
});
