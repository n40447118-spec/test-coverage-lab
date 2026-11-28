# Green Isn't Proof — Design

## Architecture

```
index.html
 └── <script src="src/fee.js">      pure logic, dual-env (browser + Node)
 └── <script src="src/suites.js">   pure data,  dual-env
 └── <script src="src/engine.js">   pure logic, dual-env
 └── <script src="src/ui.js">       DOM controller, browser-only

tests/fee.test.js  (Node node:test, requires fee.js, suites.js, engine.js)
```

No build step. No bundler. No package manager dependencies. Open `index.html` in any modern browser.

## Module responsibilities

### `src/fee.js`
Exports a single object `{ constants, implementations }`.

- `constants` — `{ EXPRESS_FEE: 599, FREE_SHIPPING_THRESHOLD: 5000, STANDARD_FEE: 499 }`
- `implementations` — four named functions:
  - `clean` — correct reference implementation
  - `threshold_strictly_greater` — defect 1: `>` instead of `>=`
  - `ignore_express` — defect 2: express param is ignored
  - `apply_free_shipping_before_express` — defect 3: wrong rule order

### `src/suites.js`
Exports `{ baseline, suggested, full }` where each is an array of
`{ name, subtotal, express, expected, ?cause, ?targets }` objects.

- `baseline` (2 items): narrow assertions that pass for every implementation
- `suggested` (3 items): one gap-filling assertion per seeded defect
- `full` = `baseline.concat(suggested)`

### `src/engine.js`
Exports `{ runSuite, firstFailure, centsLabel }`.

- `runSuite(implName, suite)` → `{ implName, passed, failed, results[] }`
- `results[]` items: `{ name, subtotal, express, expected, actual, ok }`
- `firstFailure(run)` → first result where `ok === false`, or `null`
- `centsLabel(v)` → `'$12.34'` string

### `src/ui.js`
State machine with four states: `initial → injected → suggested → full-run`.
Reads from the three shared modules; writes to the DOM only.

```
initial   : renders baseline results for 'clean'; all cards pending
injected  : runs baseline against all 3 defects; all cards show ghost + evidence
suggested : renders suggested checks list; unlocks run-full button
full-run  : runs full suite against all 4 impls; cards show detected/ghost + da
```

## DOM structure

```
<header>  title + subtitle
<section> status banner (role=status) + score pills
<section> control buttons (role=group)
<section> baseline results list (role=list)
<section> creature cards grid (role=list of <article>)
<section> suggested checks list (hidden until step 3)
<footer>  attribution
```

## Accessibility decisions
- `aria-live="polite"` off-screen region announces state changes to screen readers
- Native `<button>` elements — keyboard-operable without extra ARIA
- `aria-label` on each card `<article>` including current status
- Color is never the only signal (badge text + emoji confirm state)
- Skip link targets `#main`
- High-contrast palette: green/red/amber text on near-black backgrounds

## Spooky theme mapping
| Demo state | Card state | Badge | Emoji |
|-----------|-----------|-------|-------|
| Undetected defect | `state-ghost` | 👻 Undetected | 👻 🕷 🦇 |
| Detected defect | `state-detected` | 🩸 Detected | (card border turns red) |
| Clean pass | `state-clean` | ✓ Passing | green border |
| Not run | neutral | Pending | — |
