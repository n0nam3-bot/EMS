# R17 — Light/Dark Appearance Acceptance

**Status:** Automated source-contract coverage is added in EMS-0039. Real browser/device visual acceptance remains **OPEN** until an owner records the observations below.

## Scope

Verify the existing appearance system across the Team, OPS, Schedule and Dispatch/map surfaces. Use invented/demo records only. Do not enter real patient, employee or agency data during testing.

The contract test at `web/src/__tests__/appearance-theme-contract.test.js` checks CSS source structure and selected contrast pairs. It does **not** compute browser styles, render screenshots, emulate every console, certify keyboard interaction in the live page, or control native date/time picker popovers supplied by the browser/operating system.

## Test environments

Run the same checks in both themes at these viewport sizes:

- **Desktop:** approximately 1280 × 800 CSS pixels.
- **Phone:** approximately 390 × 844 CSS pixels, using the actual mobile browser rather than only a desktop responsive emulator when practical.

Record browser name/version, operating system, viewport and test date with the observations. Test Light first, then Dark. Refresh and navigate between consoles after changing the theme to verify the saved preference remains applied in that same user/browser context. The current implementation stores a user-keyed browser preference; do not interpret this as cross-device synchronization.

## Light-mode acceptance

1. **Appearance settings:** Open Settings, choose Light and confirm the dialog, header launcher, selected appearance card, labels and helper text remain readable. The modal must fit the phone viewport and scroll without clipping its controls.
2. **Team:** Review Users, Units, Vehicles and Places. Expand a Field Personnel record and inspect assigned unit, current seat role, vehicle and driving-eligibility control. Confirm text, cards, borders, disabled controls and selected rows remain distinguishable. Assignment details remain read-only and OPS-managed; do not change the business workflow while testing theme styling.
3. **OPS:** Review the unit roster, selected unit, crew assignment surface, status indicators and any open details/dialogs. Confirm former dark inline surfaces do not remain near-black with dark text.
4. **Schedule:** Open shift/date controls. Confirm date, time, dropdown options, selected values, focus ring and disabled values are readable and usable. Check the full field width and touch target on phone; no horizontal overflow is acceptable.
5. **Dispatch and map:** Inspect the map key/legend, show/hide control, Leaflet zoom/layers controls, popups and tooltips. Legend text and controls must be readable without recoloring route lines or vehicle marker/status semantics.
6. **Shared controls:** Exercise text inputs, selects and their option list, checkboxes, radio buttons, buttons, selected tabs/choices, hover/focus and disabled states. Check keyboard focus on desktop and touch interaction on phone.
7. **Layout:** Check dialogs, expanded panels and tables at both widths. No clipped labels, hidden action buttons, unreadable status chips or unintended page-level horizontal scrolling.

## Dark-mode acceptance

Repeat all seven areas in Dark mode. Confirm the established dark palette remains intentional and readable, and that Light-only overrides do not leak into the Dark theme.

## Native date/time picker note

The field itself, text, indicator and `color-scheme` hint are covered by the CSS contract. The calendar/time popover is partly browser/OS-owned and can render differently between desktop Chromium, Safari/iOS and Android browsers. Open the actual picker on each available target device and record its appearance separately; a passing stylesheet test does not close this item.

## Evidence record

For each environment/theme, record **Pass**, **Fail** or **Not tested** for Team, OPS, Schedule, map/legend, shared controls, settings dialog and date/time picker. For every failure, capture a screenshot with invented/demo data and note the console, element, viewport and reproduction steps. Do not mark an item Pass based only on the source-contract test.

**Release gate:** R17 visual acceptance stays open until desktop and phone observations exist for both Light and Dark themes and all failures have a scoped fix and retest. The separate R18 Team personnel phone review also remains open until observed.
