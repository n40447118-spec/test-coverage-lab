/*
 * Green Isn't Proof - test engine (pure logic, no DOM, no network).
 * Runs assertion suites against fee implementations and reports
 * expected-vs-actual evidence, including which assertion detects each defect.
 */
(function (root) {
  'use strict';

  var fee = (typeof require === 'function' && typeof module !== 'undefined' && module.exports)
    ? require('./fee.js')
    : root.GreenIsntProof.fee;

  function centsLabel(v) {
    return '$' + (v / 100).toFixed(2);
  }

  /**
   * Run one suite (array of {name, subtotal, express, expected}) against one
   * implementation. Returns {implName, passed, failed, results: [...]}.
   * Each result: {name, subtotal, express, expected, actual, ok}.
   */
  function runSuite(implName, suite) {
    var impl = fee.implementations[implName];
    var results = suite.map(function (case_) {
      var actual = impl(case_.subtotal, case_.express);
      return {
        name: case_.name,
        subtotal: case_.subtotal,
        express: case_.express,
        expected: case_.expected,
        actual: actual,
        ok: actual === case_.expected
      };
    });
    return {
      implName: implName,
      passed: results.filter(function (r) { return r.ok; }).length,
      failed: results.filter(function (r) { return !r.ok; }).length,
      results: results
    };
  }

  /** Find the first failing result (the detecting assertion) in a run. */
  function firstFailure(run) {
    for (var i = 0; i < run.results.length; i++) {
      if (!run.results[i].ok) return run.results[i];
    }
    return null;
  }

  var api = {
    runSuite: runSuite,
    firstFailure: firstFailure,
    centsLabel: centsLabel
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.GreenIsntProof = root.GreenIsntProof || {};
    root.GreenIsntProof.engine = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
