# Green Isn't Proof — Implementation Tasks

## Status legend
- ✅ Done
- 🔲 Not started

---

## Task 1 — Core fee logic  ✅
**File:** `src/fee.js`

- [x] Implement `deliveryFeeClean(subtotal, express)` matching the spec
- [x] Implement `deliveryFeeThresholdStrictlyGreater` (defect 1)
- [x] Implement `deliveryFeeIgnoreExpress` (defect 2)
- [x] Implement `deliveryFeeFreeShippingBeforeExpress` (defect 3)
- [x] Export as dual-env IIFE (`module.exports` / `window.GreenIsntProof.fee`)

**Acceptance:** All four functions return integer cents. Clean matches the spec for all boundary values.

---

## Task 2 — Test suites data  ✅
**File:** `src/suites.js`

- [x] Define `baseline` array (2 assertions from `acceptance.json`)
- [x] Define `suggested` array (3 gap-filling assertions, one per defect)
- [x] Export `{ baseline, suggested, full }` as dual-env IIFE

**Acceptance:** `baseline[0]` = `{subtotal:2500, express:false, expected:499}`, `baseline[1]` = `{subtotal:7500, express:false, expected:0}`. Each `suggested` item has a `cause` and `targets` field.

---

## Task 3 — Test engine  ✅
**File:** `src/engine.js`

- [x] `runSuite(implName, suite)` iterates suite, calls `fee.implementations[implName]`, collects `{expected, actual, ok}` per case
- [x] `firstFailure(run)` returns first non-ok result
- [x] `centsLabel(v)` formats integer cents as `$XX.XX`
- [x] Dual-env export

**Acceptance:** `runSuite('clean', baseline)` → `{failed:0}`. `runSuite('threshold_strictly_greater', baseline)` → `{failed:0}`. `runSuite('threshold_strictly_greater', full)` → `{failed:1}`.

---

## Task 4 — node:test suite  ✅
**File:** `tests/fee.test.js`

- [x] Unit tests for `clean` implementation at all boundary values
- [x] Parametric baseline test: all 4 impls pass baseline suite
- [x] Parametric suggested test: clean passes; each defective variant fails
- [x] Acceptance gate BEFORE: 0 clean failures, 0 of 3 detected on baseline
- [x] Acceptance gate AFTER: 0 clean failures, 3 of 3 detected on full suite

**Run:** `node --test tests/fee.test.js`
**Acceptance:** 14/14 pass, 0 failures.

---

## Task 5 — UI state machine  ✅
**File:** `src/ui.js`

- [x] `doInitial()` — render baseline results for clean, all cards pending
- [x] `doInject()` — show ghost cards with expected/actual evidence
- [x] `doSuggest()` — render suggested checks, unlock run-full button
- [x] `doRunFull()` — run full suite, update cards to detected/ghost, update scores
- [x] Button enable/disable per state
- [x] ARIA live region announcements
- [x] Keyboard shortcuts: `1` inject, `2` suggest, `3` run, `r` reset

---

## Task 6 — HTML shell + CSS  ✅
**File:** `index.html`

- [x] No external resources (no CDN, no web fonts, no external images)
- [x] Skip link to `#main`
- [x] Status banner, score pills, control row
- [x] Baseline results section
- [x] Creature cards grid section
- [x] Suggested checks section (hidden until step 3)
- [x] CSS-only floating particle animation
- [x] Responsive layout (mobile: stacked cards + stacked buttons)
- [x] WCAG AA colour contrast

---

## Task 7 — Kiro artifacts  ✅
**Files:** `.kiro/steering/project.md`, `.kiro/specs/green-isnt-proof/{requirements,design,tasks}.md`, `CONTRIBUTION_LOG.md`

- [x] Steering file with stack constraints, spec, defect table, acceptance gates
- [x] Requirements doc (FR-1 through FR-8 + acceptance criteria)
- [x] Design doc (architecture, module responsibilities, DOM structure, a11y decisions)
- [x] Tasks doc (this file)
- [x] Contribution log (truthful human-vs-AI attribution)

---

## Task 8 — README  ✅
**File:** `README.md`

- [x] Project description and pitch
- [x] 60-second demo script
- [x] How to run (`node --test`, open HTML)
- [x] Architecture overview
- [x] Truthful Kiro/AI contribution disclosure
