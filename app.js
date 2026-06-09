(function () {
  const data = window.CVAI_DATA;
  const modules = window.CVAI_MODULES;
  const storeKey = "cvaiPortfolio02State";
  const fallbackState = {
    lang: "zh",
    theme: "theme-a",
    tco: Object.assign({}, data.simulatorDefaults),
    fleet: Object.assign({}, data.fleetDefaults),
    evidence: Object.assign({}, data.evidenceDefaults)
  };
  let state = loadState();
  normalizeState();

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(storeKey));
      return Object.assign({}, fallbackState, saved, {
        tco: Object.assign({}, fallbackState.tco, saved && saved.tco),
        fleet: Object.assign({}, fallbackState.fleet, saved && saved.fleet),
        evidence: Object.assign({}, fallbackState.evidence, saved && saved.evidence)
      });
    } catch (error) {
      return structuredCloneSafe(fallbackState);
    }
  }

  function structuredCloneSafe(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function saveState() {
    try {
      localStorage.setItem(storeKey, JSON.stringify(state));
    } catch (error) {
      // The prototype remains usable even if localStorage is unavailable.
    }
  }

  function normalizeState() {
    const validThemes = ["theme-a", "theme-b", "theme-c", "theme-d"];
    if (!data.i18n[state.lang]) state.lang = "zh";
    if (!validThemes.includes(state.theme)) state.theme = "theme-a";
    if (!data.scenarios.some((scenario) => scenario.id === state.tco.scenario)) {
      state.tco.scenario = data.simulatorDefaults.scenario;
    }
  }

  function text(key) {
    return modules.t(state.lang, key);
  }

  function localized(value) {
    if (typeof value === "string") return value;
    return value[state.lang] || value.en || value.zh || "";
  }

  function formatCurrency(value) {
    const rounded = Math.round(value);
    return new Intl.NumberFormat(state.lang === "ja" ? "ja-JP" : state.lang === "en" ? "en-US" : "zh-TW", {
      style: "currency",
      currency: "TWD",
      maximumFractionDigits: 0
    }).format(rounded);
  }

  function formatNumber(value) {
    return new Intl.NumberFormat(state.lang === "ja" ? "ja-JP" : state.lang === "en" ? "en-US" : "zh-TW").format(Math.round(value));
  }

  function formatCompactCurrency(value) {
    return `TWD ${(value / 1000000).toFixed(1)}M`;
  }

  function applyI18n() {
    document.documentElement.lang = state.lang === "zh" ? "zh-Hant" : state.lang;
    document.title = text("siteTitle");
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute("content", text("metaDescription"));
    const brand = document.querySelector(".brand");
    if (brand) brand.setAttribute("aria-label", text("siteTitle"));
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      node.textContent = text(key);
    });
    document.querySelectorAll("[data-lang-choice]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.langChoice === state.lang));
    });
    document.querySelector("[data-floating-controls]").dataset.lang = state.lang;
  }

  function applyTheme() {
    document.body.dataset.theme = state.theme;
    const controls = document.querySelector("[data-floating-controls]");
    controls.dataset.themeChoice = state.theme;
    document.querySelectorAll("button[data-theme-choice]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.themeChoice === state.theme));
    });
  }

  function renderStaticModules() {
    renderImageSlots();
    renderOverview();
    renderEnergy();
    renderIceEvDecisionLab();
    renderEducation();
    renderFleetForm();
    renderEvidenceForm();
    renderScenarioOptions();
  }

  function renderOverview() {
    const root = document.querySelector("[data-overview-grid]");
    root.innerHTML = modules.moduleText.overview.map((item) => `
      <article class="overview-card">
        <h3>${localized(item.title)}</h3>
        <p>${localized(item.body)}</p>
        <div class="tag-row">
          <span class="tag">Demo Dataset</span>
          <span class="tag">Prototype Simulation</span>
        </div>
      </article>
    `).join("");
  }

  function renderImageSlots() {
    if (!Array.isArray(data.imageAssets)) return;
    data.imageAssets.forEach((asset) => {
      const slot = document.querySelector(`[data-image-slot="${asset.id}"]`);
      if (!slot) return;
      const image = slot.querySelector("img");
      if (!image) return;
      image.src = asset.path;
      image.dataset.fallback = "./images/placeholder.svg";
      image.alt = localized(asset.alt);
    });
  }

  function renderEnergy() {
    const root = document.querySelector("[data-energy-grid]");
    root.innerHTML = modules.moduleText.energy.map((item) => `
      <article class="energy-card">
        <span class="tag">${item.key}</span>
        <h3>${localized(item.title)}</h3>
        <p>${localized(item.body)}</p>
        <div class="energy-score" aria-hidden="true"><span style="width:${item.score}%"></span></div>
        <small class="small-note">Prototype Simulation</small>
      </article>
    `).join("");
  }

  function calculateIceEvDecisionLab() {
    const dataset = data.demoFleetDataset;
    const years = Array.from({ length: dataset.horizonYears }, (_, index) => index + 1);
    return dataset.scenarios.map((scenario) => {
      const acquisitionTotal = scenario.acquisitionCost * dataset.fleetSize;
      const fuelOrElectricityTotal = scenario.fuelOrElectricityCostPerKm * dataset.annualMileageKm * dataset.fleetSize * dataset.horizonYears;
      const maintenanceTotal = scenario.maintenanceCostPerYear * dataset.fleetSize * dataset.horizonYears;
      const downtimeTotal = scenario.downtimeDaysPerYear * scenario.downtimeCostPerDay * dataset.fleetSize * dataset.horizonYears;
      const depreciationTotal = acquisitionTotal * scenario.depreciationRate;
      const carbonTotal = scenario.carbonCostPerYear * dataset.fleetSize * dataset.horizonYears;
      const resaleTotal = acquisitionTotal * scenario.resaleAssumption;
      const annualOperating = fuelOrElectricityTotal / dataset.horizonYears + maintenanceTotal / dataset.horizonYears + downtimeTotal / dataset.horizonYears + carbonTotal / dataset.horizonYears;
      const annualDepreciation = depreciationTotal / dataset.horizonYears;
      const cumulativeByYear = years.map((year) => ({
        year,
        cost: (annualOperating + annualDepreciation) * year
      }));
      const fiveYearCumulative = cumulativeByYear[cumulativeByYear.length - 1].cost;
      return {
        scenario,
        acquisitionTotal,
        fuelOrElectricityTotal,
        maintenanceTotal,
        downtimeTotal,
        depreciationTotal,
        carbonTotal,
        resaleTotal,
        fiveYearCumulative,
        cumulativeByYear
      };
    });
  }

  function renderIceEvDecisionLab() {
    const root = document.querySelector("[data-ice-ev-lab]");
    if (!root) return;
    const results = calculateIceEvDecisionLab();
    renderDecisionScenarioCards(results);
    renderDecisionMatrix(results);
    drawDecisionChart(results);
  }

  function demoValue(value) {
    return `
      <strong>${value}</strong>
      <small>${text("illustrativeDemoValue")}</small>
    `;
  }

  function renderDecisionScenarioCards(results) {
    document.querySelector("[data-decision-scenarios]").innerHTML = results.map((result) => `
      <article class="decision-card" style="--scenario-color:${result.scenario.color}">
        <span class="scenario-dot" aria-hidden="true"></span>
        <h3>${localized(result.scenario.label)}</h3>
        <p>${localized(result.scenario.summary)}</p>
        <div class="decision-value">
          <span>${text("fiveYearCumulativeCost")}</span>
          ${demoValue(formatCurrency(result.fiveYearCumulative))}
        </div>
        <div class="decision-value">
          <span>${text("resaleAssumptionField")}</span>
          ${demoValue(`${Math.round(result.scenario.resaleAssumption * 100)}%`)}
        </div>
        <p class="small-note"><strong>${text("decisionSignalLabel")}:</strong> ${localized(result.scenario.decisionSignal)}</p>
      </article>
    `).join("");
  }

  function renderDecisionMatrix(results) {
    const rows = [
      ["acquisitionCostField", (result) => formatCurrency(result.acquisitionTotal)],
      ["fuelElectricityField", (result) => formatCurrency(result.fuelOrElectricityTotal)],
      ["maintenanceField", (result) => formatCurrency(result.maintenanceTotal)],
      ["downtimeField", (result) => formatCurrency(result.downtimeTotal)],
      ["depreciationField", (result) => formatCurrency(result.depreciationTotal)],
      ["carbonCostField", (result) => formatCurrency(result.carbonTotal)],
      ["resaleAssumptionField", (result) => `${Math.round(result.scenario.resaleAssumption * 100)}%`]
    ];
    document.querySelector("[data-decision-matrix]").innerHTML = `
      <h3>${text("iceEvTitle")}</h3>
      <div class="decision-table" role="table" aria-label="Fleet TCO demo field matrix">
        <div class="decision-row decision-row-head" role="row">
          <span role="columnheader">${text("costFieldLabel")}</span>
          ${results.map((result) => `<span role="columnheader">${localized(result.scenario.label)}</span>`).join("")}
        </div>
        ${rows.map(([labelKey, getter]) => `
          <div class="decision-row" role="row">
            <span role="rowheader">${text(labelKey)}</span>
            ${results.map((result) => `<span class="matrix-value">${demoValue(getter(result))}</span>`).join("")}
          </div>
        `).join("")}
      </div>
    `;
  }

  function drawDecisionChart(results) {
    const svg = document.querySelector("[data-decision-chart]");
    if (!svg) return;
    const allValues = results.flatMap((result) => result.cumulativeByYear.map((point) => point.cost));
    const max = Math.max(...allValues);
    const min = Math.min(...allValues);
    const chart = { left: 82, right: 660, top: 42, bottom: 272, width: 578, height: 230 };
    const xFor = (year) => chart.left + ((year - 1) / (data.demoFleetDataset.horizonYears - 1)) * chart.width;
    const yFor = (value) => chart.bottom - ((value - min) / Math.max(max - min, 1)) * chart.height;
    const lines = results.map((result) => {
      const points = result.cumulativeByYear.map((point) => `${xFor(point.year)},${yFor(point.cost)}`).join(" ");
      const last = result.cumulativeByYear[result.cumulativeByYear.length - 1];
      return `
        <polyline points="${points}" fill="none" stroke="${result.scenario.color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"></polyline>
        ${result.cumulativeByYear.map((point) => `<circle cx="${xFor(point.year)}" cy="${yFor(point.cost)}" r="5" fill="${result.scenario.color}"></circle>`).join("")}
        <text x="${chart.right - 210}" y="${yFor(last.cost) - 10}" fill="${result.scenario.color}">${localized(result.scenario.label)} ${formatCompactCurrency(last.cost)} ${text("illustrativeDemoValue")}</text>
      `;
    }).join("");
    svg.innerHTML = `
      <rect x="0" y="0" width="720" height="360" rx="12" fill="rgba(255,255,255,.55)"></rect>
      <line x1="${chart.left}" y1="${chart.bottom}" x2="${chart.right}" y2="${chart.bottom}" stroke="rgba(98,113,106,.35)" stroke-width="2"></line>
      <line x1="${chart.left}" y1="${chart.top}" x2="${chart.left}" y2="${chart.bottom}" stroke="rgba(98,113,106,.35)" stroke-width="2"></line>
      <text x="${chart.left}" y="315">Year one to year five: ${text("illustrativeDemoValue")}</text>
      ${lines}
    `;
  }

  function renderEducation() {
    const root = document.querySelector("[data-education-grid]");
    root.innerHTML = modules.moduleText.education.map((item) => `
      <article class="education-card">
        <h3>${localized(item.title)}</h3>
        <p>${localized(item.body)}</p>
        <span class="tag">Human Review Required</span>
      </article>
    `).join("");
  }

  function renderScenarioOptions() {
    const select = document.querySelector("#scenario");
    select.innerHTML = data.scenarios.map((scenario) => `
      <option value="${scenario.id}">${localized(scenario.label)}</option>
    `).join("");
    select.value = state.tco.scenario;
  }

  function renderFleetForm() {
    const controls = [
      ["primary", { zh: "主力車", en: "Primary vehicles", ja: "主力車" }],
      ["backup", { zh: "備援車", en: "Backup vehicles", ja: "予備車" }],
      ["highMileage", { zh: "高里程車", en: "High-mileage vehicles", ja: "高走行車" }],
      ["urban", { zh: "城配車", en: "Urban delivery", ja: "都市配送車" }]
    ];
    document.querySelector("[data-fleet-form]").innerHTML = controls.map(([key, label]) => `
      <div class="form-row">
        <label for="fleet-${key}">${localized(label)}</label>
        <input id="fleet-${key}" name="${key}" type="range" min="0" max="70" step="1" value="${state.fleet[key]}">
        <output for="fleet-${key}" data-fleet-output="${key}">${state.fleet[key]}%</output>
      </div>
    `).join("");
  }

  function renderEvidenceForm() {
    const controls = [
      ["publicStats", { zh: "官方公開資料", en: "Public statistics", ja: "公開統計" }],
      ["industryReports", { zh: "產業報告", en: "Industry reports", ja: "業界レポート" }],
      ["news", { zh: "新聞與公告", en: "News and announcements", ja: "ニュース・公告" }],
      ["dealerFeedback", { zh: "經銷商回饋", en: "Dealer feedback", ja: "販売店フィードバック" }],
      ["customerInterview", { zh: "客戶訪談", en: "Customer interviews", ja: "顧客ヒアリング" }],
      ["forumSignals", { zh: "社群與論壇訊號", en: "Forum signals", ja: "フォーラム信号" }],
      ["demoAssumptions", { zh: "Demo assumptions", en: "Demo assumptions", ja: "Demo assumptions" }]
    ];
    document.querySelector("[data-evidence-form]").innerHTML = controls.map(([key, label]) => `
      <div class="form-row">
        <label for="evidence-${key}">${localized(label)}</label>
        <input id="evidence-${key}" name="${key}" type="range" min="0" max="40" step="1" value="${state.evidence[key]}">
        <output for="evidence-${key}" data-evidence-output="${key}">${state.evidence[key]}%</output>
      </div>
    `).join("");
  }

  function bindEvents() {
    document.querySelectorAll("[data-lang-choice]").forEach((button) => {
      button.addEventListener("click", () => {
        state.lang = button.dataset.langChoice;
        saveState();
        rerenderAll();
      });
    });

    document.querySelectorAll("button[data-theme-choice]").forEach((button) => {
      button.addEventListener("click", () => {
        state.theme = button.dataset.themeChoice;
        applyTheme();
        saveState();
      });
    });

    document.querySelector("[data-nav-toggle]").addEventListener("click", (event) => {
      const nav = document.querySelector("[data-site-nav]");
      const open = nav.dataset.open !== "true";
      nav.dataset.open = String(open);
      event.currentTarget.setAttribute("aria-expanded", String(open));
    });

    document.querySelector("[data-floating-toc-toggle]").addEventListener("click", toggleToc);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeToc();
    });


    document.querySelector("[data-reset-tco]").addEventListener("click", () => {
      state.tco = Object.assign({}, data.simulatorDefaults);
      syncTcoInputs();
      updateTco();
      saveState();
    });

    document.querySelector("[data-tco-form]").addEventListener("input", (event) => {
      const target = event.target;
      if (!target.name) return;
      state.tco[target.name] = target.name === "scenario" ? target.value : Number(target.value);
      updateTco();
      saveState();
    });

    document.querySelector("[data-fleet-form]").addEventListener("input", (event) => {
      if (!event.target.name) return;
      state.fleet[event.target.name] = Number(event.target.value);
      updateFleet();
      saveState();
    });

    document.querySelector("[data-evidence-form]").addEventListener("input", (event) => {
      if (!event.target.name) return;
      state.evidence[event.target.name] = Number(event.target.value);
      updateEvidence();
      saveState();
    });

    document.querySelectorAll("img[data-fallback]").forEach((image) => {
      image.addEventListener("error", () => {
        if (image.src.endsWith(image.dataset.fallback.replace("./", ""))) return;
        image.src = image.dataset.fallback;
      });
    });
  }

  function toggleToc() {
    const toc = document.querySelector("[data-floating-toc]");
    const toggle = document.querySelector("[data-floating-toc-toggle]");
    const expanded = toc.dataset.state !== "expanded";
    toc.dataset.state = expanded ? "expanded" : "collapsed";
    toggle.dataset.state = expanded ? "expanded" : "collapsed";
    toggle.setAttribute("aria-expanded", String(expanded));
  }

  function closeToc() {
    const toc = document.querySelector("[data-floating-toc]");
    const toggle = document.querySelector("[data-floating-toc-toggle]");
    toc.dataset.state = "collapsed";
    toggle.dataset.state = "collapsed";
    toggle.setAttribute("aria-expanded", "false");
  }

  function syncTcoInputs() {
    const form = document.querySelector("[data-tco-form]");
    Object.entries(state.tco).forEach(([key, value]) => {
      const input = form.elements[key];
      if (input) input.value = value;
    });
  }

  function syncTcoOutputs() {
    const outputMap = {
      vehicleCount: `${formatNumber(state.tco.vehicleCount)}`,
      annualMileage: `${formatNumber(state.tco.annualMileage)} km`,
      energyPrice: `${formatCurrency(state.tco.energyPrice)} / unit`,
      maintenanceCost: `${formatCurrency(state.tco.maintenanceCost)}`,
      downtimeDays: `${formatNumber(state.tco.downtimeDays)} days`,
      backupRatio: `${formatNumber(state.tco.backupRatio)}%`
    };
    Object.entries(outputMap).forEach(([key, value]) => {
      const output = document.querySelector(`[data-output="${key}"]`);
      if (output) output.textContent = value;
    });
  }

  function calculateTco() {
    const scenario = data.scenarios.find((item) => item.id === state.tco.scenario) || data.scenarios[0];
    const count = state.tco.vehicleCount;
    const baseVehiclePrice = 2600000;
    const downtimeDailyCost = 18000;
    const insuranceTaxAnnual = 36000;
    const energyUsePerKm = 0.26;
    const acquisition = baseVehiclePrice * scenario.acquisitionFactor * count;
    const energy = state.tco.annualMileage * energyUsePerKm * state.tco.energyPrice * scenario.energyFactor * count * 5;
    const maintenance = state.tco.maintenanceCost * scenario.maintenanceFactor * count * 5;
    const downtime = state.tco.downtimeDays * downtimeDailyCost * count * 5;
    const backup = acquisition * (state.tco.backupRatio / 100) * 0.72;
    const infrastructure = acquisition * scenario.infrastructureFactor;
    const insurance = insuranceTaxAnnual * count * 5;
    const residual = acquisition * scenario.residualFactor;
    const total = acquisition + energy + maintenance + downtime + backup + infrastructure + insurance - residual;
    const annualPerVehicle = total / Math.max(count, 1) / 5;
    const downtimeRiskValue = Math.min(100, Math.round(state.tco.downtimeDays * 2.9 + Math.max(0, 18 - state.tco.backupRatio) * 1.4));
    return {
      scenario,
      items: { acquisition, energy, maintenance, downtime, backup, infrastructure, insurance, residual: -residual },
      total,
      annualPerVehicle,
      downtimeRiskValue
    };
  }

  function updateTco() {
    syncTcoOutputs();
    const result = calculateTco();
    document.querySelector('[data-kpi="fiveYearTco"]').textContent = formatCurrency(result.total);
    document.querySelector('[data-kpi="annualPerVehicle"]').textContent = formatCurrency(result.annualPerVehicle);
    document.querySelector('[data-kpi="downtimeRisk"]').textContent = riskLabel(result.downtimeRiskValue);
    document.querySelector("[data-insight]").textContent = localized(result.scenario.hint);
    drawCostChart(result.items);
  }

  function riskLabel(score) {
    if (score >= 68) return `${text("high")} (${score})`;
    if (score >= 38) return `${text("medium")} (${score})`;
    return `${text("low")} (${score})`;
  }

  function drawCostChart(items) {
    const svg = document.querySelector("[data-cost-chart]");
    const positive = Object.entries(items).filter(([, value]) => value > 0);
    const max = Math.max(...positive.map(([, value]) => value));
    const labels = {
      acquisition: { zh: "購置", en: "Acquire", ja: "購入" },
      energy: { zh: "能源", en: "Energy", ja: "エネルギー" },
      maintenance: { zh: "保修", en: "Service", ja: "保守" },
      downtime: { zh: "停工", en: "Downtime", ja: "停止" },
      backup: { zh: "備援", en: "Backup", ja: "予備" },
      infrastructure: { zh: "基礎", en: "Infra", ja: "インフラ" },
      insurance: { zh: "稅保", en: "Tax", ja: "税保険" }
    };
    const colors = ["#275945", "#477c62", "#557b9b", "#a6504a", "#e9a85e", "#8ba676", "#786756"];
    const rows = positive.map(([key, value], index) => {
      const width = Math.max(8, (value / max) * 360);
      const y = 34 + index * 34;
      return `
        <text x="22" y="${y + 17}">${localized(labels[key])}</text>
        <rect x="140" y="${y}" width="${width}" height="20" rx="5" fill="${colors[index % colors.length]}"></rect>
        <text x="${Math.min(570, 150 + width)}" y="${y + 16}">${formatCurrency(value)}</text>
      `;
    }).join("");
    svg.innerHTML = `
      <rect x="0" y="0" width="640" height="290" rx="12" fill="rgba(255,255,255,.55)"></rect>
      ${rows}
      <text x="22" y="272">Demo Dataset / Prototype Simulation</text>
    `;
  }

  function updateFleet() {
    Object.entries(state.fleet).forEach(([key, value]) => {
      const output = document.querySelector(`[data-fleet-output="${key}"]`);
      const input = document.querySelector(`#fleet-${key}`);
      if (output) output.textContent = `${value}%`;
      if (input) input.value = value;
    });
    const total = Object.values(state.fleet).reduce((sum, value) => sum + value, 0) || 1;
    const normalized = Object.fromEntries(Object.entries(state.fleet).map(([key, value]) => [key, (value / total) * 100]));
    const resilience = Math.round(42 + normalized.backup * 1.3 + normalized.urban * 0.24 - Math.max(0, normalized.highMileage - 30) * 0.4);
    const coverageRisk = Math.round(Math.max(8, 78 - normalized.backup * 1.05 - normalized.primary * 0.22 + normalized.highMileage * 0.18));
    const serviceLoad = Math.round(Math.min(100, 28 + normalized.highMileage * 0.7 + normalized.primary * 0.24 - normalized.backup * 0.18));
    document.querySelector('[data-fleet-score="resilience"]').textContent = `${clamp(resilience)} / 100`;
    document.querySelector('[data-fleet-score="coverageRisk"]').textContent = `${clamp(coverageRisk)} / 100`;
    document.querySelector('[data-fleet-score="serviceLoad"]').textContent = `${clamp(serviceLoad)} / 100`;
    const labels = {
      primary: { zh: "主力車", en: "Primary", ja: "主力車" },
      backup: { zh: "備援車", en: "Backup", ja: "予備車" },
      highMileage: { zh: "高里程", en: "High-mileage", ja: "高走行" },
      urban: { zh: "城配", en: "Urban", ja: "都市配送" }
    };
    document.querySelector("[data-fleet-bars]").innerHTML = Object.entries(normalized).map(([key, value]) => `
      <div class="fleet-bar">
        <span>${localized(labels[key])}</span>
        <div class="fleet-bar-track"><span class="fleet-bar-fill" style="width:${value}%"></span></div>
        <span>${Math.round(value)}%</span>
      </div>
    `).join("");
  }

  function updateEvidence() {
    Object.entries(state.evidence).forEach(([key, value]) => {
      const output = document.querySelector(`[data-evidence-output="${key}"]`);
      const input = document.querySelector(`#evidence-${key}`);
      if (output) output.textContent = `${value}%`;
      if (input) input.value = value;
    });
    const weights = {
      publicStats: 0.92,
      industryReports: 0.82,
      news: 0.58,
      dealerFeedback: 0.62,
      customerInterview: 0.7,
      forumSignals: 0.28,
      demoAssumptions: 0.22
    };
    const total = Object.values(state.evidence).reduce((sum, value) => sum + value, 0) || 1;
    const weighted = Object.entries(state.evidence).reduce((sum, [key, value]) => sum + value * weights[key], 0) / total;
    const confidence = Math.round(weighted * 100);
    const lowConfidenceShare = ((state.evidence.forumSignals + state.evidence.demoAssumptions) / total) * 100;
    const riskPenalty = Math.round(Math.min(100, lowConfidenceShare * 1.15 + Math.max(0, 45 - confidence) * 0.55));
    const reliability = clamp(Math.round(confidence - riskPenalty * 0.42 + state.evidence.customerInterview * 0.12));
    document.querySelector('[data-evidence-score="confidence"]').textContent = `${confidence} / 100`;
    document.querySelector('[data-evidence-score="riskPenalty"]').textContent = `${riskPenalty} / 100`;
    document.querySelector('[data-evidence-score="reliability"]').textContent = `${reliability} / 100`;
    document.querySelector("[data-evidence-meter]").innerHTML = `<span style="width:${reliability}%"></span>`;
    const priorityKey = reliability < 48 || riskPenalty > 48 ? "reviewHigh" : reliability < 68 ? "reviewMedium" : "reviewLow";
    document.querySelector("[data-evidence-priority]").textContent = text(priorityKey);
  }

  function clamp(value) {
    return Math.max(0, Math.min(100, value));
  }

  function rerenderAll() {
    applyI18n();
    applyTheme();
    renderStaticModules();
    syncTcoInputs();
    updateTco();
    renderIceEvDecisionLab();
    updateFleet();
    updateEvidence();
  }

  function init() {
    applyTheme();
    renderStaticModules();
    bindEvents();
    rerenderAll();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
