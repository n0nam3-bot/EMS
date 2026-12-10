# Dispatch reliability status layout correction (EMS-0036)

## Finding

`web/src/DispatchReliability.jsx` previously rendered the freshness indicator with `position: fixed`, a high `z-index`, and bottom/right viewport offsets. Because `main.jsx` mounts this component globally and it activates on the `#/dispatch` route, the indicator floated over the dispatch workspace, including the unit board.

## Change

The indicator now uses a React portal into the existing Dispatch console header controls group selected by `.dispatch-root > div:nth-of-type(1) > div:nth-of-type(2)`. The group already uses flex wrapping, so the compact status occupies normal layout space and wraps with the clock, counts, connection badge and demo controls. It is no longer fixed to the viewport and cannot cover the unit board as an overlay.

The indicator retains live, syncing, stale and connection-error states, last-sync detail, and pending-action count. A fresh pair of reads with one or more pending writes is labeled `Live data syncing`; once pending writes settle, it returns to `Dispatch data live` unless stale/read-error state takes precedence. It appears only while the Dispatch route is active. A `MutationObserver` handles delayed console mounting and header replacement; it is disconnected when Dispatch becomes inactive or the component unmounts. React recreates portal children when the target container changes, so remount coverage queries the current status node after the target changes rather than asserting identity of the original DOM node.

## Regression coverage

`web/src/__tests__/dispatch-reliability-layout.test.jsx` covers:

1. Placement inside header controls and absence of fixed positioning.
2. Dispatch console mounting after the global shell/component.
3. Reattachment after the header controls node is replaced, asserting the current portal node in the replacement container.
4. Removal after route navigation away from Dispatch.

The existing reliability state calculations and fetch instrumentation are unchanged. No backend, database, permission, report-engine, deployment-workflow or NextReport production dependency changes are included.

## Acceptance still required

Hosted web tests and production build must pass. After publication, visually verify desktop and phone layouts in both themes, including long timestamps, connection-error wrapping and the unit board's clear visibility. Automated DOM tests cannot establish final visual quality on physical devices.


## Candidate preflight correction

The previous EMS-0036 candidate passed 127/128 web tests. The sole failure was in the layout test fixture: `makeSnapshot()` sets `pendingActions: 2`, so the expected state is `Live data syncing`, not `Dispatch data live`. The component correctly showed syncing and `Saving 2…`. The layout assertion now checks the syncing state while retaining its placement, sync-time and pending-count assertions. A distinct test sets `pendingActions = 0` and asserts `Dispatch data live`, proving the transition after writes settle. The component behavior was not changed to satisfy a contradictory test expectation. The full hosted backend/PostGIS suite, web suite and production build still must pass before publication.
