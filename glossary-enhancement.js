(function () {
  const glossary = window.CVAI_GLOSSARY || [];
  const labels = {
    zh: { glossary: "Glossary｜專有名詞", intro: "點選名詞可查看中英日對照、英文全名與簡要說明。", language: "語言", theme: "版型", toc: "目錄", close: "關閉", fullName: "英文全名", themeNames: {"theme-a":"A 溫馨", "theme-b":"B 晨光", "theme-c":"C 人本", "theme-d":"D 靜謐"} },
    en: { glossary: "Glossary", intro: "Select a term to see its localized name, English full name, and concise explanation.", language: "Language", theme: "Theme", toc: "Contents", close: "Close", fullName: "English full name", themeNames: {"theme-a":"A Warm Cream", "theme-b":"B Morning Mist", "theme-c":"C Human Mobility", "theme-d":"D Quiet Ivory"} },
    ja: { glossary: "Glossary｜用語集", intro: "用語を選択すると、各言語名、英語正式名称、簡潔な説明を確認できます。", language: "言語", theme: "テーマ", toc: "目次", close: "閉じる", fullName: "英語正式名称", themeNames: {"theme-a":"A 温かいクリーム", "theme-b":"B 朝霧", "theme-c":"C 人本モビリティ", "theme-d":"D 静謐"} }
  };

  function getLang() {
    try {
      const saved = JSON.parse(localStorage.getItem('cvaiPortfolio02State') || '{}');
      return saved.lang || (document.documentElement.lang === 'ja' ? 'ja' : document.documentElement.lang === 'en' ? 'en' : 'zh');
    } catch (e) {
      return document.documentElement.lang === 'ja' ? 'ja' : document.documentElement.lang === 'en' ? 'en' : 'zh';
    }
  }

  function l(key) {
    const lang = getLang();
    return (labels[lang] && labels[lang][key]) || labels.en[key] || key;
  }

  function termName(term, lang) {
    if (lang === 'zh') return `${term.zhFull} (${term.enFull}, ${term.acronym})`;
    if (lang === 'ja') return `${term.jaFull} (${term.enFull}, ${term.acronym})`;
    return `${term.enFull} (${term.acronym})`;
  }

  function renderGlossarySection() {
    if (!glossary.length) return;
    let section = document.getElementById('glossary');
    if (!section) {
      section = document.createElement('section');
      section.id = 'glossary';
      section.className = 'section-band glossary-section';
      const qa = document.getElementById('qa');
      (qa && qa.parentNode ? qa.parentNode : document.querySelector('main')).insertBefore(section, qa || null);
    }
    const lang = getLang();
    section.innerHTML = `
      <div class="section-inner">
        <div class="section-heading">
          <p class="status-line">Glossary Popup / Trilingual Terms</p>
          <h2>${l('glossary')}</h2>
          <p>${l('intro')}</p>
        </div>
        <div class="glossary-grid">
          ${glossary.map(term => `<button type="button" class="glossary-card" data-glossary-id="${term.id}"><strong>${term.acronym}</strong><span>${termName(term, lang)}</span></button>`).join('')}
        </div>
      </div>`;
    section.querySelectorAll('[data-glossary-id]').forEach(btn => {
      btn.addEventListener('click', () => openGlossary(btn.dataset.glossaryId));
    });
  }

  function ensureModal() {
    let modal = document.querySelector('[data-glossary-modal]');
    if (modal) return modal;
    modal = document.createElement('div');
    modal.className = 'glossary-modal';
    modal.setAttribute('data-glossary-modal', '');
    modal.setAttribute('hidden', '');
    modal.innerHTML = '<div class="glossary-modal-backdrop" data-glossary-close></div><article class="glossary-modal-card" role="dialog" aria-modal="true" aria-labelledby="glossary-modal-title"><button class="glossary-close" type="button" data-glossary-close aria-label="Close">×</button><h3 id="glossary-modal-title"></h3><p class="glossary-full-name"></p><p class="glossary-explanation"></p></article>';
    document.body.appendChild(modal);
    modal.querySelectorAll('[data-glossary-close]').forEach(el => el.addEventListener('click', closeGlossary));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeGlossary(); });
    return modal;
  }

  function openGlossary(id) {
    const term = glossary.find(t => t.id === id);
    if (!term) return;
    const lang = getLang();
    const modal = ensureModal();
    modal.querySelector('#glossary-modal-title').textContent = termName(term, lang);
    modal.querySelector('.glossary-full-name').textContent = `${l('fullName')}: ${term.enFull} (${term.acronym})`;
    modal.querySelector('.glossary-explanation').textContent = term[lang] || term.en;
    modal.removeAttribute('hidden');
    modal.querySelector('.glossary-close').focus();
  }

  function closeGlossary() {
    const modal = document.querySelector('[data-glossary-modal]');
    if (modal) modal.setAttribute('hidden', '');
  }

  function enhanceFloatingControls() {
    const cluster = document.querySelector('[data-floating-controls]');
    if (!cluster || cluster.dataset.enhanced === 'true') return;
    cluster.dataset.enhanced = 'true';
    const rows = cluster.querySelectorAll('.floating-row');
    rows.forEach((row, index) => {
      const key = index === 0 ? 'language' : 'theme';
      row.classList.add('floating-menu-panel');
      row.dataset.panel = key;
      row.hidden = true;
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'floating-menu-toggle';
      toggle.dataset.panelToggle = key;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.textContent = l(key);
      row.parentNode.insertBefore(toggle, row);
      toggle.addEventListener('click', () => {
        const isOpen = !row.hidden;
        document.querySelectorAll('.floating-menu-panel').forEach(panel => panel.hidden = true);
        document.querySelectorAll('[data-panel-toggle]').forEach(btn => btn.setAttribute('aria-expanded', 'false'));
        row.hidden = isOpen;
        toggle.setAttribute('aria-expanded', String(!isOpen));
      });
    });
  }

  function updateFloatingLabels() {
    document.querySelectorAll('[data-panel-toggle="language"]').forEach(el => el.textContent = l('language'));
    document.querySelectorAll('[data-panel-toggle="theme"]').forEach(el => el.textContent = l('theme'));
    document.querySelectorAll('[data-floating-toc-toggle]').forEach(el => el.textContent = l('toc'));
  }

  function addGlossaryLinks() {
    const nav = document.querySelector('#site-nav');
    if (nav && !nav.querySelector('a[href="#glossary"]')) {
      const a = document.createElement('a');
      a.href = '#glossary';
      a.textContent = 'Glossary';
      nav.appendChild(a);
    }
    const toc = document.querySelector('[data-floating-toc]');
    if (toc && !toc.querySelector('a[href="#glossary"]')) {
      const a = document.createElement('a');
      a.href = '#glossary';
      a.textContent = 'Glossary';
      toc.appendChild(a);
    }
  }

  function init() {
    renderGlossarySection();
    addGlossaryLinks();
    enhanceFloatingControls();
    updateFloatingLabels();
    document.querySelectorAll('[data-lang-choice]').forEach(btn => {
      btn.addEventListener('click', () => setTimeout(() => {
        renderGlossarySection();
        updateFloatingLabels();
      }, 40));
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
