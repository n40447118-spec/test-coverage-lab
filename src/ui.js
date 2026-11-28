/*
 * Green Isn't Proof - UI controller (depends on fee.js, suites.js, engine.js).
 * Manages demo state machine and DOM updates. No external dependencies.
 */
(function () {
  'use strict';

  var fee    = window.GreenIsntProof.fee;
  var suites = window.GreenIsntProof.suites;
  var engine = window.GreenIsntProof.engine;

  /* ── State machine ────────────────────────────────────────────────────── */
  // States: 'initial' → 'injected' → 'suggested' → 'full-run'
  var state = 'initial';

  /* ── Defect metadata (drives creature cards) ──────────────────────────── */
  var DEFECTS = [
    {
      id: 'threshold_strictly_greater',
      label: 'Threshold Off-by-One',
      emoji: '👻',
      cause: 'Uses <code>&gt;</code> instead of <code>&gt;=</code> for the free-shipping threshold.',
      plainCause: 'An order at exactly $50.00 is charged $4.99 instead of shipping free.',
      probeSubtotal: 5000,
      probeExpress: false,
      probeExpected: 0,
      probeWrong: 499
    },
    {
      id: 'ignore_express',
      label: 'Express Flag Ignored',
      emoji: '🕷',
      cause: 'The <code>express</code> boolean is accepted but never read.',
      plainCause: 'An express order under $50 is charged $4.99 instead of $5.99.',
      probeSubtotal: 2500,
      probeExpress: true,
      probeExpected: 599,
      probeWrong: 499
    },
    {
      id: 'apply_free_shipping_before_express',
      label: 'Wrong Rule Order',
      emoji: '🦇',
      cause: 'Free-shipping check runs <em>before</em> the express check.',
      plainCause: 'A $75 express order ships free instead of paying $5.99.',
      probeSubtotal: 7500,
      probeExpress: true,
      probeExpected: 599,
      probeWrong: 0
    }
  ];

  /* ── DOM refs ─────────────────────────────────────────────────────────── */
  var statusIcon      = document.getElementById('status-icon');
  var statusText      = document.getElementById('status-text');
  var statusSub       = document.getElementById('status-sub');
  var scoreClean      = document.getElementById('score-clean');
  var scoreDetected   = document.getElementById('score-detected');
  var scoreSuite      = document.getElementById('score-suite');
  var baselineChip    = document.getElementById('baseline-chip');
  var baselineResults = document.getElementById('baseline-results');
  var cardsGrid       = document.getElementById('cards-grid');
  var suggestedSection= document.getElementById('suggested-section');
  var suggestedResults= document.getElementById('suggested-results');
  var btnInject       = document.getElementById('btn-inject');
  var btnSuggest      = document.getElementById('btn-suggest');
  var btnRunFull      = document.getElementById('btn-run-full');
  var btnReset        = document.getElementById('btn-reset');
  var liveAnnounce    = document.getElementById('live-announce');

  /* ── Utilities ────────────────────────────────────────────────────────── */
  function $el(tag, attrs, ...children) {
    var el = document.createElement(tag);
    if (attrs) Object.entries(attrs).forEach(function([k, v]) {
      if (k === 'className') el.className = v;
      else if (k === 'innerHTML') el.innerHTML = v;
      else if (k === 'textContent') el.textContent = v;
      else if (k === 'ariaLabel') el.setAttribute('aria-label', v);
      else if (k === 'role') el.setAttribute('role', v);
      else el.setAttribute(k, v);
    });
    children.forEach(function(c) { if (c) el.appendChild(c); });
    return el;
  }

  function announce(msg) {
    liveAnnounce.textContent = '';
    setTimeout(function() { liveAnnounce.textContent = msg; }, 50);
  }

  function centsLabel(v) {
    return '$' + (v / 100).toFixed(2);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ── Render helpers ───────────────────────────────────────────────────── */
  function renderBaselineResults(suite, implName) {
    var run = engine.runSuite(implName || 'clean', suite);
    baselineResults.innerHTML = '';
    run.results.forEach(function(r) {
      var row = $el('div', {
        className: 'result-row ' + (r.ok ? 'pass' : 'fail'),
        role: 'listitem',
        ariaLabel: (r.ok ? 'Pass' : 'Fail') + ': ' + r.name
      });
      var dot = $el('span', { className: 'result-dot ' + (r.ok ? 'pass' : 'fail') });
      dot.setAttribute('aria-hidden', 'true');
      var label = $el('span', { className: 'result-label', textContent: r.name });
      var ev = $el('span', {
        className: 'result-ev',
        textContent: 'subtotal=' + centsLabel(r.subtotal) +
          ' express=' + r.express +
          ' → ' + centsLabel(r.actual)
      });
      row.append(dot, label, ev);
      baselineResults.appendChild(row);
    });
    return run;
  }

  function buildCardDOM(defect) {
    var card = $el('article', {
      className: 'creature-card state-ghost',
      id: 'card-' + defect.id,
      ariaLabel: 'Defect card: ' + defect.label
    });
    card.innerHTML = '';

    // header row
    var header = $el('div', { className: 'card-header' });
    var emoji  = $el('span', { className: 'card-emoji', innerHTML: defect.emoji });
    emoji.setAttribute('aria-hidden', 'true');
    var titleWrap = $el('div', { className: 'card-title-wrap' });
    var title  = $el('div', { className: 'card-title', textContent: defect.label });
    var implId = $el('div', { className: 'card-impl-id', textContent: defect.id });
    titleWrap.append(title, implId);
    var badge  = $el('span', {
      className: 'status-badge badge-pending',
      textContent: 'Not run',
      id: 'badge-' + defect.id
    });
    header.append(emoji, titleWrap, badge);

    // cause
    var cause = $el('p', { className: 'card-cause', innerHTML: defect.cause });

    card.append(header, cause);
    return card;
  }

  function updateCard(defect, state, suite) {
    var card  = document.getElementById('card-' + defect.id);
    var badge = document.getElementById('badge-' + defect.id);
    if (!card) return;

    // Clear dynamic content (after the first two static children: header + cause)
    while (card.children.length > 2) card.removeChild(card.lastChild);

    var run  = engine.runSuite(defect.id, suite);
    var fail = engine.firstFailure(run);

    if (state === 'injected') {
      // Baseline run: probe manually
      var actual = fee.implementations[defect.id](defect.probeSubtotal, defect.probeExpress);
      var isWrong = actual === defect.probeWrong;

      card.className = 'creature-card state-ghost';
      badge.className = 'status-badge badge-ghost';
      badge.textContent = '👻 Undetected';

      // evidence of the defect slipping through
      var ev = $el('div', { className: 'evidence' });
      var evTitle = $el('div', { className: 'evidence-title', textContent: 'Defect slips through' });
      var row1 = $el('div', { className: 'ev-row' });
      row1.innerHTML = '<span class="ev-label">Input</span><span class="ev-val">subtotal=' + centsLabel(defect.probeSubtotal) + ' express=' + defect.probeExpress + '</span>';
      var row2 = $el('div', { className: 'ev-row' });
      row2.innerHTML = '<span class="ev-label">Expected</span><span class="ev-val ok">' + centsLabel(defect.probeExpected) + '</span>';
      var row3 = $el('div', { className: 'ev-row' });
      row3.innerHTML = '<span class="ev-label">Actual (bug)</span><span class="ev-val bad">' + centsLabel(actual) + '</span>';
      var row4 = $el('div', { className: 'ev-row' });
      row4.innerHTML = '<span class="ev-label">Baseline result</span><span class="ev-val ok">✓ PASS (gap!)</span>';
      ev.append(evTitle, row1, row2, row3, row4);

      var plainCause = $el('p', {
        className: 'card-cause',
        innerHTML: '<strong>Gap:</strong> ' + defect.plainCause
      });
      card.append(plainCause, ev);

    } else if (state === 'full-run') {
      if (fail) {
        card.className = 'creature-card state-detected';
        badge.className = 'status-badge badge-detected';
        badge.textContent = '🩸 Detected';

        var ev2 = $el('div', { className: 'evidence' });
        var ev2Title = $el('div', { className: 'evidence-title', textContent: 'Detecting assertion' });
        var r1 = $el('div', { className: 'ev-row' });
        r1.innerHTML = '<span class="ev-label">Input</span><span class="ev-val">subtotal=' + centsLabel(fail.subtotal) + ' express=' + fail.express + '</span>';
        var r2 = $el('div', { className: 'ev-row' });
        r2.innerHTML = '<span class="ev-label">Expected</span><span class="ev-val ok">' + centsLabel(fail.expected) + '</span>';
        var r3 = $el('div', { className: 'ev-row' });
        r3.innerHTML = '<span class="ev-label">Actual (bug)</span><span class="ev-val bad">' + centsLabel(fail.actual) + '</span>';
        ev2.append(ev2Title, r1, r2, r3);

        var da = $el('div', { className: 'detecting-assertion' });
        da.setAttribute('aria-label', 'Detecting assertion: ' + fail.name);
        var daLabel = $el('div', { className: 'da-label', textContent: 'Detected by' });
        var daName  = $el('div', { className: 'da-name',  textContent: fail.name });
        var daDetail = $el('div', { className: 'da-detail',
          textContent: centsLabel(fail.expected) + ' expected ≠ ' + centsLabel(fail.actual) + ' actual'
        });
        da.append(daLabel, daName, daDetail);

        card.append(ev2, da);
      } else {
        card.className = 'creature-card state-ghost';
        badge.className = 'status-badge badge-ghost';
        badge.textContent = '👻 Still undetected';
      }
    }
  }

  function renderSuggestedChecks() {
    suggestedResults.innerHTML = '';
    suites.suggested.forEach(function(s) {
      var cleanActual = fee.implementations.clean(s.subtotal, s.express);
      var okClean = cleanActual === s.expected;
      var row = $el('div', {
        className: 'result-row ' + (okClean ? 'pass' : 'fail'),
        role: 'listitem',
        ariaLabel: (okClean ? 'Pass' : 'Fail') + ': ' + s.name
      });
      var dot = $el('span', { className: 'result-dot ' + (okClean ? 'pass' : 'fail') });
      dot.setAttribute('aria-hidden', 'true');
      var lbl = $el('div', { className: 'result-label' });
      lbl.innerHTML = '<strong>' + escapeHtml(s.name) + '</strong>'
        + '<br><span style="font-size:0.78rem;color:var(--text-dim);">' + escapeHtml(s.cause) + '</span>';
      var ev = $el('span', {
        className: 'result-ev',
        textContent: centsLabel(s.subtotal) + ' exp=' + s.express + ' → ' + centsLabel(cleanActual)
      });
      row.append(dot, lbl, ev);
      suggestedResults.appendChild(row);
    });
  }

  /* ── State transitions ────────────────────────────────────────────────── */
  function doInitial() {
    state = 'initial';

    // banner
    statusIcon.textContent = '👻';
    statusText.textContent = 'All tests pass. Would you ship it?';
    statusSub.textContent  = 'Baseline suite active — 2 assertions, all green';

    // scores
    scoreClean.textContent    = '0';
    scoreDetected.textContent = '0';
    scoreSuite.textContent    = 'baseline (2 assertions)';

    // chip
    baselineChip.innerHTML = '<span class="suite-chip baseline">● Baseline suite active (2 assertions)</span>';

    // baseline
    renderBaselineResults(suites.baseline, 'clean');

    // cards
    cardsGrid.innerHTML = '';
    DEFECTS.forEach(function(d) {
      cardsGrid.appendChild(buildCardDOM(d));
    });

    // suggested section
    suggestedSection.hidden = true;
    suggestedResults.innerHTML = '';

    // buttons
    btnInject.disabled   = false;
    btnSuggest.disabled  = true;
    btnRunFull.disabled  = true;
  }

  function doInject() {
    state = 'injected';

    statusIcon.textContent = '👻';
    statusText.textContent = 'Three defective variants injected. All baseline tests still green.';
    statusSub.textContent  = '0 of 3 seeded defects detected — the gaps are showing';

    scoreDetected.textContent = '0';
    scoreSuite.textContent    = 'baseline (2 assertions)';

    // Show all 4 impls baseline results for clean (they all pass)
    renderBaselineResults(suites.baseline, 'clean');

    DEFECTS.forEach(function(d) {
      updateCard(d, 'injected', suites.baseline);
    });

    btnInject.disabled  = true;
    btnSuggest.disabled = false;
    btnRunFull.disabled = true;

    announce('Defects injected. 0 of 3 detected. Baseline remains green.');
  }

  function doSuggest() {
    state = 'suggested';

    renderSuggestedChecks();
    suggestedSection.hidden = false;

    statusIcon.textContent = '🔮';
    statusText.textContent = 'Suggested checks added. Run the full suite to detect the defects.';
    statusSub.textContent  = 'Full suite: 5 assertions (baseline + 3 suggested)';

    baselineChip.innerHTML = '<span class="suite-chip full">● Full suite active (5 assertions)</span>';
    scoreSuite.textContent = 'full (5 assertions)';

    btnSuggest.disabled  = true;
    btnRunFull.disabled  = false;

    announce('Suggested checks applied. Click Run full suite to detect the defects.');
  }

  function doRunFull() {
    state = 'full-run';

    // Run clean vs full
    var cleanRun = engine.runSuite('clean', suites.full);

    // Count detected
    var detected = 0;
    DEFECTS.forEach(function(d) {
      var run = engine.runSuite(d.id, suites.full);
      if (run.failed > 0) detected++;
    });

    statusIcon.textContent = detected === 3 ? '🕯' : '⚠️';
    statusText.textContent = detected + ' of 3 seeded defects detected.';
    statusSub.textContent  = detected === 3
      ? 'Clean baseline still passes. All 3 ghost defects exorcised. ✓'
      : 'Some defects still undetected.';

    scoreClean.textContent    = String(cleanRun.failed);
    scoreDetected.textContent = String(detected);
    scoreSuite.textContent    = 'full (5 assertions)';

    renderBaselineResults(suites.full, 'clean');

    DEFECTS.forEach(function(d) {
      updateCard(d, 'full-run', suites.full);
    });

    btnRunFull.disabled = true;

    announce(detected + ' of 3 seeded defects detected. ' + cleanRun.failed + ' clean failures.');
  }

  /* ── Event listeners ──────────────────────────────────────────────────── */
  btnInject.addEventListener('click',   doInject);
  btnSuggest.addEventListener('click',  doSuggest);
  btnRunFull.addEventListener('click',  doRunFull);
  btnReset.addEventListener('click',    doInitial);

  // Keyboard: Enter/Space on buttons already works natively.
  // Extra: press 'r' anywhere to reset, '1' inject, '2' suggest, '3' run
  document.addEventListener('keydown', function(e) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'r' || e.key === 'R') { doInitial(); }
    if (e.key === '1' && !btnInject.disabled)   doInject();
    if (e.key === '2' && !btnSuggest.disabled)  doSuggest();
    if (e.key === '3' && !btnRunFull.disabled)  doRunFull();
  });

  /* ── Bootstrap ────────────────────────────────────────────────────────── */
  doInitial();

})();
