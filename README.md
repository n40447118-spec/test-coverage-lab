# Green Isn't Proof 👻🎃

A green test suite only proves that the assertions it contains passed. This demo shows which test gaps still let a concrete, reproducible defect slip through.

> **Kiroween Costume Contest prototype.** Not a finished submission. Ghost cards are undetected defects; exorcised cards are detected defects.

## What it shows

A toy delivery-fee function, documented as:

- Express ships for **$5.99**
- Otherwise, ship **free** at an order subtotal of at least **$50.00**
- Otherwise, charge **$4.99**

Inputs: integer cents + a boolean express flag. No payment, no customer data, no network.

### The gap

A narrow 2-assertion baseline suite passes on the clean implementation — but also on **all three deliberately broken implementations**. Green, yet wrong.

Three seeded defects slip through:

| Defect | Plain-language cause | Detecting probe |
|--------|---------------------|-----------------|
| `threshold_strictly_greater` | Uses `>` instead of `>=` — a $50.00 order is charged $4.99 | subtotal 5000, express false → expect 0, get 499 |
| `ignore_express` | Express flag ignored — express orders under $50 billed $4.99 not $5.99 | subtotal 2500, express true → expect 599, get 499 |
| `apply_free_shipping_before_express` | Free-shipping check runs before express check — $75 express order ships free | subtotal 7500, express true → expect 599, get 0 |

### The fix

**Apply suggested checks** adds one gap-filling assertion per defect. Re-run: the clean implementation stays green, and all three buggy variants now fail for the right reasons — labeled **3 of 3 seeded defects detected**.

## How to run

### 1. Open the demo

Open `index.html` in any modern browser. No server, no build step, no dependencies, no network access.

Or, if you prefer a local server:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

### 2. Run the tests

Requires Node.js ≥ 18 (for built-in `node:test`):

```bash
node --test tests/fee.test.js
```

Expected output: **14 tests, 14 pass, 0 fail.**

## 60-second demo script

| Time | Beat |
|------|------|
| 0–10s | "All tests pass. Would you ship it?" — baseline green |
| 10–28s | **Inject defects** — all three variants stay green. Reveal the $50.00 order charged despite the free-shipping policy |
| 28–45s | **Apply suggested checks** → **Run full suite** — clean baseline still green, all 3 buggy variants fail for the right reasons |
| 45–60s | Limitations + Kiro spec (`​.kiro/`) + contribution log |

## Architecture

```
index.html            single-page UI, no external assets
└── src/fee.js        delivery-fee impls: clean + 3 seeded defects
└── src/suites.js     baseline (2) + suggested (3) assertion suites
└── src/engine.js     runSuite/firstFailure/centsLabel (pure logic)
└── src/ui.js         4-state browser state machine (DOM only)
└── tests/fee.test.js node:test suite (14 assertions)
└── .kiro/            Kiro spec + steering (see below)
```

Shared logic is dual-environment (runs unchanged in browser and Node via IIFE + conditional `module.exports`).

## Accessibility

- Skip link, ARIA live-region announcements
- Native `<button>` controls — full keyboard operability
- Keyboard shortcuts: `1` inject · `2` suggest · `3` run · `r` reset
- Color never the only signal (badge text + emoji + border state)
- WCAG-AA contrast (green/red/amber on near-black)

## Kiro evidence

- `.kiro/specs/green-isnt-proof/` — requirements, design, tasks
- `.kiro/steering/project.md` — project steering constraints
- `CONTRIBUTION_LOG.md` — truthful human-vs-AI attribution

## Disclosure

This prototype was implemented with **Kiro** (AI coding agent) in a single session, from a brief drafted externally with ChatGPT. The entrant approved the project direction; there is no claim of a completed human review. See `CONTRIBUTION_LOG.md` for a full per-file attribution table.

## License

MIT (see `LICENSE`).
