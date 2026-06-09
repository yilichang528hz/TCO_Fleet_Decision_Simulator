(function () {
  const t = (lang, key) => window.CVAI_DATA.i18n[lang][key] || window.CVAI_DATA.i18n.en[key] || key;

  const moduleText = {
    overview: [
      {
        title: { zh: "TCO 成本拆解", en: "TCO Cost Structure", ja: "TCO コスト構造" },
        body: {
          zh: "將購置、能源、保修、停工、備援、基礎設施與殘值放入同一個五年視角。",
          en: "Places acquisition, energy, maintenance, downtime, backup, infrastructure, and residual value in one five-year view.",
          ja: "購入、エネルギー、保守、停止、予備車、インフラ、残価を 5 年視点で統合します。"
        }
      },
      {
        title: { zh: "車隊配置與備援比例", en: "Fleet Mix and Backup Ratio", ja: "車隊構成と予備車比率" },
        body: {
          zh: "用主力車、備援車、高里程車與城配車比例，展示營運韌性與覆蓋風險。",
          en: "Uses primary, backup, high-mileage, and urban vehicle ratios to show resilience and coverage risk.",
          ja: "主力車、予備車、高走行車、都市配送車の比率で運用耐性とカバーリスクを示します。"
        }
      },
      {
        title: { zh: "多能源轉型", en: "Energy Transition", ja: "エネルギー転換" },
        body: {
          zh: "比較柴油、油電、純電、氫燃料與混合車隊，保留 Demo Dataset 與 Human Review 標示。",
          en: "Compares diesel, hybrid, BEV, hydrogen, and mixed fleet scenarios with Demo Dataset and Human Review labels.",
          ja: "ディーゼル、ハイブリッド、BEV、水素、混合車隊を Demo Dataset と Human Review 表示付きで比較します。"
        }
      },
      {
        title: { zh: "停工與服務風險", en: "Downtime and Service Risk", ja: "停止とサービスリスク" },
        body: {
          zh: "把車輛停工、維修支援、零件可得性與替代車策略轉成可討論的成本項目。",
          en: "Turns downtime, service support, parts readiness, and replacement strategy into discussable cost items.",
          ja: "車両停止、整備支援、部品供給、代替車戦略を議論可能なコスト項目にします。"
        }
      },
      {
        title: { zh: "經銷商教育", en: "Dealer Education", ja: "販売店教育" },
        body: {
          zh: "將複雜試算結果轉成三分鐘說明稿、客戶提問清單與風險提醒。",
          en: "Converts complex simulation output into short talk tracks, customer questions, and risk reminders.",
          ja: "複雑な試算結果を短い説明文、顧客質問、リスク注意へ変換します。"
        }
      },
      {
        title: { zh: "資料治理", en: "Evidence Governance", ja: "データガバナンス" },
        body: {
          zh: "所有公開輸出均標示 Demo Dataset、Prototype Simulation 或 Source Needed Before Publication。",
          en: "Every public output is labeled as Demo Dataset, Prototype Simulation, or Source Needed Before Publication.",
          ja: "すべての公開出力に Demo Dataset、Prototype Simulation、Source Needed Before Publication を表示します。"
        }
      }
    ],
    energy: [
      {
        key: "Diesel",
        title: { zh: "柴油", en: "Diesel", ja: "ディーゼル" },
        body: { zh: "高里程與長途任務的基準情境。", en: "Baseline scenario for high-mileage and long-route work.", ja: "高走行距離や長距離任務の基準シナリオです。" },
        score: 68
      },
      {
        key: "Hybrid",
        title: { zh: "油電", en: "Hybrid", ja: "ハイブリッド" },
        body: { zh: "適合頻繁啟停與城市配送的過渡方案。", en: "Transition option for stop-and-go urban delivery.", ja: "頻繁な発進停止を伴う都市配送向けの移行案です。" },
        score: 74
      },
      {
        key: "BEV",
        title: { zh: "純電", en: "BEV", ja: "BEV" },
        body: { zh: "適合固定場站、可預測路線與 PoC 驗證。", en: "Best explored through depot-based, predictable-route PoC use.", ja: "固定拠点と予測可能なルートでの PoC に適します。" },
        score: 71
      },
      {
        key: "Hydrogen",
        title: { zh: "氫燃料", en: "Hydrogen", ja: "水素" },
        body: { zh: "偏長期策略，需要補能與維修支援來源。", en: "Longer-term strategy requiring fueling and service validation.", ja: "補給と整備支援の検証が必要な長期戦略です。" },
        score: 52
      },
      {
        key: "Mixed",
        title: { zh: "混合車隊", en: "Mixed Fleet", ja: "混合車隊" },
        body: { zh: "以主力車維持營運，以小規模新能源路線做驗證。", en: "Keeps core operations stable while testing new-energy routes.", ja: "基幹運用を維持しつつ新エネルギールートを検証します。" },
        score: 82
      }
    ],
    education: [
      {
        title: { zh: "三分鐘 TCO 說明稿", en: "Three-minute TCO Talk Track", ja: "3 分間 TCO 説明" },
        body: {
          zh: "從購置價格開始，逐步帶到能源、停工、保修、殘值與備援比例。",
          en: "Start with purchase price, then connect energy, downtime, maintenance, residual value, and backup ratio.",
          ja: "購入価格から始め、エネルギー、停止、保守、残価、予備車比率へつなげます。"
        }
      },
      {
        title: { zh: "車隊汰換提問清單", en: "Fleet Replacement Questions", ja: "車隊更新質問リスト" },
        body: {
          zh: "釐清每日任務量、路線、載重、車體需求、尖峰係數與維修限制。",
          en: "Clarify daily work volume, routes, payload, body needs, peak factor, and service constraints.",
          ja: "日次業務量、ルート、積載、架装要件、ピーク係数、整備制約を確認します。"
        }
      },
      {
        title: { zh: "能源轉型風險提醒", en: "Energy Transition Risk Note", ja: "エネルギー転換リスク注意" },
        body: {
          zh: "提醒客戶不要只看能源單價，也要看補能時間、場站條件與保修能力。",
          en: "Remind customers to consider dwell time, site readiness, and service capability, not only energy price.",
          ja: "エネルギー単価だけでなく、補給時間、拠点条件、整備能力も確認します。"
        }
      },
      {
        title: { zh: "Human Review 檢核", en: "Human Review Check", ja: "Human Review 確認" },
        body: {
          zh: "任何正式建議前，都需要確認來源、假設、數字版本與公開風險。",
          en: "Before formal advice, confirm sources, assumptions, data versioning, and publication risks.",
          ja: "正式提案前に、出典、仮定、数値バージョン、公開リスクを確認します。"
        }
      }
    ]
  };

  window.CVAI_MODULES = {
    t,
    moduleText
  };
})();
