import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import postcss from "postcss";
import { describe, expect, it } from "vitest";

const css = readFileSync(resolve(process.cwd(), "src", "appearance_tokens.css"), "utf8");
const appearanceCss = readFileSync(resolve(process.cwd(), "src", "appearance.css"), "utf8");
const dispatchSource = readFileSync(resolve(process.cwd(), "src", "consoles", "dispatch_console.jsx"), "utf8");
const qaSource = readFileSync(resolve(process.cwd(), "src", "consoles", "qa_console.jsx"), "utf8");
const opsSource = readFileSync(resolve(process.cwd(), "src", "consoles", "ops_console.jsx"), "utf8");

function themeBlock(theme) {
  const found = css.match(new RegExp(
    `html\\[data-ems-theme="${theme}"\\],\\s*body\\[data-ems-theme="${theme}"\\]\\s*\\{([\\s\\S]*?)\\n\\}`,
  ));
  if (!found) throw new Error(`Missing canonical ${theme} palette block`);
  return found[1];
}

function tokenValue(block, name) {
  const found = block.match(new RegExp(`--ems-ui-${name}:\\s*([^;]+);`));
  if (!found) throw new Error(`Missing --ems-ui-${name}`);
  return found[1].trim();
}

function luminance(hex) {
  const channels = [0, 2, 4].map((offset) => parseInt(hex.slice(offset + 1, offset + 3), 16) / 255);
  const linear = channels.map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(background, foreground) {
  const [lighter, darker] = [luminance(background), luminance(foreground)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

describe("EMS universal theme contract", () => {
  it.each(["dark", "light"])("owns the complete canonical palette in %s mode", (theme) => {
    const block = themeBlock(theme);
    for (const name of [
      "page", "surface", "surface-sunken", "surface-raised", "surface-row-selected",
      "text-primary", "text-secondary", "text-subtle", "border", "border-muted",
      "accent", "action-bg", "action-fg", "action-border", "success", "success-bg",
      "success-border", "danger", "danger-bg", "danger-border", "warning", "warning-bg",
      "warning-border", "info", "info-bg", "info-border", "selection-bg", "selection-fg",
      "selection-border", "hover-bg", "focus-ring", "map-legend-surface", "map-legend-text",
      "map-marker-label-surface", "map-marker-label-text", "map-marker-label-border",
      "calendar-today", "color-scheme",
    ]) expect(tokenValue(block, name)).not.toBe("");
  });

  it.each(["dark", "light"])("makes legacy theme variables aliases in %s mode", (theme) => {
    const block = themeBlock(theme);
    for (const [legacy, canonical] of [
      ["page", "page"], ["panel", "surface"], ["sunken", "surface-sunken"],
      ["text", "text-primary"], ["muted", "text-secondary"], ["subtle", "text-subtle"],
      ["border", "border"], ["row-raised", "surface-raised"], ["row-selected", "surface-row-selected"],
      ["accent", "accent"], ["success", "success"], ["danger", "danger"], ["warning", "warning"],
    ]) expect(block).toContain(`--ems-${legacy}: var(--ems-ui-${canonical});`);
  });

  it.each(["dark", "light"])("keeps normal text, links, actions and selected controls readable in %s mode", (theme) => {
    const block = themeBlock(theme);
    const surface = tokenValue(block, "surface");
    for (const name of ["text-primary", "text-secondary", "text-subtle", "link"]) {
      expect(contrastRatio(surface, tokenValue(block, name))).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrastRatio(tokenValue(block, "action-bg"), tokenValue(block, "action-fg"))).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(tokenValue(block, "selection-bg"), tokenValue(block, "selection-fg"))).toBeGreaterThanOrEqual(4.5);
  });

  it("provides common primitives for page, panel, control and semantic status treatments", () => {
    for (const selector of [
      ".ems-ui-page", ".ems-ui-surface", ".ems-ui-surface-sunken", ".ems-ui-surface-raised",
      ".ems-ui-primary-action", ".ems-ui-success-state", ".ems-ui-danger-state",
      ".ems-ui-warning-state", ".ems-ui-info-state", ".ems-ui-control",
      '[data-ems-surface="panel"]', '[data-ems-tone="success"]', '[data-ems-variant="primary"]',
    ]) expect(css).toContain(selector);
  });

  it("applies token colors to native controls, placeholders, tables and utility classes", () => {
    expect(css).toContain("#root textarea");
    expect(css).toContain("#root select");
    expect(css).toContain("#root option");
    expect(css).toContain("accent-color: var(--ems-ui-accent)");
    expect(css).toContain("#root th");
    expect(css).toContain("#root .bg-slate-950");
    expect(css).toContain("#root .text-slate-100");
  });

  it("routes legacy inline application palette values through canonical tokens", () => {
    expect(css).toContain('[style*="background-color: rgb(10, 14, 19)"]');
    expect(css).toContain("background: var(--ems-ui-page) !important;");
    expect(css).toContain("background: var(--ems-ui-surface) !important;");
    expect(css).toContain("color: var(--ems-ui-text-primary) !important;");
    expect(css).toContain("border-color: var(--ems-ui-success-border) !important;");
  });


  it("keeps the legacy appearance stylesheet structural instead of defining a second palette", () => {
    expect(appearanceCss).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(appearanceCss).not.toMatch(/rgba?\s*\(/i);
    expect(appearanceCss).toContain("background-color: var(--ems-ui-page)");
    expect(appearanceCss).toContain("color-scheme: var(--ems-ui-color-scheme)");
    expect(appearanceCss).toContain("background: var(--ems-ui-surface)");
    expect(appearanceCss).toContain("color: var(--ems-ui-text-primary)");
  });

  it("keeps map feature colors independent from application surface tokens", () => {
    expect(css).toContain("--ems-ui-map-marker-label-surface");
    expect(css).toContain("--ems-ui-map-marker-label-text");
    expect(css).not.toContain(".leaflet-marker-icon {\n  filter:");
    expect(css).not.toContain(".mapboxgl-marker {\n  filter:");
  });

  it("keeps a single readable selected-state treatment and visible keyboard focus", () => {
    expect(css).toContain('button[aria-pressed="true"]');
    expect(css).toContain('[role="tab"][aria-selected="true"]');
    expect(css).toContain("color: var(--ems-ui-selection-fg) !important;");
    expect(css).toContain("outline: 3px solid var(--ems-ui-focus-ring) !important;");
  });


  it("normalizes Dispatch map-style and QA/QI selected tabs to the shared selected pair", () => {
    // These two legacy components currently render the same inline blue/near-black
    // pair. The central bridge must replace it with the correct pair for each theme.
    expect(dispatchSource).toContain('mapStyle === key ? BLUE : SUNKEN');
    expect(qaSource).toContain('tab === k ? BLUE : SUNKEN');
    expect(css).toContain('[style*="background-color: rgb(78, 161, 240)"]');
    expect(css).toContain('background-color: var(--ems-ui-selection-bg) !important;');
    expect(css).toContain('border-color: var(--ems-ui-selection-border) !important;');
    expect(css).toContain('color: var(--ems-ui-selection-fg) !important;');
  });

  it("keeps Dispatch Unit Board dropdown options readable despite legacy inline black", () => {
    expect(dispatchSource).toContain('style={{ color: "#000" }}');
    expect(css).toContain('html[data-ems-theme] #root option {');
    expect(css).toContain('background-color: var(--ems-ui-surface) !important;');
    expect(css).toContain('color: var(--ems-ui-text-primary) !important;');
  });

  it("gives OPS Switch vehicle a theme-aware outline surface and readable foreground", () => {
    expect(opsSource).toContain('Switch vehicle');
    expect(opsSource).toContain('color: BLUE, border: `1px solid ${HAIRLINE}`');
    expect(css).toContain('[style*="color: var(--ems-accent"][style*="1px solid var(--ems-border"]');
    expect(css).toContain('color: var(--ems-ui-link) !important;');
    expect(css).toContain('background-color: var(--ems-ui-surface) !important;');
  });

  it("keeps the EMS-0055 compatibility bridge token-only", () => {
    const bridge = css.slice(css.indexOf("/* EMS-0055:"));
    expect(bridge).toBeTruthy();

    // Parse CSS declarations instead of searching raw source text. Legacy
    // inline-style values may appear inside attribute selectors (for example,
    // [style*="color: #06090D"]); those selector strings are not palette
    // declarations and must not trigger this contract.
    const colorProperties = /^(?:color|background|background-color|border(?:-(?:top|right|bottom|left))?(?:-color)?|outline(?:-color)?|box-shadow|text-shadow|fill|stroke|accent-color|caret-color)$/i;
    const literalColor = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?)\s*\(/i;
    const literalColorDeclarations = [];
    postcss.parse(bridge).walkDecls((declaration) => {
      if (colorProperties.test(declaration.prop) && literalColor.test(declaration.value)) {
        literalColorDeclarations.push(`${declaration.prop}: ${declaration.value}`);
      }
    });
    expect(literalColorDeclarations).toEqual([]);
  });
});
