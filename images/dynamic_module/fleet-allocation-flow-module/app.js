(() => {
  "use strict";

  const MODULE_ID = "fleet-allocation-flow";
  const moduleEl = document.querySelector(`[data-module-id="${MODULE_ID}"]`);
  if (!moduleEl) return;

  const $ = (selector) => moduleEl.querySelector(selector);
  const $$ = (selector) => Array.from(moduleEl.querySelectorAll(selector));

  const labels = {
    zh: {
      eyebrow: "商用車產品企劃實驗室",
      title: "Fleet Allocation Flow｜車隊配置流",
      lede: "將顧客需求、路線型態、停駛敏感度與能源轉型條件，轉換為車隊組合、備援比例與人工覆核訊號。",
      purpose: "本模組以示意性規劃訊號支援 TCO 推論、車隊規劃、證據治理與能源轉型討論；所有數值皆為情境指標，並非市場實證數據。",
      motionPause: "暫停動畫",
      motionResume: "恢復動畫",
      controlKicker: "輸入控制",
      controlTitle: "情境假設",
      scenarioLegend: "情境卡片",
      scenarioUrbanTitle: "Urban Delivery",
      scenarioUrbanMeta: "市區配送",
      scenarioAirportTitle: "Airport Shuttle",
      scenarioAirportMeta: "機場接駁",
      scenarioAccessibleTitle: "Accessible Mobility",
      scenarioAccessibleMeta: "福祉接送",
      scenarioRegionalTitle: "Regional Logistics",
      scenarioRegionalMeta: "區域物流",
      demandLabel: "需求量 Demand Volume",
      demandHint: "低、中、高三段需求強度。",
      routeLabel: "路線複雜度 Route Complexity",
      routeHint: "簡單、混合、複雜三段路線結構。",
      downtimeLabel: "停駛敏感度 Downtime Sensitivity",
      downtimeHint: "衡量服務中斷對營運的衝擊程度。",
      currentBackupLabel: "目前備援比例 Current Backup Ratio",
      currentBackupHint: "用於比較現有備援能力與建議規劃訊號。",
      energyLegend: "能源轉型 Energy Transition",
      visualKicker: "互動式規劃流程",
      visualTitle: "從顧客需求到車隊組合與備援比例",
      summaryTitle: "無障礙文字摘要",
      stable: "穩定 Stable",
      warning: "備援不足 Insufficient Backup",
      review: "需人工覆核 Human Review Required",
      low: "Low",
      medium: "Medium",
      high: "High",
      simple: "Simple",
      mixed: "Mixed",
      complex: "Complex",
      critical: "Critical",
      summary: ({ scenarioName, demand, route, backup, currentBackup, role, energy, risk, review }) =>
        `目前情境為 ${scenarioName}。需求量為 ${demand}，路線複雜度為 ${route}。建議主力車型偏向 ${role}，能源策略為 ${energy}。建議備援比例為 ${backup}%，目前備援比例為 ${currentBackup}%。風險等級為 ${risk}。${review ? "建議進入人工覆核。" : "暫無強制人工覆核訊號。"}`
    },
    en: {
      eyebrow: "Commercial Vehicle Product Planning Lab",
      title: "Fleet Allocation Flow",
      lede: "Translate customer demand, route profile, downtime sensitivity, and energy-transition conditions into fleet mix, backup ratio, and human-review signals.",
      purpose: "This module supports TCO reasoning, fleet planning, evidence governance, and energy-transition discussion through illustrative planning signals. Values are scenario indicators, not verified market data.",
      motionPause: "Pause motion",
      motionResume: "Resume motion",
      controlKicker: "Input controls",
      controlTitle: "Scenario assumptions",
      scenarioLegend: "Scenario cards",
      scenarioUrbanTitle: "Urban Delivery",
      scenarioUrbanMeta: "市區配送",
      scenarioAirportTitle: "Airport Shuttle",
      scenarioAirportMeta: "機場接駁",
      scenarioAccessibleTitle: "Accessible Mobility",
      scenarioAccessibleMeta: "福祉接送",
      scenarioRegionalTitle: "Regional Logistics",
      scenarioRegionalMeta: "區域物流",
      demandLabel: "Demand Volume",
      demandHint: "Low, medium, or high demand intensity.",
      routeLabel: "Route Complexity",
      routeHint: "Simple, mixed, or complex route profile.",
      downtimeLabel: "Downtime Sensitivity",
      downtimeHint: "Operational tolerance for service disruption.",
      currentBackupLabel: "Current Backup Ratio",
      currentBackupHint: "Used to compare current reserve capacity with recommended planning signals.",
      energyLegend: "Energy Transition",
      visualKicker: "Animated planning flow",
      visualTitle: "Demand to fleet mix and backup ratio",
      summaryTitle: "Accessible summary",
      stable: "Stable",
      warning: "Insufficient Backup",
      review: "Human Review Required",
      low: "Low",
      medium: "Medium",
      high: "High",
      simple: "Simple",
      mixed: "Mixed",
      complex: "Complex",
      critical: "Critical",
      summary: ({ scenarioName, demand, route, backup, currentBackup, role, energy, risk, review }) =>
        `Current scenario: ${scenarioName}. Demand volume is ${demand}. Route complexity is ${route}. Recommended main fleet emphasizes ${role}. Energy strategy is ${energy}. Recommended backup ratio is ${backup}%, and current backup ratio is ${currentBackup}%. Risk level is ${risk}. ${review ? "Human review is recommended." : "Human review is not currently required."}`
    },
    ja: {
      eyebrow: "商用車プロダクト企画ラボ",
      title: "Fleet Allocation Flow｜車隊配置フロー",
      lede: "顧客需要、ルート特性、停止リスク感度、エネルギー転換条件を、車隊構成、予備率、人による確認シグナルへ変換します。",
      purpose: "本モジュールは、TCO 推論、車隊計画、エビデンスガバナンス、エネルギー転換の議論を支援するための参考シグナルです。数値は情境指標であり、検証済み市場データではありません。",
      motionPause: "動きを停止",
      motionResume: "動きを再開",
      controlKicker: "入力コントロール",
      controlTitle: "シナリオ前提",
      scenarioLegend: "シナリオカード",
      scenarioUrbanTitle: "Urban Delivery",
      scenarioUrbanMeta: "市區配送",
      scenarioAirportTitle: "Airport Shuttle",
      scenarioAirportMeta: "機場接駁",
      scenarioAccessibleTitle: "Accessible Mobility",
      scenarioAccessibleMeta: "福祉接送",
      scenarioRegionalTitle: "Regional Logistics",
      scenarioRegionalMeta: "區域物流",
      demandLabel: "Demand Volume",
      demandHint: "低、中、高の三段階で需要強度を示します。",
      routeLabel: "Route Complexity",
      routeHint: "単純、混合、複雑の三段階でルート構造を示します。",
      downtimeLabel: "Downtime Sensitivity",
      downtimeHint: "サービス停止が運用へ与える影響を示します。",
      currentBackupLabel: "Current Backup Ratio",
      currentBackupHint: "現在の予備能力と推奨計画シグナルを比較します。",
      energyLegend: "Energy Transition",
      visualKicker: "インタラクティブ計画フロー",
      visualTitle: "需要から車隊構成と予備率へ",
      summaryTitle: "アクセシブル要約",
      stable: "安定 Stable",
      warning: "予備不足 Insufficient Backup",
      review: "人による確認 Human Review Required",
      low: "Low",
      medium: "Medium",
      high: "High",
      simple: "Simple",
      mixed: "Mixed",
      complex: "Complex",
      critical: "Critical",
      summary: ({ scenarioName, demand, route, backup, currentBackup, role, energy, risk, review }) =>
        `現在のシナリオは ${scenarioName} です。需要量は ${demand}、ルート複雑度は ${route} です。主力車両は ${role} を重視し、エネルギー戦略は ${energy} です。推奨予備率は ${backup}%、現在の予備率は ${currentBackup}% です。リスク水準は ${risk} です。${review ? "人による確認を推奨します。" : "現時点で強制的な人による確認シグナルはありません。"}`
    }
  };

  const scenarioData = {
    urban: {
      name: { zh: "Urban Delivery｜市區配送", en: "Urban Delivery", ja: "Urban Delivery｜市區配送" },
      routeLabel: "市區配送 Urban Delivery",
      roleLabel: "廂型車 Van",
      roleSummary: { zh: "廂型車與 BEV ready 車輛", en: "vans and BEV ready vehicles", ja: "バンと BEV ready 車両" },
      mix: { van: 54, truck: 18, bus: 8, accessible: 10 },
      scenarioAdjustment: 0,
      continuityBias: 0,
      icon: "van"
    },
    airport: {
      name: { zh: "Airport Shuttle｜機場接駁", en: "Airport Shuttle", ja: "Airport Shuttle｜機場接駁" },
      routeLabel: "接駁服務 Shuttle",
      roleLabel: "巴士 Bus",
      roleSummary: { zh: "巴士與乘用廂型車", en: "buses and passenger vans", ja: "バスと乗用バン" },
      mix: { van: 30, truck: 8, bus: 46, accessible: 8 },
      scenarioAdjustment: 2,
      continuityBias: 1,
      icon: "bus"
    },
    accessible: {
      name: { zh: "Accessible Mobility｜福祉接送", en: "Accessible Mobility", ja: "Accessible Mobility｜福祉接送" },
      routeLabel: "福祉服務 Accessible Mobility",
      roleLabel: "福祉車 Accessible",
      roleSummary: { zh: "福祉車與高可靠度備援", en: "accessible units and high-reliability backup", ja: "福祉車両と高信頼予備" },
      mix: { van: 28, truck: 5, bus: 18, accessible: 42 },
      scenarioAdjustment: 3,
      continuityBias: 2,
      icon: "accessible"
    },
    regional: {
      name: { zh: "Regional Logistics｜區域物流", en: "Regional Logistics", ja: "Regional Logistics｜區域物流" },
      routeLabel: "長途幹線 Long Haul",
      roleLabel: "卡車 Truck",
      roleSummary: { zh: "卡車、油電與燃油平衡", en: "trucks with hybrid or diesel balance", ja: "トラックとハイブリッド、ディーゼルのバランス" },
      mix: { van: 18, truck: 58, bus: 5, accessible: 4 },
      scenarioAdjustment: 2,
      continuityBias: 1,
      icon: "truck"
    }
  };

  const energyData = {
    diesel: { label: "Diesel Priority", cn: "燃油優先", score: 0, risk: 0, mix: "燃油 Diesel Priority" },
    balanced: { label: "Balanced Transition", cn: "平衡轉型", score: 1, risk: 0, mix: "平衡轉型 Balanced Transition" },
    bev: { label: "BEV Ready", cn: "電動準備", score: 2, risk: 1, mix: "電動 BEV Ready" },
    hybrid: { label: "Hybrid First", cn: "油電優先", score: 1, risk: 0, mix: "油電 Hybrid First" },
    fcev: { label: "FCEV Pilot", cn: "氫能試點", score: 2, risk: 1, mix: "氫能 FCEV Pilot" }
  };

  const state = {
    lang: "zh",
    scenario: "urban",
    energy: "balanced",
    demand: 1,
    route: 1,
    downtime: 1,
    currentBackup: 14,
    motionPaused: window.matchMedia("(prefers-reduced-motion: reduce)").matches
  };

  const els = {
    langButtons: $$('[data-lang]'),
    scenarioButtons: $$('.faf-scenario'),
    energyButtons: $$('.faf-energy-btn'),
    motion: $('#faf-motion-toggle'),
    demand: $('#faf-demand'),
    route: $('#faf-route'),
    downtime: $('#faf-downtime'),
    currentBackup: $('#faf-current-backup'),
    demandOutput: $('#faf-demand-output'),
    routeOutput: $('#faf-route-output'),
    downtimeOutput: $('#faf-downtime-output'),
    currentBackupOutput: $('#faf-current-backup-output'),
    status: $('#faf-status-pill'),
    summary: $('#faf-summary'),
    gauge: $('#faf-gauge-value'),
    gaugeNumber: $('#faf-gauge-number'),
    riskMetric: $('#faf-risk-metric'),
    continuityMetric: $('#faf-continuity-metric'),
    reviewMetric: $('#faf-review-metric'),
    demandMetric: $('#faf-demand-metric'),
    peakMetric: $('#faf-peak-metric'),
    loadMetric: $('#faf-load-metric'),
    routeMetric: $('#faf-route-metric'),
    roleMetric: $('#faf-role-metric'),
    recMain: $('#faf-rec-main'),
    recEnergy: $('#faf-rec-energy'),
    recBackup: $('#faf-rec-backup'),
    bars: {
      van: $('#faf-bar-van'),
      truck: $('#faf-bar-truck'),
      bus: $('#faf-bar-bus'),
      accessible: $('#faf-bar-accessible')
    },
    flows: [$('#faf-flow-1'), $('#faf-flow-2'), $('#faf-flow-3'), $('#faf-flow-4'), $('#faf-flow-5')],
    tooltip: $('#faf-tooltip'),
    tooltipCn: $('#faf-tooltip-cn'),
    tooltipEn: $('#faf-tooltip-en'),
    vehicleIcon: $('#faf-vehicle-icon')
  };

  const valueWords = {
    demand: ["low", "medium", "high"],
    route: ["simple", "mixed", "complex"],
    downtime: ["low", "medium", "critical"]
  };

  function setLanguage(lang) {
    state.lang = lang;
    document.documentElement.lang = lang === "zh" ? "zh-Hant" : lang === "ja" ? "ja" : "en";
    els.langButtons.forEach((button) => {
      const active = button.dataset.lang === lang;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    $$('[data-i18n]').forEach((node) => {
      const key = node.dataset.i18n;
      if (labels[lang][key]) node.textContent = labels[lang][key];
    });
    els.motion.textContent = labels[lang][state.motionPaused ? "motionResume" : "motionPause"];
    update();
  }

  function compute() {
    const scenario = scenarioData[state.scenario];
    const energy = energyData[state.energy];
    const backup = clamp(
      Math.round(8 + state.demand * 3 + state.route * 2 + state.downtime * 4 + energy.score * 2 + scenario.scenarioAdjustment),
      8,
      30
    );
    const demandHigh = state.demand === 2;
    const routeComplex = state.route === 2;
    const insufficient = demandHigh && routeComplex && state.currentBackup < backup;
    const review = demandHigh || state.downtime === 2 || energy.risk === 1 || routeComplex || backup > 22;
    const riskScore = clamp(state.demand + state.route + state.downtime + energy.risk + scenario.continuityBias + (insufficient ? 2 : 0), 0, 9);
    const riskLevel = riskScore >= 7 ? "High" : riskScore >= 4 ? "Medium" : "Low";
    const continuity = insufficient ? "At Risk" : state.currentBackup >= backup ? "Protected" : "Monitor";

    return { scenario, energy, backup, insufficient, review, riskLevel, continuity };
  }

  function update() {
    const result = compute();
    const lang = labels[state.lang];

    els.demandOutput.textContent = lang[valueWords.demand[state.demand]];
    els.routeOutput.textContent = lang[valueWords.route[state.route]];
    els.downtimeOutput.textContent = lang[valueWords.downtime[state.downtime]];
    els.currentBackupOutput.textContent = `${state.currentBackup}%`;

    const statusType = result.insufficient ? "warning" : result.review ? "review" : "stable";
    moduleEl.classList.toggle("is-warning", result.insufficient);
    moduleEl.classList.toggle("is-review", !result.insufficient && result.review);
    els.status.className = `faf-status-pill is-${statusType}`;
    els.status.textContent = lang[statusType];

    const gaugeProgress = clamp(result.backup / 30 * 100, 0, 100);
    els.gauge.style.strokeDashoffset = String(100 - gaugeProgress);
    els.gaugeNumber.textContent = `${result.backup}%`;

    els.demandMetric.textContent = `每日趟次 Daily Trips: ${lang[valueWords.demand[state.demand]]}`;
    els.peakMetric.textContent = `尖峰需求 Peak Demand: ${state.demand === 2 ? "High" : state.demand === 1 ? "Medium" : "Low"}`;
    els.loadMetric.textContent = `載重 Load: ${state.scenario === "regional" ? "Heavy" : state.scenario === "airport" ? "Passenger" : "Mixed"}`;
    els.routeMetric.textContent = result.scenario.routeLabel;
    els.roleMetric.textContent = result.scenario.roleLabel;
    els.riskMetric.textContent = `風險等級 Risk: ${result.riskLevel}`;
    els.continuityMetric.textContent = `服務連續性 Service: ${result.continuity}`;
    els.reviewMetric.textContent = result.review ? "人工覆核 Human Review: Yes" : "人工覆核 Human Review: No";

    els.recMain.textContent = `主力車 Main Fleet: ${result.scenario.roleLabel}`;
    els.recEnergy.textContent = `能源組合 Energy Mix: ${result.energy.mix}`;
    els.recBackup.textContent = `備援車 Backup Units: ${state.currentBackup}% → ${result.backup}%`;

    updateBars(result.scenario.mix, state.demand);
    updateFlowIntensity(result.backup, result.insufficient);
    updateVehicleIcon(result.scenario.icon);

    els.summary.textContent = lang.summary({
      scenarioName: result.scenario.name[state.lang],
      demand: lang[valueWords.demand[state.demand]],
      route: lang[valueWords.route[state.route]],
      backup: result.backup,
      currentBackup: state.currentBackup,
      role: result.scenario.roleSummary[state.lang],
      energy: result.energy.label,
      risk: result.riskLevel,
      review: result.review
    });
  }

  function updateBars(mix, demand) {
    const demandBoost = demand * 4;
    const values = {
      van: clamp(mix.van + (state.scenario === "urban" ? demandBoost : 0), 4, 90),
      truck: clamp(mix.truck + (state.scenario === "regional" ? demandBoost : 0), 4, 90),
      bus: clamp(mix.bus + (state.scenario === "airport" ? demandBoost : 0), 4, 90),
      accessible: clamp(mix.accessible + (state.scenario === "accessible" ? demandBoost : 0), 4, 90)
    };
    Object.entries(values).forEach(([key, val]) => {
      els.bars[key].setAttribute("width", String(val / 100 * 190));
    });
  }

  function updateFlowIntensity(backup, insufficient) {
    const base = 5 + state.demand * 2 + state.route;
    els.flows.forEach((flow, index) => {
      const extra = index < 3 ? base : Math.max(4, backup / 4);
      flow.style.strokeWidth = String(index < 3 ? extra : extra * 0.72);
      flow.style.opacity = String(insufficient ? 0.92 : index < 3 ? 0.82 : 0.58);
    });
  }

  function updateVehicleIcon(type) {
    const svg = {
      van: '<rect x="0" y="22" width="94" height="38" rx="8" class="faf-vehicle-body" /><rect x="14" y="8" width="48" height="24" rx="6" class="faf-vehicle-cabin" /><circle cx="22" cy="64" r="9" class="faf-wheel" /><circle cx="78" cy="64" r="9" class="faf-wheel" />',
      truck: '<rect x="0" y="26" width="54" height="34" rx="7" class="faf-vehicle-cabin" /><rect x="54" y="18" width="80" height="42" rx="6" class="faf-vehicle-body" /><circle cx="24" cy="66" r="9" class="faf-wheel" /><circle cx="102" cy="66" r="9" class="faf-wheel" />',
      bus: '<rect x="0" y="14" width="132" height="50" rx="10" class="faf-vehicle-body" /><rect x="14" y="24" width="18" height="16" rx="3" class="faf-vehicle-cabin" /><rect x="42" y="24" width="18" height="16" rx="3" class="faf-vehicle-cabin" /><rect x="70" y="24" width="18" height="16" rx="3" class="faf-vehicle-cabin" /><circle cx="28" cy="68" r="9" class="faf-wheel" /><circle cx="106" cy="68" r="9" class="faf-wheel" />',
      accessible: '<rect x="0" y="20" width="104" height="40" rx="8" class="faf-vehicle-body" /><rect x="14" y="8" width="44" height="26" rx="6" class="faf-vehicle-cabin" /><path d="M72 32 h18 m-9 -9 v18" stroke="#fffaf0" stroke-width="5" stroke-linecap="round" /><circle cx="24" cy="64" r="9" class="faf-wheel" /><circle cx="82" cy="64" r="9" class="faf-wheel" />'
    };
    els.vehicleIcon.innerHTML = svg[type] || svg.van;
  }

  function handleInputChange() {
    state.demand = Number(els.demand.value);
    state.route = Number(els.route.value);
    state.downtime = Number(els.downtime.value);
    state.currentBackup = Number(els.currentBackup.value);
    moduleEl.classList.add("is-input-changing");
    window.clearTimeout(handleInputChange.timer);
    handleInputChange.timer = window.setTimeout(() => moduleEl.classList.remove("is-input-changing"), 380);
    update();
  }

  function selectScenario(next) {
    state.scenario = next;
    els.scenarioButtons.forEach((button) => {
      const active = button.dataset.scenario === next;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    update();
  }

  function selectEnergy(next) {
    state.energy = next;
    els.energyButtons.forEach((button) => {
      const active = button.dataset.energy === next;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    update();
  }

  function toggleMotion() {
    state.motionPaused = !state.motionPaused;
    moduleEl.classList.toggle("is-motion-paused", state.motionPaused);
    els.motion.setAttribute("aria-pressed", String(state.motionPaused));
    els.motion.textContent = labels[state.lang][state.motionPaused ? "motionResume" : "motionPause"];
  }

  function setupTooltip() {
    const interactiveNodes = $$('.faf-node, .faf-recommendation');
    interactiveNodes.forEach((node) => {
      const show = () => showTooltip(node);
      const hide = () => els.tooltip.classList.remove("is-visible");
      node.addEventListener("mouseenter", show);
      node.addEventListener("focus", show);
      node.addEventListener("mouseleave", hide);
      node.addEventListener("blur", hide);
    });
  }

  function showTooltip(node) {
    const content = node.dataset.tooltip || "";
    const [cn, en] = content.split("｜");
    els.tooltipCn.textContent = cn || "規劃訊號已更新";
    els.tooltipEn.textContent = en || "Planning signal updated";

    const tooltipPositions = {
      demand: [72, 282],
      route: [300, 282],
      role: [534, 282],
      mix: [750, 344],
      backup: [704, 596]
    };
    const key = node.dataset.node || "backup";
    const fallback = node.classList.contains("faf-recommendation") ? [92, 604] : [704, 596];
    const [x, y] = tooltipPositions[key] || fallback;
    els.tooltip.style.transform = `translate(${x}px, ${y}px)`;
    els.tooltip.classList.add("is-visible");
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  els.langButtons.forEach((button) => button.addEventListener("click", () => setLanguage(button.dataset.lang)));
  els.scenarioButtons.forEach((button) => button.addEventListener("click", () => selectScenario(button.dataset.scenario)));
  els.energyButtons.forEach((button) => button.addEventListener("click", () => selectEnergy(button.dataset.energy)));
  [els.demand, els.route, els.downtime, els.currentBackup].forEach((input) => input.addEventListener("input", handleInputChange));
  els.motion.addEventListener("click", toggleMotion);

  if (state.motionPaused) {
    moduleEl.classList.add("is-motion-paused");
    els.motion.setAttribute("aria-pressed", "true");
  }

  setupTooltip();
  setLanguage(state.lang);
})();
