(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const i18n = {
    zh: {
      eyebrow: 'Commercial Vehicle Planning Module',
      title: '證據信心與風險扣分儀表',
      lead: '以互動式證據品質、來源多樣性、資料新鮮度與風險扣分，協助商用車 TCO、車隊汰換、能源轉型與售後服務規劃形成更可審核的判斷。',
      formulaTitle: '計算邏輯',
      formulaCopy: '原始信心以證據覆蓋、來源多樣性、資料新鮮度、驗證程度與情境適配組成，再扣除風險扣分。所有數值僅作為互動示範，不代表實際市場資料。',
      summaryTitle: '即時輔助摘要'
    },
    en: {
      eyebrow: 'Commercial Vehicle Planning Module',
      title: 'Evidence Confidence and Risk Penalty Meter',
      lead: 'An interactive evidence governance meter for TCO assumptions, fleet renewal planning, energy transition timing, aftersales readiness, and commercial vehicle product-planning review.',
      formulaTitle: 'Calculation logic',
      formulaCopy: 'Raw confidence combines evidence coverage, source diversity, data recency, verification level, and scenario fit, then subtracts the risk penalty. All values are illustrative and do not represent real market data.',
      summaryTitle: 'Live accessibility summary'
    },
    ja: {
      eyebrow: 'Commercial Vehicle Planning Module',
      title: 'エビデンス信頼度とリスク控除メーター',
      lead: 'TCO、車両更新、エネルギー転換、アフターサービス準備、商品企画レビューに向けた、静的サイトで動作するインタラクティブなエビデンス管理モジュールです。',
      formulaTitle: '計算ロジック',
      formulaCopy: '原始信頼度はエビデンスの網羅性、情報源の多様性、データの新しさ、検証レベル、シナリオ適合度から構成され、リスク控除を差し引きます。数値は説明用であり、実市場データではありません。',
      summaryTitle: 'リアルタイム補助要約'
    }
  };

  const scenarios = {
    conservative: {
      label: '保守情境 Conservative',
      note: 'High review discipline',
      coverage: 58,
      diversity: 62,
      recency: 55,
      verification: 76,
      risk: 34,
      fit: 64
    },
    base: {
      label: '基準情境 Base Case',
      note: 'Balanced planning view',
      coverage: 72,
      diversity: 68,
      recency: 66,
      verification: 64,
      risk: 24,
      fit: 72
    },
    transition: {
      label: '轉型情境 Transition',
      note: 'Energy transition stress',
      coverage: 64,
      diversity: 72,
      recency: 74,
      verification: 60,
      risk: 38,
      fit: 78
    },
    tco: {
      label: 'TCO 試算 TCO Simulation',
      note: 'Cost stack evidence',
      coverage: 78,
      diversity: 70,
      recency: 62,
      verification: 66,
      risk: 22,
      fit: 82
    },
    renewal: {
      label: '車隊汰換 Fleet Renewal',
      note: 'Lifecycle timing',
      coverage: 70,
      diversity: 61,
      recency: 60,
      verification: 58,
      risk: 28,
      fit: 77
    },
    ev: {
      label: '油轉電 ICE to EV',
      note: 'Infrastructure readiness',
      coverage: 61,
      diversity: 73,
      recency: 79,
      verification: 58,
      risk: 42,
      fit: 80
    },
    aftersales: {
      label: '售後服務 Aftersales',
      note: 'Service capacity signal',
      coverage: 74,
      diversity: 64,
      recency: 67,
      verification: 70,
      risk: 20,
      fit: 76
    },
    launch: {
      label: '法規上市 Launch Risk',
      note: 'Regulation gate review',
      coverage: 55,
      diversity: 69,
      recency: 82,
      verification: 78,
      risk: 46,
      fit: 68
    }
  };

  const controls = [
    { key: 'coverage', label: '證據覆蓋 Evidence Coverage', hint: 'Completeness of evidence base', min: 0, max: 100 },
    { key: 'diversity', label: '來源多樣性 Source Diversity', hint: 'Independent source mix strength', min: 0, max: 100 },
    { key: 'recency', label: '資料新鮮度 Data Recency', hint: 'Freshness for planning use', min: 0, max: 100 },
    { key: 'verification', label: '驗證程度 Verification Level', hint: 'Cross check and review depth', min: 0, max: 100 },
    { key: 'risk', label: '風險扣分 Risk Penalty', hint: 'Uncertainty and impact penalty', min: 0, max: 60 }
  ];

  const evidenceCategories = [
    { key: 'fleet', label: '車隊資料 Fleet Data', color: '#2f837b', base: 0.22 },
    { key: 'service', label: '保養紀錄 Service Records', color: '#79a9c5', base: 0.18 },
    { key: 'energy', label: '能源情境 Energy Scenario', color: '#6f9d6b', base: 0.16 },
    { key: 'regulation', label: '法規資料 Regulation Data', color: '#c8a35c', base: 0.15 },
    { key: 'dealer', label: '經銷回饋 Dealer Input', color: '#8e78aa', base: 0.14 },
    { key: 'expert', label: '專家審核 Expert Review', color: '#b67655', base: 0.15 }
  ];

  const riskFactors = [
    { label: '資料缺口 Data Gap', threshold: 25 },
    { label: '過期假設 Stale Assumption', threshold: 30 },
    { label: '來源不足 Weak Source Mix', threshold: 35 },
    { label: '高影響風險 High Impact Risk', threshold: 42 },
    { label: '需人工複核 Human Review', threshold: 50, critical: true }
  ];

  const state = {
    ...scenarios.base,
    scenario: 'base',
    humanReview: false,
    displayRaw: 0,
    displayAdjusted: 0,
    displayRisk: 0
  };

  const elements = {
    dashboard: $('.dashboard-card'),
    rawArc: $('#raw-arc'),
    riskArc: $('#risk-arc'),
    adjustedArc: $('#adjusted-arc'),
    needle: $('#needle'),
    rawScore: $('#raw-score'),
    riskScore: $('#risk-score'),
    adjustedSvg: $('#adjusted-score-svg'),
    statusText: $('#status-text'),
    stateBadge: $('#state-badge'),
    mixBar: $('#mix-bar'),
    evidenceList: $('#evidence-list'),
    riskStrip: $('#risk-strip'),
    reviewCard: $('#review-card'),
    reviewTitle: $('#review-title'),
    reviewCopy: $('#review-copy'),
    visibleSummary: $('#visible-summary'),
    liveSummary: $('#live-summary'),
    controlsGrid: $('#controls-grid'),
    scenarioGrid: $('#scenario-grid'),
    resetButton: $('#reset-button'),
    humanReviewButton: $('#human-review-button')
  };

  function clamp(value, min = 0, max = 100) {
    return Math.max(min, Math.min(max, Number(value)));
  }

  function compute() {
    const raw =
      state.coverage * 0.30 +
      state.diversity * 0.25 +
      state.recency * 0.20 +
      state.verification * 0.15 +
      state.fit * 0.10;
    const adjusted = clamp(raw - state.risk, 0, 100);
    let status = 'observe';
    let statusLabel = '觀察 Observe';
    if (adjusted >= 80) { status = 'strong'; statusLabel = '強證據 Strong Evidence'; }
    else if (adjusted >= 60) { status = 'plan'; statusLabel = '可規劃 Plan'; }
    else if (adjusted >= 40) { status = 'discuss'; statusLabel = '可討論 Discuss'; }
    if (adjusted < 45 || state.risk > 40) {
      status = 'warning';
      statusLabel = '警示 Warning';
    }
    if (adjusted < 35 || state.risk > 50 || state.humanReview) {
      status = 'review';
      statusLabel = '人工複核 Human Review Required';
    }
    return { raw: clamp(raw), adjusted, risk: state.risk, status, statusLabel };
  }

  function findWeakestEvidence() {
    const values = {
      '證據覆蓋 Evidence Coverage': state.coverage,
      '來源多樣性 Source Diversity': state.diversity,
      '資料新鮮度 Data Recency': state.recency,
      '驗證程度 Verification Level': state.verification,
      '情境適配 Scenario Fit': state.fit
    };
    return Object.entries(values).sort((a, b) => a[1] - b[1])[0];
  }

  function strongestRisk() {
    if (state.risk > 50) return '需人工複核 Human Review';
    if (state.risk > 42) return '高影響風險 High Impact Risk';
    if (state.risk > 35) return '來源不足 Weak Source Mix';
    if (state.risk > 30) return '過期假設 Stale Assumption';
    if (state.risk > 25) return '資料缺口 Data Gap';
    return '風險可控 Risk Controlled';
  }

  function setNeedle(score) {
    const cx = 260;
    const cy = 250;
    const length = 164;
    const angle = (180 - (score * 1.8)) * Math.PI / 180;
    const x2 = cx + length * Math.cos(angle);
    const y2 = cy - length * Math.sin(angle);
    elements.needle.setAttribute('x2', x2.toFixed(2));
    elements.needle.setAttribute('y2', y2.toFixed(2));
  }

  function animateNumber(key, target, callback) {
    const start = state[key] || 0;
    const duration = prefersReducedMotion ? 1 : 520;
    const started = performance.now();
    function frame(now) {
      const progress = clamp((now - started) / duration, 0, 1);
      const eased = prefersReducedMotion ? 1 : 1 - Math.pow(1 - progress, 3);
      const value = start + (target - start) * eased;
      state[key] = value;
      callback(value);
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function renderEvidenceMix() {
    const scenarioModifiers = {
      conservative: [0.96, 1.00, 0.92, 1.08, 0.94, 1.14],
      base: [1, 1, 1, 1, 1, 1],
      transition: [0.92, 0.95, 1.22, 1.10, 0.96, 1.04],
      tco: [1.18, 1.04, 0.98, 0.92, 0.94, 0.98],
      renewal: [1.14, 1.10, 0.88, 0.92, 1.08, 0.92],
      ev: [0.90, 0.92, 1.34, 1.06, 0.98, 1.02],
      aftersales: [0.96, 1.32, 0.86, 0.88, 1.08, 1.04],
      launch: [0.82, 0.92, 1.03, 1.34, 0.94, 1.10]
    }[state.scenario] || [1, 1, 1, 1, 1, 1];

    const quality = clamp((state.coverage + state.diversity + state.recency + state.verification + state.fit) / 500, 0.2, 1);
    const weighted = evidenceCategories.map((cat, index) => ({
      ...cat,
      amount: cat.base * scenarioModifiers[index] * (0.75 + quality * 0.55)
    }));
    const total = weighted.reduce((sum, item) => sum + item.amount, 0);

    elements.mixBar.innerHTML = weighted.map(item => {
      const width = (item.amount / total * 100).toFixed(2);
      return `<span class="mix-segment" style="width:${width}%;background:${item.color}" title="${item.label}"></span>`;
    }).join('');

    elements.evidenceList.innerHTML = weighted.map(item => {
      const percentage = Math.round(item.amount / total * 100);
      return `<div class="evidence-item"><span><i class="evidence-dot" style="background:${item.color}"></i>${item.label}</span><strong>${percentage}%</strong></div>`;
    }).join('');
  }

  function renderRiskStrip() {
    elements.riskStrip.innerHTML = riskFactors.map(factor => {
      const active = state.risk >= factor.threshold || (factor.critical && state.humanReview);
      const cls = ['risk-chip', active ? 'is-active' : '', active && factor.critical ? 'is-critical' : ''].filter(Boolean).join(' ');
      return `<span class="${cls}">${factor.label}</span>`;
    }).join('');
  }

  function renderControls() {
    elements.controlsGrid.innerHTML = controls.map(control => `
      <div class="control-card">
        <label for="control-${control.key}">
          <span>${control.label}</span>
          <output id="output-${control.key}" for="control-${control.key}">${state[control.key]}</output>
        </label>
        <input id="control-${control.key}" type="range" min="${control.min}" max="${control.max}" value="${state[control.key]}" step="1" data-control="${control.key}" aria-label="${control.label}">
        <p class="control-hint">${control.hint}</p>
      </div>
    `).join('');

    $$('input[data-control]', elements.controlsGrid).forEach(input => {
      input.addEventListener('input', () => {
        state[input.dataset.control] = Number(input.value);
        update({ fromInput: true });
      });
    });
  }

  function syncControls() {
    controls.forEach(control => {
      const input = $(`#control-${control.key}`);
      const output = $(`#output-${control.key}`);
      if (input) input.value = state[control.key];
      if (output) output.textContent = Math.round(state[control.key]);
    });
  }

  function renderScenarios() {
    const order = ['tco', 'renewal', 'ev', 'aftersales', 'launch', 'conservative', 'base', 'transition'];
    elements.scenarioGrid.innerHTML = order.map(key => {
      const scenario = scenarios[key];
      return `<button type="button" class="scenario-button ${state.scenario === key ? 'is-active' : ''}" data-scenario="${key}" aria-pressed="${state.scenario === key}">
        <span class="scenario-title">${scenario.label}</span>
        <span class="scenario-note">${scenario.note}</span>
      </button>`;
    }).join('');

    $$('.scenario-button', elements.scenarioGrid).forEach(button => {
      button.addEventListener('click', () => applyScenario(button.dataset.scenario));
    });
  }

  function applyScenario(key) {
    const scenario = scenarios[key] || scenarios.base;
    Object.assign(state, scenario, { scenario: key, humanReview: false });
    elements.humanReviewButton.setAttribute('aria-pressed', 'false');
    renderScenarios();
    update({ fromScenario: true });
  }

  function setReviewMessage(result) {
    if (result.status === 'review') {
      elements.reviewTitle.textContent = '人工複核 Human Review Required';
      elements.reviewCopy.textContent = '暫緩自動建議 Pause Automated Recommendation。此情境需由產品企劃、服務、財務或法規相關人員共同確認假設。';
      return;
    }
    if (result.status === 'warning') {
      elements.reviewTitle.textContent = '警示 Warning';
      elements.reviewCopy.textContent = '需補強證據 Evidence Needs Reinforcement。建議補足資料缺口、來源多樣性或高影響風險說明。';
      return;
    }
    if (result.status === 'strong') {
      elements.reviewTitle.textContent = '強證據 Strong Evidence';
      elements.reviewCopy.textContent = '證據來源、驗證程度與情境適配表現穩定，可進入較成熟的企劃討論與假設紀錄。';
      return;
    }
    if (result.status === 'plan') {
      elements.reviewTitle.textContent = '可規劃 Plan';
      elements.reviewCopy.textContent = '證據組合目前足以進入規劃討論，仍建議保留人工檢核與假設紀錄。';
      return;
    }
    elements.reviewTitle.textContent = '可討論 Discuss';
    elements.reviewCopy.textContent = '目前適合用於初步討論，後續仍需補強資料與交叉驗證。';
  }

  function update() {
    const result = compute();
    const riskSegment = Math.min(result.risk, result.raw);

    elements.rawArc.style.strokeDasharray = `${result.raw.toFixed(2)} 100`;
    elements.adjustedArc.style.strokeDasharray = `${result.adjusted.toFixed(2)} 100`;
    elements.riskArc.style.strokeDasharray = `${riskSegment.toFixed(2)} 100`;
    elements.riskArc.style.strokeDashoffset = `-${result.adjusted.toFixed(2)}`;
    setNeedle(result.adjusted);

    animateNumber('displayRaw', result.raw, value => { elements.rawScore.textContent = Math.round(value); });
    animateNumber('displayRisk', result.risk, value => { elements.riskScore.textContent = Math.round(value); });
    animateNumber('displayAdjusted', result.adjusted, value => { elements.adjustedSvg.textContent = Math.round(value); });

    elements.statusText.textContent = result.statusLabel;
    elements.stateBadge.textContent = result.statusLabel;
    elements.dashboard.dataset.state = result.status;
    setReviewMessage(result);
    syncControls();
    renderEvidenceMix();
    renderRiskStrip();

    const weakest = findWeakestEvidence();
    const importantRisk = strongestRisk();
    const humanReview = result.status === 'review' ? 'Yes' : 'No';
    const summary = `Raw confidence ${Math.round(result.raw)}, risk penalty ${Math.round(result.risk)}, risk adjusted confidence ${Math.round(result.adjusted)}, planning status ${result.statusLabel}, human review required ${humanReview}, weakest evidence factor ${weakest[0]} at ${Math.round(weakest[1])}, most important risk factor ${importantRisk}.`;
    elements.visibleSummary.textContent = summary;
    elements.liveSummary.textContent = summary;
  }

  function setLanguage(lang) {
    const pack = i18n[lang] || i18n.zh;
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : lang;
    $$('[data-i18n]').forEach(node => {
      const key = node.dataset.i18n;
      if (pack[key]) node.textContent = pack[key];
    });
    $$('.lang-button').forEach(button => {
      const active = button.dataset.lang === lang;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function bindEvents() {
    $$('.lang-button').forEach(button => {
      button.addEventListener('click', () => setLanguage(button.dataset.lang));
    });

    elements.resetButton.addEventListener('click', () => applyScenario('base'));

    elements.humanReviewButton.addEventListener('click', () => {
      state.humanReview = !state.humanReview;
      elements.humanReviewButton.setAttribute('aria-pressed', String(state.humanReview));
      update();
    });
  }

  function init() {
    renderScenarios();
    renderControls();
    bindEvents();
    update();
  }

  init();
})();
