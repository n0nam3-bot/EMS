# EMS Visual Design System

## Purpose

This is the shared visual contract for every EMS console, dialog, map overlay, report, table, form, tab and selection. A component must not create its own dark or light palette. It must consume semantic tokens so the selected theme resolves consistently across the application.

The complete dark and light palettes are owned by `web/src/appearance_tokens.css`, loaded after `appearance.css` from `web/src/main.jsx`. The older `--ems-*` variables are compatibility aliases derived from `--ems-ui-*`; they are not a second palette or a valid API for new components. `appearance.css` contains layout and settings-dialog structure only; all of its visual colors reference canonical semantic tokens.

## Semantic tokens

Use the role, not a literal color name, in component styles.

| Role | Token |
|---|---|
| Page background | `--ems-ui-page` |
| Standard panel/card/dialog surface | `--ems-ui-surface` |
| Sunken/input surface | `--ems-ui-surface-sunken` |
| Raised surface | `--ems-ui-surface-raised` |
| Selected row surface | `--ems-ui-surface-row-selected` |
| Primary text | `--ems-ui-text-primary` |
| Secondary text | `--ems-ui-text-secondary` |
| Subtle/help text | `--ems-ui-text-subtle` |
| Disabled text | `--ems-ui-text-disabled` |
| Standard border | `--ems-ui-border` |
| Subtle border/divider | `--ems-ui-border-muted` |
| Accent | `--ems-ui-accent` |
| Text on primary action | `--ems-ui-accent-text` |
| Primary action background/text/border | `--ems-ui-action-bg`, `--ems-ui-action-fg`, `--ems-ui-action-border` |
| Success foreground/background/border | `--ems-ui-success`, `--ems-ui-success-bg`, `--ems-ui-success-border` |
| Danger foreground/background/border | `--ems-ui-danger`, `--ems-ui-danger-bg`, `--ems-ui-danger-border` |
| Warning foreground/background/border | `--ems-ui-warning`, `--ems-ui-warning-bg`, `--ems-ui-warning-border` |
| Informational foreground/background/border | `--ems-ui-info`, `--ems-ui-info-bg`, `--ems-ui-info-border` |
| Accent-soft surface | `--ems-ui-accent-soft` |
| Link foreground/hover | `--ems-ui-link`, `--ems-ui-link-hover` |
| Map legend and marker-label surfaces/text/borders | `--ems-ui-map-legend-*`, `--ems-ui-map-marker-label-*` |
| Calendar today highlight | `--ems-ui-calendar-today` |
| Native control palette | `--ems-ui-placeholder`, `--ems-ui-color-scheme` |
| Dialog scrim and elevation | `--ems-ui-scrim`, `--ems-ui-shadow` |
| Selected/pressed background/text/border | `--ems-ui-selection-bg`, `--ems-ui-selection-fg`, `--ems-ui-selection-border` |
| Hover surface | `--ems-ui-hover-bg` |
| Keyboard focus ring | `--ems-ui-focus-ring` |
| Disabled opacity | `--ems-ui-disabled-opacity` |
| New Call map picker surface/border | `--ems-ui-map-picker-surface`, `--ems-ui-map-picker-border` |

## Canonical theme palettes

| Role | Dark | Light |
|---|---|---|
| Page | `#0A0E13` | `#F3F6FA` |
| Panel | `#131A24` | `#FFFFFF` |
| Sunken/input | `#0D131B` | `#F8FAFC` |
| Raised | `#111823` | `#FFFFFF` |
| Selected row | `#17202C` | `#EFF6FF` |
| Primary text | `#E7ECF2` | `#172033` |
| Secondary text | `#A9B6C6` | `#475569` |
| Subtle text | `#8795AB` | `#64748B` |
| Border | `#232C3A` | `#CBD5E1` |
| Accent | `#4EA1F0` | `#1D4ED8` |
| Accent text | `#06090D` | `#FFFFFF` |
| Selected control fill | `#1E4770` | `#DBEAFE` |
| Selected control text | `#F8FAFC` | `#1E3A8A` |
| Selected control border | `#7DD3FC` | `#2563EB` |
| Focus ring | `#7DD3FC` | `#1D4ED8` |

Status colors are semantic rather than decorative: success, danger, warning and informational states must remain distinguishable from selection and primary actions. Their complete light/dark values are defined centrally in `appearance_tokens.css`; use the `--ems-ui-*` status tokens rather than copying hex values into a component.

## Contrast and interaction rules

- Normal text must maintain a contrast ratio of at least 4.5:1 against its surface.
- Meaningful control boundaries and focus indicators should maintain at least 3:1 contrast against adjacent surfaces.
- The light selected-state pair is dark navy text on pale blue; never white text on a pale selected fill.
- The dark selected-state pair is near-white text on deep blue.
- Focus indicators must be visible in both themes and must not rely on color changes alone.
- Disabled controls must remain distinguishable without becoming illegible; use the disabled token and the existing disabled semantics.

## Component implementation rules

1. Use `var(--ems-ui-...)` for every theme-aware surface, text, border, action, selection, feedback state and focus treatment. Do not introduce per-console hex palettes or duplicate light-mode overrides.
2. Use `--ems-ui-action-*` for primary actions. Use `--ems-ui-selection-*` for pressed buttons, selected tabs/options and active filters. A primary-action style must not force its text color onto a selected filter or tab.
3. Prefer semantic state (`aria-pressed`, `aria-selected`, `data-selected`, or `data-state="active"`) so the shared selected-state rule and assistive technology agree.
4. Use `:focus-visible` with `--ems-ui-focus-ring`. Do not remove keyboard focus to obtain a cleaner visual treatment.
5. Set `color-scheme` appropriately for native date/time/input controls. Keep disabled, error, success and warning colors distinct from selected/active state.
6. Map tiles and route/vehicle markers may retain geographic/status colors. Map panels, popups, controls and legends are application surfaces and must follow the active EMS theme.
7. The only permitted legacy exception is the central compatibility bridge in `appearance_tokens.css`; its outputs must reference semantic tokens, not duplicate literal colors. Do not add per-console palette overrides or broad rules that recolor operational map data.
8. When introducing or migrating a component, use shared utility classes such as `.ems-ui-surface`, `.ems-ui-surface-sunken`, `.ems-ui-primary-action`, `.ems-ui-control`, or `.ems-ui-selected`, or the corresponding `data-ems-surface`, `data-ems-tone` and `data-ems-variant` attributes. Do not redefine their palette locally.

## Universal palette ownership and compatibility bridge

`web/src/appearance_tokens.css` is the single source of truth for both complete palettes. It owns surface, text, border, action, status, selection, map-label/legend, calendar, focus and native-control roles. The older `--ems-*` names are assigned as compatibility aliases from `--ems-ui-*` in both theme scopes; they must never define a separate palette. EMS-0054 removes the duplicate dark/light palette declarations and hard-coded light-mode color bridge from `appearance.css`; that file now supplies layout and settings-dialog structure while consuming semantic tokens.

The token stylesheet also bridges known legacy dark inline values and common slate utility classes to semantic roles. That bridge is centralized, references tokens instead of repeating light/dark hex values, and is deliberately limited to application chrome. Map tiles, route/vehicle markers, GPS/incident overlays and other geographic or operational status encodings must retain their meaning and are not recolored as generic surfaces.

Dispatch > New Call > Map's pin-picker shell still emits the legacy inline surface `#0F161F`; `appearance_tokens.css` maps that exact surface (and its browser CSSOM `rgb(15, 22, 31)` serialization) to the standard panel token. Reports date-range controls expose `aria-pressed`; the shared selected-state rule supplies the same readable foreground/background pair as tabs and other selected controls in both themes.

Legacy aliases are a migration aid for existing components only. New and touched components should use `.ems-ui-*` utilities or the `data-ems-surface`, `data-ems-tone` and `data-ems-variant` attributes, and should not introduce literal palette values in component stylesheets.

## Acceptance

For any visual change, check the affected workflow in both themes at phone and desktop widths. Include normal, hover, selected/pressed, disabled, keyboard-focus, error, loading and empty states where they exist. Automated contrast/source tests are regression evidence; they do not replace owner/browser acceptance.


## EMS-0054 — Universal palette ownership and application primitives

EMS-0054 makes the semantic token file the actual source of truth rather than a layer that reads the previous palette. It defines the complete dark and light application palettes directly, including core surfaces, text hierarchy, borders, actions, status feedback, selection, hover, focus, native-control color scheme, map labels/legends and calendar context.

The legacy variables used by existing screens (`--ems-page`, `--ems-panel`, `--ems-text`, `--ems-accent`, status variables and related aliases) are now mapped back to the canonical `--ems-ui-*` values in both themes. This preserves existing components while preventing the legacy palette from owning separate colors. Known inline dark-palette surfaces and existing slate utility classes are bridged to semantic roles. New components should use the semantic classes or `data-ems-*` attributes described above.

Shared controls (text inputs, selects, textareas, options, checkbox/radio/range accent, tables, placeholders, disabled states, links and focus indicators) use the same semantic roles. The Settings/Appearance dialog is also token-driven. Map tile content, route colors, vehicle markers and other geographic/status encodings are deliberately not normalized as generic UI chrome.

The `universal_theme_contract.test.js` suite guards palette completeness in both themes, legacy alias direction, absence of a second palette in `appearance.css`, shared primitives, native controls, known legacy bridges, selected states and map-marker separation. The canonical system now owns the app palette and shared primitives; isolated component-specific literal colors that carry operational meaning or remain outside the known compatibility bridge require focused review and migration. Automated source checks do not replace desktop/tablet/phone browser acceptance.


## Selected controls
Settings/Appearance options using `.is-selected`, Reports range buttons using `aria-pressed`, tabs using `aria-selected`, and other selected controls share the same `--ems-ui-selection-bg`, `--ems-ui-selection-fg` and `--ems-ui-selection-border` treatment. Do not add a console-specific selected palette.


## EMS-0055 — Legacy selected controls and outline actions

EMS-0054 made `appearance_tokens.css` the canonical palette owner, but three existing controls still bypassed the universal state contract. Dispatch map-style buttons and QA/QI status tabs rendered a legacy bright-blue fill with near-black inline text and did not expose a selected-state attribute. Dispatch Unit Board status options supplied an inline black text color that overrode the normal native-option rule. OPS `Switch vehicle` used legacy accent/border variables without an explicit surface.

EMS-0055 closes those paths in the same canonical stylesheet rather than adding a second palette or per-console stylesheet:

- The known legacy blue/near-black selected-button pair is mapped to `--ems-ui-selection-bg`, `--ems-ui-selection-fg` and `--ems-ui-selection-border`, so both themes use their accessible selected pair.
- Native options enforce `--ems-ui-surface` and `--ems-ui-text-primary`, even when an old component has an inline `color` value.
- The existing legacy accent-outline action pattern receives an explicit `--ems-ui-surface`, `--ems-ui-border` and `--ems-ui-link` treatment, with shared hover tokens.
- `universal_theme_contract.test.js` reads the real Dispatch, QA/QI and OPS source and asserts those legacy patterns stay covered by the central rules.

This is a narrowly scoped compatibility fix for confirmed legacy controls, not a claim that every old inline style in every console has been migrated. All new or touched selectable components must provide ARIA/data state and semantic token classes directly. New native options must not set inline foreground/background colors. Future source migrations should remove the compatibility selectors only after the component markup itself meets this contract. Route/vehicle/map data colors remain outside the application-chrome palette.
