/*
 * Green Isn't Proof - node:test suite.
 * Run with: node --test tests/fee.test.js
 */
'use strict';

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const fee = require('../src/fee.js');
const suites = require('../src/suites.js');
const engine = require('../src/engine.js');

/* ── Helpers ─────────────────────────────────────────────────────────────── */

function expectAllPass(suiteName, implName, suite) {
  const run = engine.runSuite(implName, suite);
  for (const r of run.results) {
    assert.strictEqual(
      r.actual,
      r.expected,
      `[${suiteName}][${implName}] "${r.name}" subtotal=${r.subtotal} express=${r.express}: expected ${r.expected}, got ${r.actual}`
    );
  }
}

function expectDetected(suiteName, implName, suite) {
  const run = engine.runSuite(implName, suite);
  assert.ok(
    run.failed > 0,
    `[${suiteName}][${implName}] expected at least one failure (defect should be detected)`
  );
}

/* ── Delivery-fee unit tests ─────────────────────────────────────────────── */

describe('deliveryFee clean implementation', () => {
  test('express always charges 599', () => {
    assert.strictEqual(fee.implementations.clean(0, true), 599);
    assert.strictEqual(fee.implementations.clean(2500, true), 599);
    assert.strictEqual(fee.implementations.clean(5000, true), 599);
    assert.strictEqual(fee.implementations.clean(7500, true), 599);
  });

  test('free shipping at exactly $50.00 (5000 cents)', () => {
    assert.strictEqual(fee.implementations.clean(5000, false), 0);
  });

  test('free shipping above threshold', () => {
    assert.strictEqual(fee.implementations.clean(7500, false), 0);
  });

  test('standard fee below threshold', () => {
    assert.strictEqual(fee.implementations.clean(2500, false), 499);
    assert.strictEqual(fee.implementations.clean(4999, false), 499);
  });
});

/* ── Baseline suite: all implementations must pass ──────────────────────── */

describe('Baseline suite (narrow assertions — must stay green for every implementation)', () => {
  const impls = Object.keys(fee.implementations);
  for (const implName of impls) {
    test(`${implName} passes all baseline assertions`, () => {
      expectAllPass('baseline', implName, suites.baseline);
    });
  }
});

/* ── Suggested suite: clean passes, defective variants must fail ─────────── */

describe('Suggested suite (gap-filling assertions)', () => {
  test('clean implementation passes all suggested assertions', () => {
    expectAllPass('suggested', 'clean', suites.suggested);
  });

  test('threshold_strictly_greater is detected by suggested suite', () => {
    expectDetected('suggested', 'threshold_strictly_greater', suites.suggested);
  });

  test('ignore_express is detected by suggested suite', () => {
    expectDetected('suggested', 'ignore_express', suites.suggested);
  });

  test('apply_free_shipping_before_express is detected by suggested suite', () => {
    expectDetected('suggested', 'apply_free_shipping_before_express', suites.suggested);
  });
});

/* ── Acceptance gates ────────────────────────────────────────────────────── */

describe('Acceptance gates (from acceptance.json)', () => {
  test('BEFORE: 0 clean failures, 0 of 3 seeded defects detected on baseline', () => {
    const cleanRun = engine.runSuite('clean', suites.baseline);
    assert.strictEqual(cleanRun.failed, 0, 'Clean should pass baseline');

    const defectiveImpls = ['threshold_strictly_greater', 'ignore_express', 'apply_free_shipping_before_express'];
    let detected = 0;
    for (const impl of defectiveImpls) {
      const run = engine.runSuite(impl, suites.baseline);
      if (run.failed > 0) detected++;
    }
    assert.strictEqual(detected, 0, 'Baseline should detect 0 of 3 seeded defects');
  });

  test('AFTER: 0 clean failures, 3 of 3 seeded defects detected on full suite', () => {
    const cleanRun = engine.runSuite('clean', suites.full);
    assert.strictEqual(cleanRun.failed, 0, 'Clean should pass full suite');

    const defectiveImpls = ['threshold_strictly_greater', 'ignore_express', 'apply_free_shipping_before_express'];
    let detected = 0;
    for (const impl of defectiveImpls) {
      const run = engine.runSuite(impl, suites.full);
      if (run.failed > 0) detected++;
    }
    assert.strictEqual(detected, 3, '3 of 3 seeded defects should be detected by full suite');
  });
});
