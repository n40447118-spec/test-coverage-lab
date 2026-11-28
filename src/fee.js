/*
 * Green Isn't Proof - delivery fee implementations (pure logic, no DOM, no network).
 * Shared between node:test (module.exports) and the browser UI (window.GreenIsntProof).
 */
(function (root) {
  'use strict';

  var EXPRESS_FEE = 599;
  var FREE_SHIPPING_THRESHOLD = 5000;
  var STANDARD_FEE = 499;

  /**
   * Documented behavior:
   *   express ships for 599 cents;
   *   otherwise ship free at an order subtotal of at least 5,000 cents;
   *   otherwise charge 499 cents.
   * Inputs: integer cents (subtotal), boolean (express).
   */
  function deliveryFeeClean(subtotal, express) {
    if (express) return EXPRESS_FEE;
    if (subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
    return STANDARD_FEE;
  }

  /* Seeded defect 1: threshold is strictly-greater instead of at-least. */
  function deliveryFeeThresholdStrictlyGreater(subtotal, express) {
    if (express) return EXPRESS_FEE;
    if (subtotal > FREE_SHIPPING_THRESHOLD) return 0;
    return STANDARD_FEE;
  }

  /* Seeded defect 2: express flag is ignored entirely. */
  function deliveryFeeIgnoreExpress(subtotal, express) {
    void express;
    if (subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
    return STANDARD_FEE;
  }

  /* Seeded defect 3: free-shipping rule is applied before the express rule. */
  function deliveryFeeFreeShippingBeforeExpress(subtotal, express) {
    if (subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
    if (express) return EXPRESS_FEE;
    return STANDARD_FEE;
  }

  var api = {
    constants: {
      EXPRESS_FEE: EXPRESS_FEE,
      FREE_SHIPPING_THRESHOLD: FREE_SHIPPING_THRESHOLD,
      STANDARD_FEE: STANDARD_FEE
    },
    implementations: {
      clean: deliveryFeeClean,
      threshold_strictly_greater: deliveryFeeThresholdStrictlyGreater,
      ignore_express: deliveryFeeIgnoreExpress,
      apply_free_shipping_before_express: deliveryFeeFreeShippingBeforeExpress
    }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.GreenIsntProof = root.GreenIsntProof || {};
    root.GreenIsntProof.fee = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
