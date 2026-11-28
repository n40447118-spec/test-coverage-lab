# Green Isn't Proof / 工程找茬机
## Competition prototype brief, not an entry or a claim of Kiro usage

**Pitch:** A green test suite only proves that the assertions it contains passed. Green Isn't Proof shows which test gaps still let a concrete, reproducible defect slip through.

**Track:** Kiroween Costume Contest. Make the spooky theme useful: ghost cards are undetected defects; exorcised cards are detected defects. Keep real status labels and text alongside the theme.

**Build in Kiro:** Start a new repository. Use the brief and synthetic acceptance fixture to create a Kiro spec, then have Kiro implement the tool, the checks, and the demo UI. Keep the actual spec and steering files under `.kiro/` and keep a truthful contribution log. This prep kit was drafted with ChatGPT; it is not evidence of Kiro usage. Do not publish this as a finished submission.

## Minimum demo

1. A toy delivery-fee function is documented as: express ships for 599 cents; otherwise ship free at an order subtotal of at least 5,000 cents; otherwise charge 499 cents. The inputs are integer cents and a boolean. No payment, no customer data, no network needed.
2. A clean run passes two deliberately narrow baseline assertions. One-click **Inject defects** runs the same assertions on three deliberately wrong implementations. Every variant remains green; show the exact inputs and expected-versus-actual values that prove a defect exists.
3. **Apply suggested checks** adds one explicit assertion per gap. Run again: the clean implementation is still green and all three wrong variants now fail at least one assertion.
4. Label the result **3 of 3 seeded defects detected**, not “all bugs detected.” A variant that remains green is only a failure to detect that seeded defect. Do not accept arbitrary user code or access external systems.
5. Add a reset button and keyboard-accessible controls. Show defects uncovered, the plain-language cause, and the exact test that detected each one. Keep the demo self-contained, with no API keys, tracking, model calls at runtime, or hidden services.

## 60-second demo draft

- 0–10 s: “All tests pass. Would you ship it?”
- 10–28 s: Inject the three defects. All remain green. Reveal the order at exactly $50.00 that gets charged despite the free-shipping policy.
- 28–45 s: Apply the recommended checks; run again. Show the clean baseline still passes and the buggy variants fail for the right reasons.
- 45–60 s: Explain the limitations and show the Kiro spec and actual contribution log.

## Gates before submission

- Confirm entrant eligibility, account and actual Kiro quota. Do not purchase credits.
- Independently re-run the fixture and verify the deployed demo in a signed-out browser. No private URLs or credentials.
- Prepare public GitHub repository with applicable open-source license, README, actual `.kiro/` evidence, a working demo URL, public YouTube video under 3 minutes, and truthful English disclosure. No reuse of personal Sites or employer material.
- Official rules: https://kiroween.devpost.com/rules
