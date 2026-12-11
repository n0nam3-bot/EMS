import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import postcss from "postcss";

const readSource = (relativePath) => readFileSync(new URL(relativePath, import.meta.url), "utf8");
const mainSource = readSource("../main.jsx");
const legendSource = readSource("../map_legend_theme_fix.css");
const legendCss = postcss.parse(legendSource, { from: "map_legend_theme_fix.css" });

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

describe("EMS map-key theme surfaces", () => {
  it("loads the dedicated map-key overrides after both existing appearance stylesheets", () => {
    const base = mainSource.indexOf('import "./appearance.css";');
    const lightFixes = mainSource.indexOf('import "./appearance_light_fixes.css";');
    const mapKeyFixes = mainSource.indexOf('import "./map_legend_theme_fix.css";');
    expect(base).toBeGreaterThanOrEqual(0);
    expect(lightFixes).toBeGreaterThan(base);
    expect(mapKeyFixes).toBeGreaterThan(lightFixes);
  });

  it("uses a translucent charcoal card in website Dark mode", () => {
    expect(hasDeclaration(legendCss, 'html[data-ems-theme="dark"] #root', "--ems-map-legend-bg", "rgba(10, 14, 19, 0.88)")).toBe(true);
    expect(hasDeclaration(legendCss, 'html[data-ems-theme="dark"] #root', "--ems-map-legend-text", "#E7ECF2")).toBe(true);
    expect(hasDeclaration(legendCss, 'html[data-ems-theme="dark"] #root .ems-map-legend-panel', "background", "var(--ems-map-legend-bg)")).toBe(true);
    expect(hasDeclaration(legendCss, 'html[data-ems-theme="dark"] #root .ems-map-legend-panel', "color", "var(--ems-map-legend-text)")).toBe(true);
  });

  it("uses a slightly translucent white card in website Light mode", () => {
    expect(hasDeclaration(legendCss, 'html[data-ems-theme="light"] #root', "--ems-map-legend-bg", "rgba(255, 255, 255, 0.92)")).toBe(true);
    expect(hasDeclaration(legendCss, 'html[data-ems-theme="light"] #root', "--ems-map-legend-text", "#172033")).toBe(true);
    expect(hasDeclaration(legendCss, 'html[data-ems-theme="light"] #root .ems-map-legend-panel', "background", "var(--ems-map-legend-bg)")).toBe(true);
    expect(hasDeclaration(legendCss, 'html[data-ems-theme="light"] #root .ems-map-legend-panel', "color", "var(--ems-map-legend-text)")).toBe(true);
  });

  it("styles only the visible EMS panel and collapsed toggle in both themes", () => {
    for (const theme of ["dark", "light"]) {
      const prefix = `html[data-ems-theme="${theme}"] #root`;
      for (const selector of [".ems-map-legend-panel", ".ems-map-legend-toggle"]) {
        expect(legendSource).toContain(`${prefix} ${selector}`);
      }
    }
    // The .ems-map-legend wrapper contains the panel. Styling both would stack
    // translucent backgrounds and make the card look almost opaque.
    // Assert against active selectors, not comments in the stylesheet source.
    const activeSelectors = [];
    legendCss.walkRules((rule) => activeSelectors.push(rule.selector));
    for (const forbidden of [
      '[class*="map-legend"]',
      '[class*="mapLegend"]',
      '[class*="MapLegend"]',
      '[aria-label*="map legend" i]',
    ]) {
      expect(activeSelectors.some((selector) => selector.includes(forbidden))).toBe(false);
    }
  });

  it("adds a restrained glass effect and explicit readable borders", () => {
    expect(hasDeclaration(legendCss, '.ems-map-legend-panel', "backdrop-filter", "blur(8px)")).toBe(true);
    expect(hasDeclaration(legendCss, '.ems-map-legend-panel', "-webkit-backdrop-filter", "blur(8px)")).toBe(true);
    expect(hasDeclaration(legendCss, '.ems-map-legend-panel', "border", "1px solid var(--ems-map-legend-border)")).toBe(true);
  });

  it("uses one shared compact responsive width in both website themes and map styles", () => {
    const wrapperRule = legendCss.nodes.find((node) => node.type === "rule" && node.selector.trim() === "#root .ems-map-legend");
    const panelRule = legendCss.nodes.find((node) => node.type === "rule" && node.selector.trim() === "#root .ems-map-legend-panel");
    expect(wrapperRule).toBeDefined();
    expect(panelRule).toBeDefined();
    expect(hasDeclaration(legendCss, "#root .ems-map-legend", "width", "min(276px, calc(100% - 16px))")).toBe(true);
    expect(hasDeclaration(legendCss, "#root .ems-map-legend-panel", "width", "100%")).toBe(true);
    expect(hasDeclaration(legendCss, "#root .ems-map-legend-panel", "max-width", "100%")).toBe(true);
    expect(hasDeclaration(legendCss, "#root .ems-map-legend-panel", "box-sizing", "border-box")).toBe(true);
  });

  it("keeps marker swatches fixed while allowing only their description text to flex", () => {
    const markerSelector = ".ems-map-legend-panel .flex.items-center.gap-2 > span:first-child";
    const labelSelector = ".ems-map-legend-panel .flex.items-center.gap-2 > span:last-child";
    expect(hasDeclaration(legendCss, markerSelector, "flex", "0 0 auto")).toBe(true);
    expect(hasDeclaration(legendCss, labelSelector, "min-width", "0")).toBe(true);
    expect(hasDeclaration(legendCss, labelSelector, "flex", "1 1 auto")).toBe(true);
    const broadSpanRule = legendCss.nodes.find((node) =>
      node.type === "rule" && node.selector.trim() === "#root .ems-map-legend-panel .flex.items-center.gap-2 > span"
    );
    expect(broadSpanRule).toBeUndefined();
  });

  it("keeps the fixed-width wrapper transparent when the key is collapsed", () => {
    for (const theme of ["light", "dark"]) {
      const wrapperSelector = `html[data-ems-theme="${theme}"] #root .ems-map-legend`;
      expect(hasDeclaration(legendCss, wrapperSelector, "background", "transparent")).toBe(true);
      expect(hasDeclaration(legendCss, wrapperSelector, "background-color", "transparent")).toBe(true);
      expect(hasDeclaration(legendCss, wrapperSelector, "border", "0")).toBe(true);
      expect(hasDeclaration(legendCss, wrapperSelector, "box-shadow", "none")).toBe(true);
    }
  });

});
