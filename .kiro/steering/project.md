---
inclusion: always
---

# Green Isn't Proof — Steering

## Project purpose
Self-contained browser demo (+ node:test suite) showing that a green test suite is not proof of correctness: three seeded defects in a delivery-fee function slip past a narrow baseline suite, then get caught once gap-filling assertions are added.

## Stack constraints
- **No external dependencies** at build or runtime. Everything is plain HTML/CSS/JS and Node built-ins.
- **No network calls at runtime**: no APIs, no CDN links, no fonts from external servers.
- **No model calls**: the demo logic is entirely deterministic rule-based code.
- Shared logic lives in `src/fee.js`, `src/suites.js`, `src/engine.js` (dual-environment: works in browser with `window.GreenIsntProof` namespace and in Node with `module.exports`).
- UI controller is `src/ui.js` (browser only; depends on the three files above).
- Tests are `tests/fee.test.js` (Node `node:test`, no test framework installation needed).

## Delivery-fee function spec
```
deliveryFee(subtotal: integer_cents, express: boolean): integer_cents
  if express  → 599
  else if subtotal >= 5000  → 0
  else  → 499
```

## Seeded defects (from acceptance.json)
| ID | Description | Detecting probe |
|----|-------------|-----------------|
| `threshold_strictly_greater` | `>` instead of `>=` | subtotal=5000 express=false → 0 |
| `ignore_express` | express flag ignored | subtotal=2500 express=true → 599 |
| `apply_free_shipping_before_express` | wrong rule order | subtotal=7500 express=true → 599 |

## Acceptance gates
- BEFORE: clean 0 failures, 0 of 3 defects detected (baseline suite)
- AFTER:  clean 0 failures, 3 of 3 defects detected (full suite)

## Code style
- ES5-compatible syntax inside the IIFE wrappers (for maximum browser compatibility).
- Accessibility: skip link, aria-live region, aria-label on interactive elements, keyboard shortcuts.
- Spooky Kiroween theme: ghost cards = undetected, 🩸 exorcised = detected.
