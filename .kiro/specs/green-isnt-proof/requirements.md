# Green Isn't Proof — Requirements

## Overview
Build a self-contained, dependency-free web demo (with node:test coverage) that demonstrates the principle "a green test suite is not proof of correctness." The demo runs a toy delivery-fee function with a deliberately narrow baseline test suite, then injects three seeded defects, then applies suggested gap-filling assertions, and finally re-runs to detect all three defects.

## In scope
- `src/fee.js` — clean + 3 defective implementations (pure logic, no DOM/network)
- `src/suites.js` — baseline (2 assertions) + suggested (3 assertions) suites
- `src/engine.js` — assertion runner and result reporting (expected/actual)
- `src/ui.js` — browser state machine + DOM manipulation
- `index.html` — polished, accessible, spooky-themed single page
- `tests/fee.test.js` — node:test suite, run with `node --test tests/fee.test.js`
- `.kiro/steering/` + `.kiro/specs/` — Kiro working artifacts

## Out of scope
- External network, API keys, model calls, tracking
- Payment processing or customer data
- Arbitrary user-submitted code execution
- CI/CD pipelines, deployment infrastructure
- External CSS/JS/fonts

## Functional requirements

### FR-1: Baseline (green) run
- The clean implementation passes both baseline assertions.
- Status shows: "All tests pass. Would you ship it?"

### FR-2: Inject defects
- One click runs the same baseline assertions against all three defective implementations.
- Every variant remains green under the baseline suite.
- Each variant's card shows: inputs, expected value, actual (buggy) value, and a plain-language cause of the defect.
- Status shows: "0 of 3 seeded defects detected."

### FR-3: Apply suggested checks
- One click adds one explicit assertion per gap (3 total).
- The suggested assertions are listed with their rationale.

### FR-4: Full-suite run
- The clean implementation is still green on the full (5-assertion) suite.
- All three defective variants fail at least one assertion.
- Each card updates to show which assertion detected the defect, with expected-vs-actual.
- Status shows: "3 of 3 seeded defects detected."

### FR-5: Reset
- A reset button restores the demo to its initial state.
- Keyboard shortcuts: `1` inject, `2` suggest, `3` run, `r` reset.

### FR-6: Accessibility
- Skip link, ARIA live region for status changes, aria-labels on controls and cards.
- Full keyboard operability (buttons are native `<button>` elements).
- Color contrast meets WCAG AA (green/red/amber text on dark background).

### FR-7: Spooky theme
- Ghost cards (👻) for undetected defects; exorcised cards (🩸 Detected) for detected defects.
- Real status labels and text retained alongside the theme.

### FR-8: No external dependencies
- All CSS is inline in `index.html` (single-file styles block).
- All JS is local to the repo.
- No CDN, no external font, no network requests of any kind.

## Acceptance criteria (from acceptance.json)
- **Before**: `clean_failures = 0`, `seeded_defects_detected = 0`, `seeded_defects_total = 3`
- **After**: `clean_failures = 0`, `seeded_defects_detected = 3`, `seeded_defects_total = 3`
