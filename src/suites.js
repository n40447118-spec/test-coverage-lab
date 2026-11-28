/*
 * Green Isn't Proof - test suites (pure data, no DOM, no network).
 * baseline: the two narrow assertions that remain green for every implementation.
 * suggested: one additional assertion per gap that exposes each seeded defect.
 */
(function (root) {
  'use strict';

  /* ── Baseline assertions (deliberately narrow) ─────────────────────────── */
  var baseline = [
    {
      name: 'Standard fee on small order',
      subtotal: 2500,
      express: false,
      expected: 499
    },
    {
      name: 'Free shipping on large order',
      subtotal: 7500,
      express: false,
      expected: 0
    }
  ];

  /* ── Suggested assertions (one per gap) ────────────────────────────────── */
  var suggested = [
    {
      name: 'Free shipping at exact threshold (≥ $50.00)',
      subtotal: 5000,
      express: false,
      expected: 0,
      targets: 'threshold_strictly_greater',
      cause: 'Uses ">" instead of ">=", so an order at exactly $50.00 is charged $4.99.'
    },
    {
      name: 'Express surcharge overrides free-shipping amount',
      subtotal: 2500,
      express: true,
      expected: 599,
      targets: 'ignore_express',
      cause: 'Express flag is ignored; any order below threshold gets $4.99 instead of $5.99.'
    },
    {
      name: 'Express surcharge on large-subtotal order',
      subtotal: 7500,
      express: true,
      expected: 599,
      targets: 'apply_free_shipping_before_express',
      cause: 'Free-shipping check runs before express check; a $75 express order is shipped free.'
    }
  ];

  /* Combined suite = baseline + suggested */
  var full = baseline.concat(suggested);

  var api = {
    baseline: baseline,
    suggested: suggested,
    full: full
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.GreenIsntProof = root.GreenIsntProof || {};
    root.GreenIsntProof.suites = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
