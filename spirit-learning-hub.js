// ============================================================================
// SPIRITFARER LEARNING HUB & VISUAL BACKPACK (v20261208_2)
// 1. Підключає ВСІ оригінальні навчальні матеріали з learning-data.js:
//    - Англійські слова з транскрипцією та озвучкою (englishSets)
//    - Українські загадки на кмітливість (riddles)
//    - Математичні задачки з поясненням (mathPuzzles)
//    - Українські віршики з озвучкою (poems)
// 2. Візуальний «Рюкзачок Даніки» з векторними SVG-іконками всіх знайдених
//    квестових предметів та ключів (0 емоджі!).
// ============================================================================

(function () {
  const HUB_SAVE_KEY = 'danika_learning_hub_done_v2';

  // Векторні SVG-іконки квестових предметів та ключів (0 емоджі!)
  const ITEM_SVGS = {
    key_attic:        `<svg viewBox="0 0 36 36" fill="none"><circle cx="12" cy="18" r="6.5" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/><path d="M18.5 18H31M25 18v5M29 18v4" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round"/></svg>`,
    golden_recipe:    `<svg viewBox="0 0 36 36" fill="none"><rect x="7" y="5" width="22" height="26" rx="4" fill="#fef3c7" stroke="#d97706" stroke-width="2"/><path d="M12 12h12M12 18h12M12 24h7" stroke="#b45309" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    star_crystal:     `<svg viewBox="0 0 36 36" fill="none"><polygon points="18,4 28,15 18,32 8,15" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2"/><polygon points="18,4 23,15 18,32 13,15" fill="#7dd3fc" opacity="0.65"/></svg>`,
    key_lighthouse:   `<svg viewBox="0 0 36 36" fill="none"><circle cx="12" cy="18" r="6.5" fill="#fde047" stroke="#b45309" stroke-width="2"/><path d="M18.5 18H31M25 18v5M29 18v4" stroke="#facc15" stroke-width="3" stroke-linecap="round"/></svg>`,
    golden_bone:      `<svg viewBox="0 0 36 36" fill="none"><path d="M11 15a4 4 0 11-2-7 4 4 0 014 4h10a4 4 0 112 7 4 4 0 01-4-4H11z" fill="#fbbf24" stroke="#92400e" stroke-width="1.8" transform="translate(0 6)"/></svg>`,
    fresh_mango:      `<svg viewBox="0 0 36 36" fill="none"><ellipse cx="19" cy="20" rx="9" ry="11" transform="rotate(24 19 20)" fill="#fb923c" stroke="#c2410c" stroke-width="2"/><path d="M21 8c3-2 7-1 8 2-3 2-6 2-8-2z" fill="#4ade80" stroke="#15803d" stroke-width="1.4"/></svg>`,
    vip_card:         `<svg viewBox="0 0 36 36" fill="none"><rect x="4" y="9" width="28" height="18" rx="4" fill="#f472b6" stroke="#fdf2f8" stroke-width="2"/><rect x="4" y="14" width="28" height="4" fill="#831843"/><circle cx="26" cy="22" r="2.5" fill="#fde047"/></svg>`,
    crystal_gem:      `<svg viewBox="0 0 36 36" fill="none"><polygon points="18,5 30,14 24,30 12,30 6,14" fill="#c084fc" stroke="#f3e8ff" stroke-width="2"/></svg>`,
    magic_lens:       `<svg viewBox="0 0 36 36" fill="none"><circle cx="15" cy="15" r="8.5" fill="rgba(125,211,252,0.45)" stroke="#fde047" stroke-width="2.6"/><path d="M21.5 21.5L30 30" stroke="#d97706" stroke-width="4" stroke-linecap="round"/></svg>`,
    key_school_secret:`<svg viewBox="0 0 36 36" fill="none"><circle cx="12" cy="18" r="6.5" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2"/><path d="M18.5 18H31M25 18v5M29 18v4" stroke="#7dd3fc" stroke-width="3" stroke-linecap="round"/></svg>`,
    sweet_berry:      `<svg viewBox="0 0 36 36" fill="none"><path d="M18 31c-6 0-11-7-10-14 1-5 5-7 10-7s9 2 10 7c1 7-4 14-10 14z" fill="#f43f5e" stroke="#9f1239" stroke-width="2"/><path d="M13 10l5 3 5-3-3-4-2 2-2-2z" fill="#22c55e"/><circle cx="15" cy="18" r="1.2" fill="#fef08a"/><circle cx="21" cy="20" r="1.2" fill="#fef08a"/><circle cx="18" cy="25" r="1.2" fill="#fef08a"/></svg>`,
    key_merc_storage: `<svg viewBox="0 0 36 36" fill="none"><rect x="5" y="10" width="26" height="16" rx="3.5" fill="#4ade80" stroke="#dcfce7" stroke-width="2"/><path d="M10 18h10M24 16v4" stroke="#065f46" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    key_park_gazebo:  `<svg viewBox="0 0 36 36" fill="none"><circle cx="12" cy="18" r="6.5" fill="#4ade80" stroke="#166534" stroke-width="2"/><path d="M18.5 18H31M25 18v5M29 18v4" stroke="#86efac" stroke-width="3" stroke-linecap="round"/></svg>`,
    rainbow_token:    `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="12" fill="#f472b6" stroke="#fde047" stroke-width="2.6"/><path d="M18 10l2.2 4.8 5.2.6-3.8 3.6 1 5.2L18 21.6l-4.6 2.6 1-5.2-3.8-3.6 5.2-.6z" fill="#fef08a"/></svg>`,
    key_chachi_vip:   `<svg viewBox="0 0 36 36" fill="none"><circle cx="12" cy="18" r="6.5" fill="#f472b6" stroke="#fce7f3" stroke-width="2"/><path d="M18.5 18H31M25 18v5M29 18v4" stroke="#f9a8d4" stroke-width="3" stroke-linecap="round"/></svg>`,
    golden_wheat:     `<svg viewBox="0 0 36 36" fill="none"><path d="M18 31V7" stroke="#eab308" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="14" cy="12" rx="3" ry="5" transform="rotate(-25 14 12)" fill="#fde047"/><ellipse cx="22" cy="12" rx="3" ry="5" transform="rotate(25 22 12)" fill="#fde047"/><ellipse cx="14" cy="20" rx="3" ry="5" transform="rotate(-25 14 20)" fill="#facc15"/><ellipse cx="22" cy="20" rx="3" ry="5" transform="rotate(25 22 20)" fill="#facc15"/></svg>`,
    key_ukraine_vault:`<svg viewBox="0 0 36 36" fill="none"><circle cx="12" cy="18" r="6.5" fill="#0057b7" stroke="#ffd700" stroke-width="2.5"/><path d="M18.5 18H31M25 18v5M29 18v4" stroke="#ffd700" stroke-width="3" stroke-linecap="round"/></svg>`,
    thunder_stone:    `<svg viewBox="0 0 36 36" fill="none"><polygon points="18,3 28,12 24,31 12,31 8,12" fill="#fde047" stroke="#b45309" stroke-width="2"/><path d="M19.5 10L13.5 19h5l-2 8 6.5-10h-5l1.5-7z" fill="#f59e0b" stroke="#78350f" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
    key_poke_arena:   `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="12" fill="#f59e0b" stroke="#fef3c7" stroke-width="2.2"/><path d="M7 18h22" stroke="#78350f" stroke-width="2.4"/><circle cx="18" cy="18" r="4.2" fill="#fef08a" stroke="#78350f" stroke-width="2"/></svg>`
  };

  function stripEmoji(str) {
    return String(str || '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '').replace(/\s+/g, ' ').trim();
  }

  class SpiritLearningHub {
    constructor() {
      this.isOpen = false;
      this.activeTab = 'english'; // 'english' | 'riddles' | 'math' | 'poems'
      this.doneIds = this.loadDone();
      this.activeItem = null;
      this.ensureDOM();
    }

    loadDone() {
      try {
        const raw = localStorage.getItem(HUB_SAVE_KEY);
        if (raw) return JSON.parse(raw);
      } catch (e) {}
      return {};
    }

    saveDone() {
      try { localStorage.setItem(HUB_SAVE_KEY, JSON.stringify(this.doneIds)); } catch (e) {}
    }

    getCatalog() {
      return (typeof LEARNING_DATA_CATALOG !== 'undefined') ? LEARNING_DATA_CATALOG : { poems: [], riddles: [], mathPuzzles: [], englishSets: [] };
    }

    getItemSVG(id) {
      return ITEM_SVGS[id] || ITEM_SVGS.star_crystal;
    }

    speak(text, lang = 'en-US') {
      if (!text || typeof window.speechSynthesis === 'undefined') return;
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = lang; u.rate = 0.9;
        window.speechSynthesis.speak(u);
      } catch (e) {}
    }

    // Випадкова загадка або математична задачка з learning-data.js для станцій у світі!
    getRandomWorldChallenge() {
      const cat = this.getCatalog();
      const pool = [];
      (cat.riddles || []).forEach(r => {
        if (r.question && Array.isArray(r.options) && r.options.length >= 2) {
          const correctIdx = Math.max(0, r.options.indexOf(r.answer));
          pool.push({ q: `Загадка: ${r.question}`, options: r.options, correct: correctIdx, subject: 'Загадки' });
        }
      });
      (cat.mathPuzzles || []).forEach(m => {
        if (m.question && Array.isArray(m.options) && m.options.length >= 2) {
          const correctIdx = Math.max(0, m.options.indexOf(m.answer));
          pool.push({ q: `Математика: ${m.question}`, options: m.options, correct: correctIdx, subject: 'Математика' });
        }
      });
      if (!pool.length) return null;
      return pool[Math.floor(Math.random() * pool.length)];
    }

    ensureDOM() {
      if (document.getElementById('sp-lhub-overlay')) return;
      const div = document.createElement('div');
      div.id = 'sp-lhub-overlay';
      div.innerHTML = `
        <style>
          #sp-lhub-overlay, #sp-bag-overlay {
            position: fixed; inset: 0; z-index: 100024;
            background: rgba(6, 11, 24, 0.86);
            display: none; align-items: center; justify-content: center; padding: 12px;
            font-family: 'Nunito', -apple-system, sans-serif; color: #f8fafc;
            -webkit-tap-highlight-color: transparent;
          }
          .sp-lh-card {
            background: linear-gradient(165deg, rgba(22, 33, 56, 0.98), rgba(11, 18, 32, 0.98));
            border: 1.5px solid rgba(125, 211, 252, 0.45);
            border-radius: 22px; max-width: 720px; width: 100%; max-height: 92vh; overflow-y: auto;
            padding: 18px; box-shadow: 0 26px 70px rgba(0,0,0,0.75);
          }
          .sp-lh-tabs { display: flex; gap: 7px; flex-wrap: wrap; margin: 11px 0; }
          .sp-lh-tab {
            background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.2);
            color: #e2e8f0; border-radius: 10px; padding: 7px 12px; font-weight: 800; font-size: 0.8rem; cursor: pointer;
          }
          .sp-lh-tab.active { background: rgba(56,189,248,0.26); border-color: #7dd3fc; color: #f0f9ff; }
          .sp-lh-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 9px; }
          .sp-lh-tile {
            background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14);
            border-radius: 14px; padding: 11px 12px; cursor: pointer; text-align: left; color: #f8fafc;
            transition: border-color 0.14s, background 0.14s;
          }
          .sp-lh-tile:hover { border-color: #fde047; background: rgba(250,204,21,0.1); }
          .sp-lh-tile.done { border-color: rgba(74,222,128,0.55); background: rgba(16,185,129,0.12); }
          .sp-lh-opt {
            display: block; width: 100%; text-align: left; padding: 11px 14px; margin: 7px 0;
            border-radius: 12px; border: 1.5px solid rgba(255,255,255,0.22);
            background: rgba(255,255,255,0.08); color: #f8fafc; font-weight: 800; font-size: 0.9rem; cursor: pointer;
          }
          .sp-lh-opt:hover { border-color: #fde047; background: rgba(56,189,248,0.22); }
          .sp-bag-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; margin-top: 12px; }
          .sp-bag-slot {
            background: rgba(255,255,255,0.07); border: 1.5px solid rgba(253,224,71,0.45);
            border-radius: 14px; padding: 12px 10px; text-align: center;
          }
          .sp-bag-slot svg { width: 46px; height: 46px; margin: 0 auto 6px; display: block; }
        </style>
        <div class="sp-lh-card">
          <div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:9px; border-bottom:1px solid rgba(255,255,255,0.12);">
            <div>
              <div style="font-weight:900; font-size:1.05rem; color:#7dd3fc;">Щоденник Знань Даніки</div>
              <div style="font-size:0.75rem; color:#cbd5e1;">Виконуй завдання — заробляй Монети на одяг та Зірки Знань на Реальні Подарунки!</div>
            </div>
            <button class="sp-lh-tab" onclick="window.SPIRIT_LEARNING_HUB.close()">✕</button>
          </div>
          <div class="sp-lh-tabs">
            <button class="sp-lh-tab active" id="lh-t-english" onclick="window.SPIRIT_LEARNING_HUB.switchTab('english')">Англійські слова</button>
            <button class="sp-lh-tab" id="lh-t-riddles" onclick="window.SPIRIT_LEARNING_HUB.switchTab('riddles')">Загадки</button>
            <button class="sp-lh-tab" id="lh-t-math" onclick="window.SPIRIT_LEARNING_HUB.switchTab('math')">Математичні задачки</button>
            <button class="sp-lh-tab" id="lh-t-poems" onclick="window.SPIRIT_LEARNING_HUB.switchTab('poems')">Українські віршики</button>
          </div>
          <div id="sp-lh-body"></div>
        </div>
      `;
      document.body.appendChild(div);

      // Окреме красиве вікно візуального «Рюкзачка Даніки»
      const bag = document.createElement('div');
      bag.id = 'sp-bag-overlay';
      bag.innerHTML = `
        <div class="sp-lh-card" style="max-width:560px; border-color:rgba(250,204,21,0.5);">
          <div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:9px; border-bottom:1px solid rgba(255,255,255,0.12);">
            <div>
              <div style="font-weight:900; font-size:1.06rem; color:#fde047;">Рюкзачок Даніки</div>
              <div style="font-size:0.75rem; color:#cbd5e1;">Знайдені квестові предмети, секретні ключі та перепустки</div>
            </div>
            <button class="sp-lh-tab" onclick="window.SPIRIT_LEARNING_HUB.closeBag()">✕</button>
          </div>
          <div id="sp-bag-body"></div>
        </div>
      `;
      document.body.appendChild(bag);
    }

    open(tab = 'english') {
      this.ensureDOM();
      this.isOpen = true;
      document.getElementById('sp-lhub-overlay').style.display = 'flex';
      this.switchTab(tab);
    }

    close() {
      this.isOpen = false;
      const ov = document.getElementById('sp-lhub-overlay');
      if (ov) ov.style.display = 'none';
    }

    openBag() {
      this.ensureDOM();
      this.isOpen = true;
      const body = document.getElementById('sp-bag-body');
      const inv = (window.roblox3D && window.roblox3D.progress && window.roblox3D.progress.inventory) || [];
      const cat = window.SPIRIT_ITEMS || {};
      if (!inv.length) {
        body.innerHTML = `
          <div style="text-align:center; padding:26px 12px; color:#94a3b8; font-weight:700; line-height:1.5;">
            Рюкзачок поки порожній!<br>
            Поговори з героями на локаціях (Матео, Пепе, Софією, Ніколь, Ніко, Пані Оленою) — знаходь для них предмети, обмінюй на ключі та відкривай таємні двері!
          </div>`;
      } else {
        body.innerHTML = `
          <div class="sp-bag-grid">
            ${inv.map(id => {
              const it = cat[id] || { name: id, hint: 'Квестовий предмет у рюкзачку' };
              return `
                <div class="sp-bag-slot">
                  ${this.getItemSVG(id)}
                  <div style="font-weight:900; font-size:0.86rem; color:#fef9c3;">${it.name}</div>
                  <div style="font-size:0.72rem; color:#94a3b8; margin-top:4px; line-height:1.3;">${it.hint || 'Покажи герою або відкрий двері!'}</div>
                </div>`;
            }).join('')}
          </div>`;
      }
      document.getElementById('sp-bag-overlay').style.display = 'flex';
    }

    closeBag() {
      this.isOpen = false;
      const ov = document.getElementById('sp-bag-overlay');
      if (ov) ov.style.display = 'none';
    }

    switchTab(tab) {
      this.activeTab = tab;
      ['english', 'riddles', 'math', 'poems'].forEach(t => {
        const b = document.getElementById('lh-t-' + t);
        if (b) b.classList.toggle('active', t === tab);
      });
      this.renderList();
    }

    awardLearningTask(id, subject, title, coins = 25, xp = 25) {
      const first = !this.doneIds[id];
      this.doneIds[id] = true;
      this.saveDone();
      if (first) {
        if (window.roblox3D) {
          window.roblox3D.awardCoins(coins);
          window.roblox3D.awardXP(xp);
        }
        if (window.SPIRIT_REWARDS && window.SPIRIT_REWARDS.recordLearning) {
          window.SPIRIT_REWARDS.recordLearning(subject, stripEmoji(title));
        }
      }
      if (window.confetti) window.confetti({ particleCount: 65, spread: 70 });
      if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
      return first;
    }

    renderList() {
      const cat = this.getCatalog();
      const body = document.getElementById('sp-lh-body');
      if (!body) return;

      if (this.activeTab === 'english') {
        const list = cat.englishSets || [];
        body.innerHTML = `<div class="sp-lh-grid">${list.map((s, idx) => {
          const done = Boolean(this.doneIds[s.id]);
          return `
            <button class="sp-lh-tile ${done ? 'done' : ''}" onclick="window.SPIRIT_LEARNING_HUB.openEnglishSet(${idx})">
              <div style="font-size:0.7rem; color:${done ? '#4ade80' : '#7dd3fc'}; font-weight:900;">${done ? 'ПРОЙДЕНО' : 'Англійська • +25 монет'}</div>
              <div style="font-weight:900; font-size:0.9rem; margin-top:3px;">${stripEmoji(s.title)}</div>
              <div style="font-size:0.74rem; color:#cbd5e1; margin-top:3px;">${(s.words || []).map(w => w.en).slice(0, 4).join(', ')}</div>
            </button>`;
        }).join('')}</div>`;
      } else if (this.activeTab === 'riddles') {
        const list = cat.riddles || [];
        body.innerHTML = `<div class="sp-lh-grid">${list.map((r, idx) => {
          const done = Boolean(this.doneIds[r.id]);
          return `
            <button class="sp-lh-tile ${done ? 'done' : ''}" onclick="window.SPIRIT_LEARNING_HUB.openQuizItem('riddles', ${idx})">
              <div style="font-size:0.7rem; color:${done ? '#4ade80' : '#fde047'}; font-weight:900;">${done ? 'ВІДГАДАНО' : 'Загадка • +20 монет'}</div>
              <div style="font-weight:800; font-size:0.84rem; margin-top:3px; line-height:1.3;">${stripEmoji(r.question).slice(0, 68)}${r.question.length > 68 ? '...' : ''}</div>
            </button>`;
        }).join('')}</div>`;
      } else if (this.activeTab === 'math') {
        const list = cat.mathPuzzles || [];
        body.innerHTML = `<div class="sp-lh-grid">${list.map((m, idx) => {
          const done = Boolean(this.doneIds[m.id]);
          return `
            <button class="sp-lh-tile ${done ? 'done' : ''}" onclick="window.SPIRIT_LEARNING_HUB.openQuizItem('mathPuzzles', ${idx})">
              <div style="font-size:0.7rem; color:${done ? '#4ade80' : '#c084fc'}; font-weight:900;">${done ? 'РОЗВ’ЯЗАНО' : 'Задача • +25 монет'}</div>
              <div style="font-weight:900; font-size:0.88rem; margin-top:3px;">${stripEmoji(m.title)}</div>
            </button>`;
        }).join('')}</div>`;
      } else {
        const list = cat.poems || [];
        body.innerHTML = `<div class="sp-lh-grid">${list.map((p, idx) => {
          const done = Boolean(this.doneIds[p.id]);
          return `
            <button class="sp-lh-tile ${done ? 'done' : ''}" onclick="window.SPIRIT_LEARNING_HUB.openPoem(${idx})">
              <div style="font-size:0.7rem; color:${done ? '#4ade80' : '#f9a8d4'}; font-weight:900;">${done ? 'ПРОЧИТАНО' : 'Віршик • +20 монет'}</div>
              <div style="font-weight:900; font-size:0.9rem; margin-top:3px;">${stripEmoji(p.title)}</div>
            </button>`;
        }).join('')}</div>`;
      }
    }

    openEnglishSet(idx) {
      const s = (this.getCatalog().englishSets || [])[idx];
      if (!s) return;
      const body = document.getElementById('sp-lh-body');
      const words = s.words || [];
      const quizWord = words[Math.floor(Math.random() * words.length)];
      const opts = words.slice().sort(() => Math.random() - 0.5).slice(0, 4);
      if (!opts.includes(quizWord)) opts[0] = quizWord;
      opts.sort(() => Math.random() - 0.5);

      const lockKey = 'lh_eng_' + s.id;
      const locked = Boolean(window.SPIRIT_GUARD && window.SPIRIT_GUARD.isLocked(lockKey));
      body.innerHTML = `
        <button class="sp-lh-tab" onclick="window.SPIRIT_LEARNING_HUB.renderList()" style="margin-bottom:10px;">← Назад до тем</button>
        <div style="font-weight:900; font-size:1rem; color:#fde047; margin-bottom:8px;">${stripEmoji(s.title)} — Натисни на слово, щоб почути вимову!</div>
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(150px, 1fr)); gap:8px; margin-bottom:14px;">
          ${words.map((w, wi) => `
            <button class="sp-lh-tile lh-word-card" data-wi="${wi}">
              <div style="font-weight:900; font-size:0.96rem; color:#7dd3fc;">${w.en}</div>
              <div style="font-size:0.75rem; color:#94a3b8;">[${w.pron || ''}]</div>
              <div style="font-weight:800; font-size:0.84rem; color:#fef9c3; margin-top:2px;">${w.uk}</div>
            </button>
          `).join('')}
        </div>
        <div style="padding-top:10px; border-top:1px solid rgba(255,255,255,0.12);">
          ${locked ? window.SPIRIT_GUARD.renderLockedHTML(lockKey) : `
            <div style="font-weight:900; font-size:0.94rem; color:#bae6fd; margin-bottom:6px;">
              Міні-перевірка: Як англійською перекладається «${quizWord.uk}»?
            </div>
            ${opts.map((o, oi) => `<button class="sp-lh-opt" data-ok="${o.en === quizWord.en ? '1' : '0'}" data-oi="${oi}">${o.en} <span style="color:#94a3b8;font-size:0.78rem;">[${o.pron || ''}]</span></button>`).join('')}
            <div id="lh-fb" style="min-height:22px; text-align:center; font-weight:800; margin-top:6px;"></div>
          `}
        </div>
      `;
      body.querySelectorAll('.lh-word-card').forEach(btn => {
        btn.onclick = () => {
          const w = words[Number(btn.dataset.wi)];
          if (w) this.speak(w.en, 'en-US');
        };
      });
      if (locked) return;
      body.querySelectorAll('.sp-lh-opt').forEach(btn => {
        btn.onclick = () => {
          const optObj = opts[Number(btn.dataset.oi)];
          if (optObj) this.speak(optObj.en, 'en-US');
          const fb = document.getElementById('lh-fb');
          if (btn.dataset.ok === '1') {
            const approveWord = () => {
              const first = this.awardLearningTask(s.id, 'Англійська', `${s.title} (${quizWord.en})`, 25, 25);
              if (fb) {
                fb.style.color = '#4ade80';
                fb.textContent = first ? `Супер! Батьки підтвердили тему! +25 монет і +1 Зірка Знань!` : `Чудово! ${quizWord.en} = ${quizWord.uk}!`;
              }
            };
            if (this.doneIds[s.id]) approveWord();
            else if (window.SPIRIT_GUARD) window.SPIRIT_GUARD.requireParentPin(`Англійські слова: ${stripEmoji(s.title)}`, approveWord);
            else approveWord();
          } else {
            if (window.SPIRIT_GUARD) {
              window.SPIRIT_GUARD.applyWrongAnswerLock(lockKey, body, fb, '.sp-lh-opt');
              setTimeout(() => this.openEnglishSet(idx), 950);
            }
          }
        };
      });
    }

    openQuizItem(key, idx) {
      const item = (this.getCatalog()[key] || [])[idx];
      if (!item) return;
      const body = document.getElementById('sp-lh-body');
      const isMath = key === 'mathPuzzles';
      const opts = (item.options || []).slice().sort(() => Math.random() - 0.5);

      const qLockKey = 'lh_q_' + item.id;
      if (window.SPIRIT_GUARD && window.SPIRIT_GUARD.isLocked(qLockKey)) {
        body.innerHTML = window.SPIRIT_GUARD.renderLockedHTML(qLockKey, `<button class="sp-lh-tab" onclick="window.SPIRIT_LEARNING_HUB.renderList()" style="margin-bottom:10px;">← Назад до списку</button>`);
        return;
      }

      body.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
          <button class="sp-lh-tab" onclick="window.SPIRIT_LEARNING_HUB.renderList()">← Назад до списку</button>
          <button class="sp-lh-tab active" id="lh-quiz-voice" style="border-color:#facc15; color:#fef08a;">Озвучити завдання (−20 монет)</button>
        </div>
        <div style="font-weight:900; font-size:1.02rem; color:#fde047; margin-bottom:8px;">${stripEmoji(item.title || 'Загадка')}</div>
        <div style="font-size:0.96rem; line-height:1.5; background:rgba(255,255,255,0.06); padding:13px 15px; border-radius:12px; margin-bottom:12px;">
          ${stripEmoji(item.question)}
        </div>
        ${opts.map(o => `<button class="sp-lh-opt" data-ok="${o === item.answer ? '1' : '0'}">${o}</button>`).join('')}
        <div id="lh-fb" style="min-height:24px; text-align:center; font-weight:800; margin-top:8px;"></div>
      `;
      body.querySelector('#lh-quiz-voice').onclick = () => {
        const optText = opts.map((o, i) => `Варіант ${i + 1}: ${o}`).join('. ');
        const full = `${stripEmoji(item.question)}. ${optText}`;
        if (window.roblox3D && window.roblox3D.speakTaskPaid) window.roblox3D.speakTaskPaid(full, 'uk-UA', 20);
        else this.speak(full, 'uk-UA');
      };
      body.querySelectorAll('.sp-lh-opt').forEach(btn => {
        btn.onclick = () => {
          const fb = document.getElementById('lh-fb');
          if (btn.dataset.ok === '1') {
            const first = this.awardLearningTask(item.id, isMath ? 'Математика' : 'Загадки', item.title || item.answer, isMath ? 25 : 20, 25);
            fb.style.color = '#4ade80';
            fb.textContent = (first ? 'Браво! +1 Зірка Знань! ' : 'Правильно! ') + (item.explanation || item.answer);
          } else {
            if (window.SPIRIT_GUARD) {
              window.SPIRIT_GUARD.applyWrongAnswerLock(qLockKey, body, fb, '.sp-lh-opt');
              setTimeout(() => this.openQuizItem(key, idx), 950);
            }
          }
        };
      });
    }

    openPoem(idx) {
      const p = (this.getCatalog().poems || [])[idx];
      if (!p) return;
      const body = document.getElementById('sp-lh-body');
      const done = Boolean(this.doneIds[p.id]);
      body.innerHTML = `
        <button class="sp-lh-tab" onclick="window.SPIRIT_LEARNING_HUB.renderList()" style="margin-bottom:10px;">← Назад до віршиків</button>
        <div style="font-weight:900; font-size:1.05rem; color:#f9a8d4; margin-bottom:8px;">${stripEmoji(p.title)}</div>
        <div style="font-size:1rem; line-height:1.7; background:rgba(255,255,255,0.06); padding:16px 18px; border-radius:14px; border-left:3px solid #f472b6; white-space:pre-line; margin-bottom:12px;">
          ${(p.lines || [p.text || '']).join('\n')}
        </div>
        <div style="display:flex; gap:9px; flex-wrap:wrap;">
          <button class="sp-lh-tab active" id="lh-poem-listen" style="border-color:#facc15; color:#fef08a;">Послухати віршик (−20 монет)</button>
          <button class="sp-lh-tab" style="border-color:#4ade80; color:#bbf7d0;" id="lh-poem-done">${done ? 'Віршик вже підтверджено!' : 'Я прочитала віршик! (PIN батьків)'}</button>
        </div>
        <div id="lh-fb" style="min-height:22px; font-weight:800; margin-top:8px;"></div>
      `;
      body.querySelector('#lh-poem-listen').onclick = () => {
        const txt = p.voiceText || (p.lines ? p.lines.join('. ') : (p.text || ''));
        if (window.roblox3D && window.roblox3D.speakTaskPaid) window.roblox3D.speakTaskPaid(txt, 'uk-UA', 20);
        else this.speak(txt, 'uk-UA');
      };
      body.querySelector('#lh-poem-done').onclick = () => {
        const approvePoem = () => {
          const first = this.awardLearningTask(p.id, 'Віршик', p.title, 20, 25);
          const fb = document.getElementById('lh-fb');
          if (fb) {
            fb.style.color = '#4ade80';
            fb.textContent = first ? 'Молодець! Батьки підтвердили віршик! +20 монет і +1 Зірка Знань!' : 'Чудове читання!';
          }
        };
        if (done) approvePoem();
        else if (window.SPIRIT_GUARD) window.SPIRIT_GUARD.requireParentPin(`Віршик: ${stripEmoji(p.title)}`, approvePoem);
        else approvePoem();
      };
    }
  }

  window.SPIRIT_LEARNING_HUB = new SpiritLearningHub();
})();
