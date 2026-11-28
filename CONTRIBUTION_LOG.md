# Contribution Log

Truthful record of human vs. AI contributions to this project.

---

## Brief & acceptance fixture
- **Source:** `BRIEF.md` and `acceptance.json` were drafted externally (stated in the brief: "This prep kit was drafted with ChatGPT").
- **Role in this repo:** Read-only inputs; not modified.

---

## Kiro (this session)

All implementation work below was produced by Kiro (the AI coding agent) during a single agentic session:

| Artifact | What Kiro did |
|----------|---------------|
| `src/fee.js` | Authored clean delivery-fee implementation and all three seeded defects as a dual-environment IIFE module. |
| `src/suites.js` | Authored baseline (2) and suggested (3) assertion suites, with cause and targets metadata, as a dual-environment IIFE module. |
| `src/engine.js` | Authored `runSuite`, `firstFailure`, `centsLabel` as a dual-environment IIFE module. |
| `src/ui.js` | Authored four-state machine, all DOM rendering helpers, card build/update logic, ARIA live-region announcements, keyboard shortcuts. |
| `index.html` | Authored full single-page UI: CSS design tokens, layout, spooky theme, skip link, status banner, score pills, controls, creature cards grid, suggested section, footer. |
| `tests/fee.test.js` | Authored 14 node:test assertions covering unit tests, baseline parametric tests, suggested detection tests, and both acceptance gates. |
| `package.json` | Created with `node --test` script, no external dependencies. |
| `.kiro/steering/project.md` | Authored steering document with stack constraints, spec, defect table, acceptance gates, and code-style rules. |
| `.kiro/specs/green-isnt-proof/requirements.md` | Authored FR-1 through FR-8 and acceptance criteria. |
| `.kiro/specs/green-isnt-proof/design.md` | Authored architecture diagram, module responsibilities, DOM structure, accessibility decisions, and spooky-theme mapping. |
| `.kiro/specs/green-isnt-proof/tasks.md` | Authored task breakdown with per-task acceptance criteria and status tracking. |
| `CONTRIBUTION_LOG.md` | Authored this file. |
| `README.md` | Authored full README with pitch, demo script, instructions, architecture, and disclosure. |

---

## Entrant and ChatGPT assistance
- The entrant approved the project direction and verified the registration details. No claim of entrant-authored implementation or completed entrant review.
- ChatGPT drafted the brief and fixture, prompted Kiro, and independently ran the tests and browser click-through. It also removed a placeholder GitHub link and corrected this disclosure.
- The substantive implementation was produced by Kiro CLI. No code or data from a private project or workplace was used.

---

## Note on submission eligibility
This log is provided for transparency. Per the brief, the submitter must independently verify eligibility, re-run the fixture, and confirm demo behavior before any competition submission.
