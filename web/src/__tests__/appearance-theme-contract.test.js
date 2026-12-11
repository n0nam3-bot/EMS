import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import postcss from "postcss";

const readSource = (relativePath) =>
  readFileSync(new URL(relativePath, import.meta.url), "utf8");

const mainSource = readSource("../main.jsx");
const appearanceSource = readSource("../appearance.css");
const lightFixesSource = readSource("../appearance_light_fixes.css");
const appearanceCss = postcss.parse(appearanceSource, { from: "appearance.css" });
const lightFixesCss = postcss.parse(lightFixesSource, { from: "appearance_light_fixes.css" });

function hasDeclaration(root, selectorFragment, property, expectedValue) {
  let found = false;
  root.walkRules((rule) => {
    if (!rule.selector.includes(selectorFragment)) return;
    rule.walkDecls(property, (declaration) => {
      if (declaration.value.toLowerCase() === expectedValue.toLowerCase()) found = true;
    });
  });
  return found;
}

function readVariable(root, selectorFragment, variableName) {
  let value;
  root.walkRules((rule) => {
    if (value || !rule.selector.includes(selectorFragment)) return;
    rule.walkDecls(variableName, (declaration) => {
      if (!value) value = declaration.value;
    });
  });
  return value;
}

function relativeLuminance(hexColor) {
  const hex = hexColor.replace("#", "");
  if (!/^[0-9a-f]{6}$/i.test(hex)) throw new Error(`Expected a six-digit hex color, received ${hexColor}`);
  const channels = [0, 2, 4].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255);
  const linear = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(foreground, background) {
  const first = relativeLuminance(foreground);
  const second = relativeLuminance(background);
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return (lighter + 0.05) / (darker + 0.05);
}

const lightThemeSelector = 'html[data-ems-theme="light"]';
const lightRootSelector = `${lightThemeSelector} #root`;

describe("R17 Light/Dark appearance source contract", () => {
  it("loads the supplemental light fixes after the base appearance stylesheet", () => {
    const imports = [
      'import "./index.css";',
      'import "./appearance.css";',
      'import "./appearance_light_fixes.css";',
    ].map((statement) => mainSource.indexOf(statement));

    expect(imports.every((position) => position >= 0)).toBe(true);
    expect(imports[0]).toBeLessThan(imports[1]);
    expect(imports[1]).toBeLessThan(imports[2]);
  });

  it("keeps explicit Dark and Light semantic palettes and native color-scheme hints", () => {
    expect(hasDeclaration(appearanceCss, 'html[data-ems-theme="dark"]', "--ems-page", "#0A0E13")).toBe(true);
    expect(hasDeclaration(appearanceCss, 'html[data-ems-theme="dark"]', "color-scheme", "dark")).toBe(true);
    expect(hasDeclaration(appearanceCss, 'html[data-ems-theme="light"]', "--ems-page", "#F3F6FA")).toBe(true);
    expect(hasDeclaration(appearanceCss, 'html[data-ems-theme="light"]', "--ems-text", "#172033")).toBe(true);
    expect(hasDeclaration(appearanceCss, 'html[data-ems-theme="light"]', "color-scheme", "light")).toBe(true);
    expect(hasDeclaration(lightFixesCss, lightRootSelector, "--ems-light-surface", "#FFFFFF")).toBe(true);
  });

  it("maps legacy dark inline Team and OPS surfaces onto readable Light surfaces", () => {
    const mappings = [
      ['[style*="background-color: #111823"]', "var(--ems-light-surface)"],
      ['[style*="background-color: rgb(17, 24, 35)"]', "var(--ems-light-surface)"],
      ['[style*="background-color: #131A24"]', "var(--ems-light-surface)"],
      ['[style*="background-color: rgb(19, 26, 36)"]', "var(--ems-light-surface)"],
      ['[style*="background-color: #0A0E13"]', "var(--ems-light-bg)"],
      ['[style*="background-color: #0D131B"]', "var(--ems-light-surface-muted)"],
      ['[style*="background-color: #17202C"]', "var(--ems-light-surface-hover)"],
    ];

    for (const [selector, surface] of mappings) {
      expect(
        hasDeclaration(lightFixesCss, selector, "background-color", surface),
        `Missing Light-mode override for ${selector}`,
      ).toBe(true);
    }
    expect(hasDeclaration(lightFixesCss, '[style*="color: #E7ECF2"]', "color", "var(--ems-light-text)")).toBe(true);
    expect(hasDeclaration(lightFixesCss, '[style*="color: #A9B6C6"]', "color", "var(--ems-light-muted)")).toBe(true);
    expect(hasDeclaration(lightFixesCss, '[style*="border: 1px solid #232C3A"]', "border-color", "var(--ems-light-border)")).toBe(true);
  });

  it("keeps form fields, native dates/times, options and selected states legible", () => {
    expect(hasDeclaration(lightFixesCss, 'input:not([type="checkbox"])', "background-color", "#FFFFFF")).toBe(true);
    expect(hasDeclaration(lightFixesCss, 'input:not([type="checkbox"])', "color", "var(--ems-light-text)")).toBe(true);
    expect(hasDeclaration(lightFixesCss, 'input[type="datetime-local"]', "color-scheme", "light")).toBe(true);
    expect(hasDeclaration(lightFixesCss, "option:checked", "background", "#DBEAFE")).toBe(true);
    expect(hasDeclaration(lightFixesCss, "option:checked", "color", "#1D4ED8")).toBe(true);
    expect(hasDeclaration(lightFixesCss, "button:focus-visible", "outline", "3px solid #2563EB")).toBe(true);
    expect(hasDeclaration(lightFixesCss, '[aria-selected="true"]', "background-color", "#DBEAFE")).toBe(true);
    expect(hasDeclaration(lightFixesCss, ".is-selected", "color", "#1E3A8A")).toBe(true);
  });

  it("styles Leaflet controls and the EMS map legend for Light mode without changing map tiles", () => {
    expect(hasDeclaration(lightFixesCss, ".leaflet-control", "background-color", "rgba(255, 255, 255, 0.97)")).toBe(true);
    expect(hasDeclaration(lightFixesCss, ".leaflet-control", "color", "#172033")).toBe(true);
    expect(hasDeclaration(lightFixesCss, ".ems-map-legend-panel", "background", "#FFFFFF")).toBe(true);
    expect(hasDeclaration(lightFixesCss, ".ems-map-legend-panel", "color", "#172033")).toBe(true);
    expect(hasDeclaration(lightFixesCss, ".ems-map-legend-toggle", "border", "1px solid #94A3B8")).toBe(true);
    expect(hasDeclaration(appearanceCss, 'html[data-ems-theme="light"]', "--ems-map-legend-bg", "rgba(255, 255, 255, 0.98)")).toBe(true);
    expect(hasDeclaration(appearanceCss, 'html[data-ems-theme="light"]', "--ems-map-legend-text", "#172033")).toBe(true);
  });

  it("keeps Schedule date/time controls touch-sized, readable and visibly focused", () => {
    expect(hasDeclaration(lightFixesCss, ".ems-schedule-date-time", "min-height", "48px")).toBe(true);
    expect(hasDeclaration(lightFixesCss, ".ems-schedule-date-time", "background", "#FFFFFF")).toBe(true);
    expect(hasDeclaration(lightFixesCss, ".ems-schedule-date-time", "color", "#172033")).toBe(true);
    expect(hasDeclaration(lightFixesCss, ".ems-schedule-date-time", "font-size", "16px")).toBe(true);
    expect(hasDeclaration(lightFixesCss, ".ems-schedule-date-time:focus-visible", "outline", "3px solid rgba(37, 99, 235, 0.28)")).toBe(true);
  });

  it("keeps the settings dialog and selected appearance option readable on phone widths", () => {
    expect(hasDeclaration(appearanceCss, 'body[data-ems-theme="light"] .ems-settings-dialog', "background", "#FFFFFF")).toBe(true);
    expect(hasDeclaration(appearanceCss, 'body[data-ems-theme="light"] .ems-settings-dialog', "color", "#172033")).toBe(true);
    expect(hasDeclaration(appearanceCss, 'body[data-ems-theme="light"] .ems-appearance-option.is-selected', "background", "#EFF6FF")).toBe(true);

    let mobileOptionsRuleFound = false;
    appearanceCss.walkAtRules("media", (atRule) => {
      if (!atRule.params.includes("520px")) return;
      atRule.walkRules((rule) => {
        if (!rule.selector.includes(".ems-appearance-options")) return;
        rule.walkDecls("grid-template-columns", (declaration) => {
          if (declaration.value === "1fr") mobileOptionsRuleFound = true;
        });
      });
    });
    expect(mobileOptionsRuleFound).toBe(true);
  });

  it("keeps the documented Light semantic text and status pairs at WCAG AA normal-text contrast", () => {
    const pairs = [
      [readVariable(lightFixesCss, lightRootSelector, "--ems-text"), readVariable(lightFixesCss, lightRootSelector, "--ems-light-surface")],
      [readVariable(lightFixesCss, lightRootSelector, "--ems-subtle"), readVariable(lightFixesCss, lightRootSelector, "--ems-light-surface")],
      [readVariable(lightFixesCss, lightRootSelector, "--ems-muted"), readVariable(lightFixesCss, lightRootSelector, "--ems-light-surface")],
      [readVariable(lightFixesCss, lightRootSelector, "--ems-success"), readVariable(lightFixesCss, lightRootSelector, "--ems-success-bg")],
      [readVariable(lightFixesCss, lightRootSelector, "--ems-danger"), readVariable(lightFixesCss, lightRootSelector, "--ems-danger-bg")],
      [readVariable(lightFixesCss, lightRootSelector, "--ems-warning"), readVariable(appearanceCss, 'html[data-ems-theme="light"]', "--ems-warning-soft")],
      [readVariable(lightFixesCss, lightRootSelector, "--ems-accent"), readVariable(lightFixesCss, lightRootSelector, "--ems-accent-soft")],
      ["#1E3A8A", "#DBEAFE"],
    ];

    for (const [foreground, background] of pairs) {
      expect(foreground, "Light foreground token is defined").toBeTruthy();
      expect(background, "Light surface token is defined").toBeTruthy();
      expect(contrastRatio(foreground, background), `${foreground} on ${background}`).toBeGreaterThanOrEqual(4.5);
    }
  });
});
