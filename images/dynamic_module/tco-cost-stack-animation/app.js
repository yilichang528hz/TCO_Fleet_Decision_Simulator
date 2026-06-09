(() => {
  'use strict';

  const state = {
    scenario: 'urbanDelivery',
    changedAt: Date.now(),
    values: {
      annualMileage: 1,
      energyPrice: 1,
      downtimeRisk: 1,
      serviceReadiness: 1,
      residualValue: 1
    }
  };

  const i18n = {
    zh: {
      eyebrow: 'Commercial Vehicle Planning Module',
      title: '總持有成本互動分析',
      lead: '調整里程、能源價格、服務準備度與風險假設，觀察五年累計成本曲線。',
      controlsTitle: '情境設定',
      controlsHint: '選擇車隊任務型態，或微調下方假設。',
      insightTitle: '決策摘要',
      summaryTitle: '無障礙文字摘要',
      notesTitle: '部署與使用說明',
      noteOneTitle: '靜態部署',
      noteOneText: '本模組不需要後端、資料庫、API key 或 Node.js，可直接放入 GitHub Pages。',
      noteTwoTitle: '資料治理',
      noteTwoText: '所有數值均為指數化示範資料，用於作品集情境推演，不代表任何官方市場預測。',
      noteThreeTitle: '操作體驗',
      noteThreeText: '支援滑桿、情境卡、鍵盤操作、警示狀態、人工覆核狀態與減少動態模式。'
    },
    en: {
      eyebrow: 'Commercial Vehicle Planning Module',
      title: 'Interactive TCO Analysis',
      lead: 'Adjust mileage, energy price, service readiness, and risk assumptions to observe the five year cumulative cost curve.',
      controlsTitle: 'Scenario Settings',
      controlsHint: 'Choose a fleet mission profile or fine tune the assumptions below.',
      insightTitle: 'Decision Summary',
      summaryTitle: 'Accessible Text Summary',
      notesTitle: 'Deployment Notes',
      noteOneTitle: 'Static Deployment',
      noteOneText: 'This module requires no backend, database, API key, or Node.js. It can be deployed directly to GitHub Pages.',
      noteTwoTitle: 'Data Governance',
      noteTwoText: 'All values are normalized demonstration indices for portfolio scenario modeling, not official market forecasts.',
      noteThreeTitle: 'Interaction Experience',
      noteThreeText: 'The module supports sliders, scenario cards, keyboard access, warning states, human review states, and reduced motion mode.'
    },
    ja: {
      eyebrow: 'Commercial Vehicle Planning Module',
      title: 'TCO インタラクティブ分析',
      lead: '走行距離、エネルギー価格、サービス準備度、リスク前提を調整し、5年間の累積コスト曲線を確認します。',
      controlsTitle: 'シナリオ設定',
      controlsHint: '車両運用シナリオを選択するか、下の前提条件を調整します。',
      insightTitle: '意思決定サマリー',
      summaryTitle: 'アクセシビリティ用テキスト要約',
      notesTitle: 'デプロイと利用メモ',
      noteOneTitle: '静的デプロイ',
      noteOneText: 'このモジュールはバックエンド、データベース、API key、Node.js を必要とせず、GitHub Pages に直接配置できます。',
      noteTwoTitle: 'データガバナンス',
      noteTwoText: 'すべての数値はポートフォリオ用の指数化されたデモ値であり、公式な市場予測ではありません。',
      noteThreeTitle: '操作体験',
      noteThreeText: 'スライダー、シナリオカード、キーボード操作、警告状態、人によるレビュー状態、低モーション設定に対応します。'
    }
  };

  const scenarios = {
    urbanDelivery: {
      en: 'Urban Delivery', zh: '城市配送', hint: 'Balanced stop and go duty',
      values: { annualMileage: 1, energyPrice: 1, downtimeRisk: 1, serviceReadiness: 1, residualValue: 1 }
    },
    regionalLogistics: {
      en: 'Regional Logistics', zh: '區域物流', hint: 'Higher mileage sensitivity',
      values: { annualMileage: 2, energyPrice: 1, downtimeRisk: 1, serviceReadiness: 1, residualValue: 1 }
    },
    shuttleService: {
      en: 'Shuttle Service', zh: '接駁服務', hint: 'Stable route operations',
      values: { annualMileage: 1, energyPrice: 0, downtimeRisk: 0, serviceReadiness: 2, residualValue: 2 }
    },
    highUtilizationFleet: {
      en: 'High Utilization Fleet', zh: '高使用率車隊', hint: 'Risk stress case',
      values: { annualMileage: 2, energyPrice: 2, downtimeRisk: 2, serviceReadiness: 0, residualValue: 0 }
    },
    transitionPilot: {
      en: 'Transition Pilot', zh: '能源轉型試點', hint: 'Readiness still emerging',
      values: { annualMileage: 1, energyPrice: 1, downtimeRisk: 1, serviceReadiness: 0, residualValue: 0 }
    }
  };

  const controls = [
    {
      key: 'annualMileage',
      en: 'Annual Mileage', zh: '年行駛里程',
      options: [ ['Low', '低'], ['Medium', '中'], ['High', '高'] ]
    },
    {
      key: 'energyPrice',
      en: 'Energy Price', zh: '能源價格',
      options: [ ['Low', '低'], ['Base', '基準'], ['High', '高'] ]
    },
    {
      key: 'downtimeRisk',
      en: 'Downtime Risk', zh: '停駛風險',
      options: [ ['Low', '低'], ['Medium', '中'], ['High', '高'] ]
    },
    {
      key: 'serviceReadiness',
      en: 'Service Readiness', zh: '服務準備度',
      options: [ ['Emerging', '初期'], ['Ready', '可用'], ['Mature', '成熟'] ]
    },
    {
      key: 'residualValue',
      en: 'Residual Value', zh: '殘值假設',
      options: [ ['Conservative', '保守'], ['Base', '基準'], ['Optimistic', '樂觀'] ]
    }
  ];

  const colors = {
    acquisition: '#6d9ab1',
    energy: '#d49332',
    maintenance: '#8fae83',
    downtime: '#c77958',
    depreciation: '#e5c781',
    finance: '#9d8f7a',
    insurance: '#b7a8c5',
    infrastructure: '#83a6a1',
    riskAdjustment: '#4d5657'
  };

  const driverLabels = {
    acquisition: ['Acquisition', '購置'],
    energy: ['Energy', '能源'],
    maintenance: ['Maintenance', '維修'],
    downtime: ['Downtime', '停駛'],
    depreciation: ['Depreciation', '折舊'],
    finance: ['Finance', '財務'],
    insurance: ['Insurance', '保險'],
    infrastructure: ['Infrastructure', '基礎設施'],
    riskAdjustment: ['Risk Adjustment', '風險調整']
  };

  const years = [1, 2, 3, 4, 5];
  const chart = {
    left: 88,
    right: 848,
    top: 86,
    bottom: 444,
    barWidth: 62
  };

  const baseBands = {
    acquisition: [42, 2, 2, 2, 2],
    energy: [20, 21, 22, 23, 24],
    maintenance: [10, 12, 14, 16, 18],
    downtime: [7, 8, 9, 10, 11],
    depreciation: [18, 18, 17, 16, 15],
    finance: [7, 7, 6, 6, 5],
    insurance: [5, 5, 5, 5, 5],
    infrastructure: [10, 5, 2, 1, 1],
    riskAdjustment: [5, 6, 7, 8, 9]
  };

  const el = {
    scenarioGrid: document.querySelector('#scenarioGrid'),
    sliderStack: document.querySelector('#sliderStack'),
    barLayer: document.querySelector('#barLayer'),
    lineLayer: document.querySelector('#lineLayer'),
    gridLayer: document.querySelector('#gridLayer'),
    labelLayer: document.querySelector('#labelLayer'),
    legendLayer: document.querySelector('#legendLayer'),
    tooltip: document.querySelector('#chartTooltip'),
    stateBadge: document.querySelector('#stateBadge'),
    deltaPill: document.querySelector('#deltaPill'),
    confidenceLabel: document.querySelector('#confidenceLabel'),
    confidenceBar: document.querySelector('#confidenceBar'),
    baseIndex: document.querySelector('#baseIndex'),
    tcoIndex: document.querySelector('#tcoIndex'),
    mainDriver: document.querySelector('#mainDriver'),
    reviewLevel: document.querySelector('#reviewLevel'),
    accessibleSummary: document.querySelector('#accessibleSummary')
  };

  const svgNS = 'http://www.w3.org/2000/svg';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function createSvg(tag, attrs = {}) {
    const node = document.createElementNS(svgNS, tag);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    return node;
  }

  function costData(values = state.values) {
    const mult = {
      acquisition: 1,
      energy: [0.86, 1, 1.25][values.energyPrice] * [0.86, 1, 1.22][values.annualMileage],
      maintenance: [0.9, 1, 1.16][values.annualMileage] * [1.08, 1, 0.95][values.serviceReadiness],
      downtime: [0.8, 1, 1.36][values.downtimeRisk] * [1.25, 1, 0.82][values.serviceReadiness] * [0.92, 1, 1.12][values.annualMileage],
      depreciation: [1.18, 1, 0.88][values.residualValue],
      finance: [1.03, 1, 0.98][values.residualValue],
      insurance: 1,
      infrastructure: [1.18, 1, 0.92][values.serviceReadiness],
      riskAdjustment: [0.85, 1, 1.42][values.downtimeRisk] * [1.28, 1, 0.76][values.serviceReadiness] * [1.12, 1, 0.92][values.residualValue]
    };

    const bands = Object.fromEntries(Object.keys(baseBands).map(key => [
      key,
      baseBands[key].map((value, index) => Math.max(0, value * mult[key] * (1 + index * 0.006)))
    ]));

    const yearlyTotals = years.map((_, i) => Object.keys(bands).reduce((sum, key) => sum + bands[key][i], 0));
    const cumulative = yearlyTotals.reduce((arr, value) => {
      arr.push((arr[arr.length - 1] || 0) + value);
      return arr;
    }, []);
    return { bands, yearlyTotals, cumulative, fiveYear: cumulative[cumulative.length - 1] };
  }

  const baseFiveYear = costData({ annualMileage: 1, energyPrice: 1, downtimeRisk: 1, serviceReadiness: 1, residualValue: 1 }).fiveYear;

  function confidence(values = state.values) {
    let score = 92;
    if (values.energyPrice === 2) score -= 8;
    if (values.downtimeRisk === 2) score -= 14;
    if (values.serviceReadiness === 0) score -= 15;
    if (values.residualValue === 0) score -= 8;
    if (values.annualMileage === 2) score -= 5;
    if (values.downtimeRisk === 0) score += 3;
    if (values.serviceReadiness === 2) score += 4;
    return Math.max(28, Math.min(96, score));
  }

  function status(values = state.values) {
    const score = confidence(values);
    const highRiskCount = [
      values.energyPrice === 2,
      values.downtimeRisk === 2,
      values.serviceReadiness === 0,
      values.residualValue === 0,
      values.annualMileage === 2
    ].filter(Boolean).length;

    if ((values.downtimeRisk === 2 && values.serviceReadiness === 0 && score <= 55) || highRiskCount >= 4) {
      return { kind: 'review', label: 'Human Review Required / 需人工覆核', review: 'Human Review / 人工覆核' };
    }
    if (score < 58) return { kind: 'warning', label: 'Evidence Gap / 證據缺口', review: 'Review / 覆核' };
    if (values.energyPrice === 2 || values.downtimeRisk === 2 || values.serviceReadiness === 0 || highRiskCount >= 2) {
      return { kind: 'warning', label: 'Review Assumptions / 檢視假設', review: 'Sensitivity Check / 敏感度檢查' };
    }
    return { kind: 'stable', label: 'Stable Scenario / 穩定情境', review: 'Normal / 一般' };
  }

  function xForYear(index) {
    const usable = chart.right - chart.left;
    return chart.left + usable * (index / (years.length - 1));
  }

  function yScale(value, max) {
    return chart.bottom - (value / max) * (chart.bottom - chart.top);
  }

  function formatOption(control) {
    const opt = control.options[state.values[control.key]];
    return `${opt[0]} / ${opt[1]}`;
  }

  function renderScenarios() {
    el.scenarioGrid.innerHTML = '';
    Object.entries(scenarios).forEach(([key, scenario]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `scenario-card${state.scenario === key ? ' is-selected' : ''}`;
      btn.dataset.scenario = key;
      btn.setAttribute('role', 'listitem');
      btn.setAttribute('aria-pressed', state.scenario === key ? 'true' : 'false');
      btn.innerHTML = `<strong>${scenario.en}</strong><span>${scenario.zh} · ${scenario.hint}</span>`;
      btn.addEventListener('click', () => {
        state.scenario = key;
        state.values = { ...scenario.values };
        state.changedAt = Date.now();
        syncInputs();
        updateAll(true);
      });
      el.scenarioGrid.appendChild(btn);
    });
  }

  function renderControls() {
    el.sliderStack.innerHTML = '';
    controls.forEach(control => {
      const wrap = document.createElement('div');
      wrap.className = 'slider-control';
      wrap.innerHTML = `
        <div class="slider-head">
          <label for="${control.key}">${control.en} / ${control.zh}</label>
          <span class="slider-value" id="${control.key}Value">${formatOption(control)}</span>
        </div>
        <input id="${control.key}" type="range" min="0" max="2" step="1" value="${state.values[control.key]}" aria-valuetext="${formatOption(control)}" />
        <div class="range-labels" aria-hidden="true">
          ${control.options.map(option => `<span>${option[0]}<br>${option[1]}</span>`).join('')}
        </div>`;
      const input = wrap.querySelector('input');
      input.addEventListener('input', () => {
        state.values[control.key] = Number(input.value);
        state.scenario = 'custom';
        state.changedAt = Date.now();
        input.setAttribute('aria-valuetext', formatOption(control));
        updateAll(true);
      });
      el.sliderStack.appendChild(wrap);
    });
  }

  function syncInputs() {
    controls.forEach(control => {
      const input = document.querySelector(`#${control.key}`);
      if (input) {
        input.value = state.values[control.key];
        input.setAttribute('aria-valuetext', formatOption(control));
      }
    });
  }

  function renderGrid(maxYearly, maxCum) {
    el.gridLayer.innerHTML = '';
    const gridSteps = 5;
    for (let i = 0; i <= gridSteps; i += 1) {
      const y = chart.top + ((chart.bottom - chart.top) / gridSteps) * i;
      el.gridLayer.appendChild(createSvg('line', { class: 'grid-line', x1: chart.left - 36, y1: y, x2: chart.right + 22, y2: y }));
      el.gridLayer.appendChild(createSvg('text', { class: 'grid-label', x: 34, y: y + 4 },));
      el.gridLayer.lastChild.textContent = Math.round(maxYearly - (maxYearly / gridSteps) * i);
    }
    el.gridLayer.appendChild(createSvg('text', { class: 'axis-label', x: chart.left - 34, y: 62 }));
    el.gridLayer.lastChild.textContent = 'Year Cost / 年度成本';
    el.gridLayer.appendChild(createSvg('text', { class: 'axis-label', x: chart.right - 108, y: 62 }));
    el.gridLayer.lastChild.textContent = 'Cumulative / 累計';

    years.forEach((year, i) => {
      const x = xForYear(i);
      el.gridLayer.appendChild(createSvg('text', { class: 'year-label', x, y: chart.bottom + 36, 'text-anchor': 'middle' }));
      el.gridLayer.lastChild.textContent = `Year ${year}`;
      el.gridLayer.appendChild(createSvg('text', { class: 'year-label-cn', x, y: chart.bottom + 53, 'text-anchor': 'middle' }));
      el.gridLayer.lastChild.textContent = `第${['一','二','三','四','五'][i]}年`;
    });
  }

  function renderLabels(currentStatus) {
    el.labelLayer.innerHTML = '';
    const badge = createSvg('g', { transform: 'translate(88 34)' });
    badge.appendChild(createSvg('rect', { class: 'visual-badge', x: 0, y: 0, width: 270, height: 36, rx: 18 }));
    const text = createSvg('text', { class: 'visual-badge-text', x: 16, y: 23 });
    text.textContent = currentStatus.label;
    badge.appendChild(text);
    el.labelLayer.appendChild(badge);

    const vehicle = createSvg('g', { transform: 'translate(674 492)', opacity: '0.78', 'aria-hidden': 'true' });
    vehicle.appendChild(createSvg('path', { class: 'vehicle-line', d: 'M10 28 L38 28 L50 10 L104 10 L126 28 L170 28 M52 10 L62 28 M98 10 L108 28' }));
    vehicle.appendChild(createSvg('circle', { class: 'vehicle-wheel', cx: 48, cy: 31, r: 10 }));
    vehicle.appendChild(createSvg('circle', { class: 'vehicle-wheel', cx: 132, cy: 31, r: 10 }));
    el.labelLayer.appendChild(vehicle);
  }

  function renderLegend() {
    el.legendLayer.innerHTML = '';
    const keys = Object.keys(driverLabels);
    keys.forEach((key, index) => {
      const col = index % 3;
      const row = Math.floor(index / 3);
      const x = 88 + col * 202;
      const y = 486 + row * 26;
      const g = createSvg('g', { transform: `translate(${x} ${y})` });
      g.appendChild(createSvg('rect', { x: 0, y: 0, width: 13, height: 13, rx: 4, fill: colors[key] }));
      const en = createSvg('text', { class: 'legend-text', x: 19, y: 10 });
      en.textContent = driverLabels[key][0];
      g.appendChild(en);
      const zh = createSvg('text', { class: 'legend-cn', x: 118, y: 10 });
      zh.textContent = driverLabels[key][1];
      g.appendChild(zh);
      el.legendLayer.appendChild(g);
    });
  }

  function updateChart(animate = false) {
    const data = costData();
    const maxYearly = Math.max(...data.yearlyTotals) * 1.18;
    const maxCum = Math.max(...data.cumulative) * 1.08;
    const currentStatus = status();

    renderGrid(maxYearly, maxCum);
    renderLabels(currentStatus);
    renderLegend();

    el.barLayer.innerHTML = '';
    years.forEach((year, yearIndex) => {
      let yCursor = chart.bottom;
      Object.keys(driverLabels).forEach(driver => {
        const value = data.bands[driver][yearIndex];
        const height = (value / maxYearly) * (chart.bottom - chart.top);
        yCursor -= height;
        const x = xForYear(yearIndex) - chart.barWidth / 2;
        const rect = createSvg('rect', {
          class: 'cost-segment',
          x, y: yCursor, width: chart.barWidth, height: Math.max(1, height), rx: 8,
          fill: colors[driver], tabindex: '0',
          'data-driver': driver,
          'data-year': year,
          'data-value': value.toFixed(1),
          'aria-label': `${driverLabels[driver][0]} ${driverLabels[driver][1]}, Year ${year}, index ${value.toFixed(1)}`
        });
        rect.addEventListener('pointermove', showTooltip);
        rect.addEventListener('pointerleave', hideTooltip);
        rect.addEventListener('focus', showTooltip);
        rect.addEventListener('blur', hideTooltip);
        el.barLayer.appendChild(rect);
      });
    });

    el.lineLayer.innerHTML = '';
    const points = data.cumulative.map((value, index) => [xForYear(index), yScale(value, maxCum)]);
    const d = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point[0].toFixed(1)} ${point[1].toFixed(1)}`).join(' ');
    const path = createSvg('path', { class: `cumulative-line${animate && !reducedMotion ? ' line-change' : ''}`, d, pathLength: 1000 });
    if (animate && !reducedMotion) path.style.strokeDasharray = '1000';
    el.lineLayer.appendChild(path);

    points.forEach(([x, y], index) => {
      el.lineLayer.appendChild(createSvg('circle', { class: 'point', cx: x, cy: y, r: index === points.length - 1 ? 6.5 : 5.5 }));
    });
    const dotPoint = points[(Math.floor(Date.now() / 2300)) % points.length] || points[points.length - 1];
    el.lineLayer.appendChild(createSvg('circle', { class: 'moving-dot', cx: dotPoint[0], cy: dotPoint[1], r: 7 }));

    return data;
  }

  function showTooltip(event) {
    const target = event.currentTarget;
    const driver = target.dataset.driver;
    const rect = document.querySelector('.svg-wrap').getBoundingClientRect();
    const sourceEvent = event.pointerType ? event : null;
    const x = sourceEvent ? event.clientX - rect.left : rect.width * 0.54;
    const y = sourceEvent ? event.clientY - rect.top : rect.height * 0.3;
    el.tooltip.innerHTML = `
      <strong>${driverLabels[driver][0]} / ${driverLabels[driver][1]}</strong>
      Cost Driver / 成本因子<br>
      Assumption / 假設: ${target.dataset.value} Index<br>
      Impact / 影響: Year ${target.dataset.year} / 第${['一','二','三','四','五'][Number(target.dataset.year) - 1]}年
    `;
    el.tooltip.hidden = false;
    el.tooltip.style.left = `${Math.min(rect.width - 270, Math.max(10, x + 14))}px`;
    el.tooltip.style.top = `${Math.min(rect.height - 116, Math.max(10, y + 14))}px`;
  }

  function hideTooltip() {
    el.tooltip.hidden = true;
  }

  function updateMetrics(data) {
    const score = confidence();
    const currentStatus = status();
    const index = Math.round((data.fiveYear / baseFiveYear) * 100);
    const change = ((index - 100)).toFixed(1);
    const totalsByDriver = Object.keys(driverLabels).map(key => [key, data.bands[key].reduce((a, b) => a + b, 0)]);
    totalsByDriver.sort((a, b) => b[1] - a[1]);
    const main = totalsByDriver[0][0];

    el.stateBadge.className = `module-status ${currentStatus.kind === 'stable' ? '' : currentStatus.kind}`.trim();
    el.stateBadge.querySelector('.status-text').textContent = currentStatus.label;
    el.deltaPill.textContent = `TCO Change / 總成本變化 ${change}%`;
    el.baseIndex.textContent = '100';
    el.tcoIndex.textContent = String(index);
    el.mainDriver.textContent = `${driverLabels[main][0]} / ${driverLabels[main][1]}`;
    el.reviewLevel.textContent = currentStatus.review;

    const confidenceLevel = score >= 78 ? 'High / 高' : score >= 58 ? 'Medium / 中' : 'Low / 低';
    el.confidenceLabel.textContent = `${confidenceLevel} · ${score}`;
    el.confidenceBar.style.setProperty('--confidence', `${score}%`);

    const scenarioLabel = scenarios[state.scenario] ? `${scenarios[state.scenario].en} / ${scenarios[state.scenario].zh}` : 'Custom Scenario / 自訂情境';
    el.accessibleSummary.textContent = `${scenarioLabel}: Five Year TCO Index / 五年成本指數 ${index}. Main Driver / 主要因子 ${driverLabels[main][0]} / ${driverLabels[main][1]}. Evidence Confidence / 證據信心 ${confidenceLevel}. ${currentStatus.label}. Sample assumptions for portfolio demonstration only / 作品集示範用假設值.`;
  }

  function updateControlLabels() {
    controls.forEach(control => {
      const label = document.querySelector(`#${control.key}Value`);
      const input = document.querySelector(`#${control.key}`);
      if (label) label.textContent = formatOption(control);
      if (input) input.setAttribute('aria-valuetext', formatOption(control));
    });
  }

  function updateScenarioCards() {
    document.querySelectorAll('.scenario-card').forEach(btn => {
      const selected = btn.dataset.scenario === state.scenario;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
  }

  function updateAll(animate = false) {
    updateControlLabels();
    updateScenarioCards();
    const data = updateChart(animate);
    updateMetrics(data);
  }

  function initLanguage() {
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const lang = btn.dataset.lang;
        document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : lang;
        document.querySelectorAll('.lang-btn').forEach(item => {
          const active = item === btn;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        document.querySelectorAll('[data-i18n]').forEach(node => {
          const key = node.dataset.i18n;
          if (i18n[lang][key]) node.textContent = i18n[lang][key];
        });
      });
    });
  }

  function init() {
    renderScenarios();
    renderControls();
    initLanguage();
    updateAll(false);
    window.addEventListener('resize', () => updateAll(false));
  }

  init();
})();
