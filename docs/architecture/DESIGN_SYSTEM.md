# EMS Visual Design System

## Purpose

This is the shared visual contract for every EMS console, dialog, map overlay, report, table, form, tab and selection. A component must not create its own dark or light palette. It must consume semantic tokens so the selected theme resolves consistently across the application.

The tokens are implemented in `web/src/appearance_tokens.css`, loaded after the legacy compatibility styles from `web/src/main.jsx`. Existing `--ems-*` variables in `appearance.css` remain supported as compatibility inputs; `--ems-ui-*` is the preferred contract for all new and migrated components.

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
| Informational surface | `--ems-ui-info-bg` |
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

Status colors are semantic rather than decorative: success, danger, warning and informational states must remain distinguishable from selection and primary actions. Their exact light/dark values are inherited from the existing theme palettes in `appearance.css` and its compatibility layer; use the `--ems-ui-*` status tokens rather than copying hex values into a component.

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
7. If a legacy inline color prevents migration, add a narrowly scoped compatibility mapping to a semantic token and document the exact target. Do not add broad selectors that can silently recolor unrelated controls.
8. When introducing a new component, use shared utility classes such as `.ems-ui-surface`, `.ems-ui-surface-sunken`, `.ems-ui-primary-action`, or `.ems-ui-selected` where appropriate. Do not redefine their palette locally.

## Compatibility bridges

- Dispatch > New Call > Map's pin-picker shell still emits the legacy inline surface `#0F161F`. `appearance_tokens.css` maps only that exact surface (and its browser CSSOM `rgb(15, 22, 31)` serialization) to the standard theme panel token. This preserves the existing map tiles and route/vehicle marker colors.
- Reports date-range controls already expose `aria-pressed`. The shared selected-state rule loads after the older Light-mode compatibility stylesheet, whose broad primary-action color rule previously overrode the selected foreground. The shared state now wins and provides a readable foreground/background pair in both themes.

## Acceptance

For any visual change, check the affected workflow in both themes at phone and desktop widths. Include normal, hover, selected/pressed, disabled, keyboard-focus, error, loading and empty states where they exist. Automated contrast/source tests are regression evidence; they do not replace owner/browser acceptance.
