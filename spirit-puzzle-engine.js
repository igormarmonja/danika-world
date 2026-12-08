// ============================================================================
// SPIRITFARER EDUCATIONAL PUZZLE ENGINE (v20261206_2)
// 6 справжніх тактильних навчальних міні-ігор (НЕ просто тест А/Б/В!):
// 1. safe_dial    — Кодовий Сейф Математики (3 барабани цифр 0-9 + підказки)
// 2. word_builder — Конструктор Англійських Слів із літер-плиток + вимова EN
// 3. match_pairs  — Іспансько-Англійсько-Українські Пари (з'єднання карток)
// 4. science_mix  — Лабораторія Алхімії Кольорів (змішування колб у казані)
// 5. logic_seq    — Логічний Шифр Послідовностей (математичні/логічні ряди)
// 6. clock_set    — Таємний Годинник (виставити стрілки годинника на точний час)
// Підтримує 3 рівні складності: easy (6-7 р.), medium (8-9 р.), hard (10+ р.)!
// ============================================================================

(function () {
  class SpiritPuzzleEngine {
    constructor() {
      this.activePuzzle = null;
      this.onSolvedCb = null;
      this.ensureStylesAndDOM();
    }

    getDifficulty() {
      if (window.SPIRIT_REWARDS && window.SPIRIT_REWARDS.getDifficulty) {
        return window.SPIRIT_REWARDS.getDifficulty();
      }
      return 'medium';
    }

    speak(text, lang = 'en-US') {
      if (!text || typeof window.speechSynthesis === 'undefined') return;
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = lang;
        u.rate = 0.88;
        window.speechSynthesis.speak(u);
      } catch (e) {}
    }

    ensureStylesAndDOM() {
      if (document.getElementById('sp-puzzle-overlay')) return;
      const div = document.createElement('div');
      div.id = 'sp-puzzle-overlay';
      div.innerHTML = `
        <style>
          #sp-puzzle-overlay {
            position: fixed; inset: 0; z-index: 100020;
            background: rgba(7, 11, 22, 0.78); backdrop-filter: blur(10px);
            display: none; align-items: center; justify-content: center; padding: 14px;
            font-family: 'Nunito', -apple-system, sans-serif; color: #f8fafc;
          }
          .sp-pz-card {
            background: linear-gradient(165deg, rgba(24, 34, 58, 0.97), rgba(11, 18, 32, 0.96));
            border: 1.5px solid rgba(125, 211, 252, 0.45);
            border-radius: 22px; max-width: 560px; width: 100%; max-height: 92vh; overflow-y: auto;
            padding: 20px; box-shadow: 0 26px 70px rgba(0,0,0,0.72);
          }
          .sp-pz-head {
            display: flex; justify-content: space-between; align-items: center;
            padding-bottom: 10px; border-bottom: 1px solid rgba(255,255,255,0.12);
          }
          .sp-pz-badge {
            font-size: 0.7rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em;
            color: #7dd3fc; background: rgba(56,189,248,0.16); border: 1px solid rgba(56,189,248,0.35);
            padding: 3px 9px; border-radius: 8px;
          }
          .sp-pz-close {
            background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);
            color: #fff; width: 32px; height: 32px; border-radius: 10px; cursor: pointer;
            font-weight: 900; font-size: 0.95rem;
          }
          .sp-pz-btn {
            background: linear-gradient(135deg, #0284c7, #6366f1); color: #fff;
            border: 1px solid rgba(255,255,255,0.35); border-radius: 12px;
            padding: 10px 18px; font-weight: 800; font-size: 0.9rem; cursor: pointer;
            transition: transform 0.12s;
          }
          .sp-pz-btn:active { transform: scale(0.95); }
          .sp-pz-btn-soft {
            background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.22);
            color: #e2e8f0; border-radius: 10px; padding: 7px 13px; font-weight: 800; font-size: 0.8rem; cursor: pointer;
          }
          /* Кодовий сейф */
          .sp-dial-row { display: flex; justify-content: center; gap: 16px; margin: 16px 0; }
          .sp-dial-col {
            display: flex; flex-direction: column; align-items: center; gap: 6px;
            background: rgba(255,255,255,0.06); border: 1.5px solid rgba(250,204,21,0.45);
            border-radius: 16px; padding: 10px 16px;
          }
          .sp-dial-num { font-size: 2rem; font-weight: 900; color: #fde047; min-width: 34px; text-align: center; }
          .sp-dial-arrow {
            background: rgba(255,255,255,0.14); border: none; color: #fff; width: 38px; height: 30px;
            border-radius: 8px; font-weight: 900; cursor: pointer; font-size: 0.9rem;
          }
          .sp-clue-list {
            background: rgba(15, 23, 42, 0.6); border: 1px solid rgba(255,255,255,0.12);
            border-radius: 14px; padding: 10px 14px; font-size: 0.86rem; line-height: 1.55; margin-top: 10px;
          }
          /* Конструктор слів */
          .sp-word-slots { display: flex; flex-wrap: wrap; justify-content: center; gap: 7px; margin: 14px 0; }
          .sp-letter-slot {
            min-width: 42px; height: 46px; border-radius: 12px;
            border: 2px dashed rgba(125,211,252,0.5); background: rgba(15,23,42,0.55);
            display: flex; align-items: center; justify-content: center;
            font-size: 1.25rem; font-weight: 900; color: #fde047; cursor: pointer;
          }
          .sp-letter-slot.filled { border-style: solid; border-color: #38bdf8; background: rgba(56,189,248,0.2); }
          .sp-letter-pool { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 14px 0; }
          .sp-letter-tile {
            min-width: 44px; height: 46px; border-radius: 12px;
            background: linear-gradient(180deg, #fef3c7, #fde68a); color: #451a03;
            border: 2px solid #d97706; font-size: 1.2rem; font-weight: 900; cursor: pointer;
            box-shadow: 0 4px 0 #b45309;
          }
          .sp-letter-tile:disabled { opacity: 0.25; cursor: default; box-shadow: none; }
          /* Пари слів */
          .sp-match-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 14px 0; }
          .sp-match-card {
            background: rgba(255,255,255,0.08); border: 1.5px solid rgba(255,255,255,0.22);
            border-radius: 12px; padding: 11px 10px; text-align: center; font-weight: 800;
            font-size: 0.88rem; cursor: pointer; color: #f8fafc;
          }
          .sp-match-card.sel { border-color: #fde047; background: rgba(250,204,21,0.22); }
          .sp-match-card.matched { border-color: #4ade80; background: rgba(74,222,128,0.22); color: #bbf7d0; cursor: default; }
          /* Алхімія колб */
          .sp-flask-row { display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; margin: 16px 0; }
          .sp-flask-btn {
            width: 106px; padding: 12px 8px; border-radius: 16px;
            border: 2px solid rgba(255,255,255,0.28); background: rgba(255,255,255,0.08);
            color: #fff; font-weight: 800; font-size: 0.82rem; cursor: pointer;
            display: flex; flex-direction: column; align-items: center; gap: 7px;
          }
          .sp-flask-btn.sel { border-color: #fde047; box-shadow: 0 0 16px rgba(250,204,21,0.45); transform: translateY(-3px); }
          .sp-flask-dot { width: 38px; height: 38px; border-radius: 50%; border: 2px solid #fff; }
          /* Логічний ряд */
          .sp-seq-row { display: flex; justify-content: center; align-items: center; gap: 8px; flex-wrap: wrap; margin: 16px 0; }
          .sp-seq-box {
            min-width: 52px; height: 52px; border-radius: 12px;
            background: rgba(255,255,255,0.1); border: 1.5px solid rgba(125,211,252,0.45);
            display: flex; align-items: center; justify-content: center; font-size: 1.25rem; font-weight: 900;
          }
          .sp-seq-box.qmark { border-color: #fde047; color: #fde047; border-style: dashed; }
          .sp-pz-feedback { min-height: 22px; text-align: center; font-weight: 800; font-size: 0.86rem; margin-top: 8px; color: #fda4af; }
        </style>
        <div class="sp-pz-card">
          <div class="sp-pz-head">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <span class="sp-pz-badge" id="sp-pz-cat">Головоломка</span>
              <span style="font-weight:900; font-size:1rem;" id="sp-pz-title">Загадка</span>
            </div>
            <div style="display:flex; align-items:center; gap:6px;">
              <button class="sp-pz-btn-sec" style="border-color:#facc15; color:#fef08a; padding:5px 10px; font-size:0.74rem;" onclick="window.SPIRIT_PUZZLES.speakCurrentTask()">Озвучити (−20)</button>
              <button class="sp-pz-close" onclick="window.SPIRIT_PUZZLES.close()">✕</button>
            </div>
          </div>
          <div id="sp-pz-body"></div>
          <div class="sp-pz-feedback" id="sp-pz-feedback"></div>
        </div>
      `;
      document.body.appendChild(div);
    }

    speakCurrentTask() {
      const titleEl = document.getElementById('sp-pz-title');
      const bodyEl = document.getElementById('sp-pz-body');
      const txt = `${titleEl ? titleEl.textContent : ''}. ${bodyEl ? bodyEl.innerText : ''}`.slice(0, 420);
      if (window.roblox3D && window.roblox3D.speakTaskPaid) {
        window.roblox3D.speakTaskPaid(txt, 'uk-UA', 20);
      }
    }

    close() {
      const ov = document.getElementById('sp-puzzle-overlay');
      if (ov) ov.style.display = 'none';
      this.activePuzzle = null;
    }

    setFeedback(msg, ok = false) {
      const el = document.getElementById('sp-pz-feedback');
      if (!el) return;
      el.style.color = ok ? '#4ade80' : '#fda4af';
      el.textContent = msg;
    }

    winPuzzle(summaryText, subject) {
      this.setFeedback('Блискуче! Головоломку розгадано!', true);
      if (window.SPIRIT_REWARDS && window.SPIRIT_REWARDS.recordLearning) {
        window.SPIRIT_REWARDS.recordLearning(subject, summaryText);
      }
      if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
      if (window.confetti) window.confetti({ particleCount: 60, spread: 70 });
      const cb = this.onSolvedCb;
      setTimeout(() => {
        this.close();
        if (cb) cb();
      }, 850);
    }

    failPuzzleAttempt(spec, bodyEl, hintMsg) {
      const lockKey = 'pz_' + (spec.shardId || spec.title || 'generic');
      if (window.SPIRIT_GUARD) {
        window.SPIRIT_GUARD.lockFor5Min(lockKey);
        this.setFeedback(hintMsg || window.SPIRIT_GUARD.getLockMessage(lockKey));
        if (bodyEl) bodyEl.innerHTML = window.SPIRIT_GUARD.renderLockedHTML(lockKey);
        if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
      } else {
        this.setFeedback(hintMsg || 'Неправильно! Наступна спроба через 5 хвилин.');
      }
    }

    // Головна точка входу для відкриття будь-якої з 6 інтерактивних головоломок
    open(puzzleSpec, onSolved) {
      this.ensureStylesAndDOM();
      this.activePuzzle = puzzleSpec;
      this.onSolvedCb = onSolved;
      this.setFeedback('');

      const diff = this.getDifficulty();
      const catEl = document.getElementById('sp-pz-cat');
      const titleEl = document.getElementById('sp-pz-title');
      const bodyEl = document.getElementById('sp-pz-body');
      const ov = document.getElementById('sp-puzzle-overlay');

      if (titleEl) titleEl.textContent = puzzleSpec.title || 'Таємна Головоломка';
      if (ov) ov.style.display = 'flex';

      const lockKey = 'pz_' + (puzzleSpec.shardId || puzzleSpec.title || 'generic');
      if (window.SPIRIT_GUARD && window.SPIRIT_GUARD.isLocked(lockKey)) {
        if (catEl) catEl.textContent = 'Пауза 5 хв';
        bodyEl.innerHTML = window.SPIRIT_GUARD.renderLockedHTML(lockKey);
        return;
      }

      if (puzzleSpec.kind === 'safe_dial') {
        if (catEl) catEl.textContent = 'Математичний Сейф';
        this.renderSafeDial(bodyEl, puzzleSpec, diff);
      } else if (puzzleSpec.kind === 'word_builder') {
        if (catEl) catEl.textContent = 'English Builder';
        this.renderWordBuilder(bodyEl, puzzleSpec, diff);
      } else if (puzzleSpec.kind === 'match_pairs') {
        if (catEl) catEl.textContent = 'ES / EN Пари';
        this.renderMatchPairs(bodyEl, puzzleSpec, diff);
      } else if (puzzleSpec.kind === 'science_mix') {
        if (catEl) catEl.textContent = 'Лабораторія Науки';
        this.renderScienceMix(bodyEl, puzzleSpec);
      } else if (puzzleSpec.kind === 'logic_seq') {
        if (catEl) catEl.textContent = 'Логічний Шифр';
        this.renderLogicSeq(bodyEl, puzzleSpec, diff);
      } else if (puzzleSpec.kind === 'clock_set') {
        if (catEl) catEl.textContent = 'Механізм Годинника';
        this.renderClockSet(bodyEl, puzzleSpec, diff);
      }
    }

    // 1. КОДОВИЙ СЕЙФ МАТЕМАТИКИ (3 барабани цифр + адаптивна складність)
    renderSafeDial(bodyEl, spec, diff) {
      const cfg = (spec.byDiff && spec.byDiff[diff]) || spec.defaultCfg || {
        code: [5, 8, 4],
        clues: ['Цифра 1: Скільки буде 2 + 3?', 'Цифра 2: Скільки лапок у 2 песиків?', 'Цифра 3: Скільки буде 10 - 6?']
      };
      const dials = [0, 0, 0];
      const redraw = () => {
        bodyEl.innerHTML = `
          <div style="font-size:0.86rem; color:#cbd5e1; margin-top:10px;">
            Вистав правильний 3-значний код на барабанах сейфа, розв’язавши 3 підказки:
          </div>
          <div class="sp-clue-list">
            ${cfg.clues.map(c => `<div>• ${c}</div>`).join('')}
          </div>
          <div class="sp-dial-row">
            ${dials.map((v, i) => `
              <div class="sp-dial-col">
                <button class="sp-dial-arrow" data-idx="${i}" data-d="1">▲</button>
                <div class="sp-dial-num">${v}</div>
                <button class="sp-dial-arrow" data-idx="${i}" data-d="-1">▼</button>
              </div>
            `).join('')}
          </div>
          <div style="text-align:center;">
            <button class="sp-pz-btn" id="sp-safe-check">Відімкнути Сейф</button>
          </div>
        `;
        bodyEl.querySelectorAll('.sp-dial-arrow').forEach(btn => {
          btn.onclick = () => {
            const idx = Number(btn.dataset.idx), d = Number(btn.dataset.d);
            dials[idx] = (dials[idx] + d + 10) % 10;
            if (window.soundFX && window.soundFX.playClick) window.soundFX.playClick();
            redraw();
          };
        });
        bodyEl.querySelector('#sp-safe-check').onclick = () => {
          if (dials[0] === cfg.code[0] && dials[1] === cfg.code[1] && dials[2] === cfg.code[2]) {
            this.winPuzzle(`Сейф відімкнено (код ${cfg.code.join('')})`, 'Математика');
          } else {
            this.failPuzzleAttempt(spec, bodyEl, 'Код не підійшов! Наступна спроба через 5 хвилин.');
          }
        };
      };
      redraw();
    }

    // 2. КОНСТРУКТОР АНГЛІЙСЬКИХ СЛІВ З ЛІТЕР-ПЛИТОК + ЖИВА ВИМОВА
    renderWordBuilder(bodyEl, spec, diff) {
      const cfg = (spec.byDiff && spec.byDiff[diff]) || spec.defaultCfg || {
        word: 'APPLE', ua: 'Яблуко', hint: 'Смачний соковитий фрукт'
      };
      const target = cfg.word.toUpperCase();
      const letters = target.split('').map((ch, idx) => ({ ch, idx, used: false }));
      // Перемішуємо детерміновано/випадково так, щоб не збігалося з оригіналом
      for (let i = letters.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [letters[i], letters[j]] = [letters[j], letters[i]];
      }
      const chosen = [];

      const redraw = () => {
        bodyEl.innerHTML = `
          <div style="text-align:center; margin-top:12px;">
            <div style="font-size:0.86rem; color:#cbd5e1;">Склади англійське слово для перекладу:</div>
            <div style="font-size:1.35rem; font-weight:900; color:#fde047; margin:6px 0;">${cfg.ua}</div>
            <div style="font-size:0.8rem; color:#94a3b8;">Підказка: ${cfg.hint}</div>
            <button class="sp-pz-btn-soft" id="sp-wb-listen" style="margin-top:8px;">Прослухати слово англійською</button>
          </div>
          <div class="sp-word-slots">
            ${target.split('').map((_, sIdx) => {
              const item = chosen[sIdx];
              return `<div class="sp-letter-slot ${item ? 'filled' : ''}" data-sidx="${sIdx}">${item ? item.ch : ''}</div>`;
            }).join('')}
          </div>
          <div class="sp-letter-pool">
            ${letters.map((lt, pIdx) => `
              <button class="sp-letter-tile" data-pidx="${pIdx}" ${lt.used ? 'disabled' : ''}>${lt.ch}</button>
            `).join('')}
          </div>
          <div style="display:flex; justify-content:center; gap:10px;">
            <button class="sp-pz-btn-soft" id="sp-wb-clear">Очистити</button>
            <button class="sp-pz-btn" id="sp-wb-check">Перевірити слово</button>
          </div>
        `;
        bodyEl.querySelector('#sp-wb-listen').onclick = () => this.speak(target.toLowerCase(), 'en-US');
        bodyEl.querySelector('#sp-wb-clear').onclick = () => {
          chosen.length = 0; letters.forEach(l => { l.used = false; }); redraw();
        };
        bodyEl.querySelectorAll('.sp-letter-tile').forEach(btn => {
          btn.onclick = () => {
            const l = letters[Number(btn.dataset.pidx)];
            if (l.used || chosen.length >= target.length) return;
            l.used = true; chosen.push(l);
            if (window.soundFX && window.soundFX.playClick) window.soundFX.playClick();
            redraw();
          };
        });
        bodyEl.querySelectorAll('.sp-letter-slot.filled').forEach(slot => {
          slot.onclick = () => {
            const idx = Number(slot.dataset.sidx);
            const removed = chosen.splice(idx, 1)[0];
            if (removed) removed.used = false;
            redraw();
          };
        });
        bodyEl.querySelector('#sp-wb-check').onclick = () => {
          const built = chosen.map(x => x.ch).join('');
          if (built === target) {
            this.speak(target.toLowerCase(), 'en-US');
            this.winPuzzle(`Англійське слово: ${target} (${cfg.ua})`, 'Англійська');
          } else {
            this.failPuzzleAttempt(spec, bodyEl, 'Слово складено неправильно! Наступна спроба через 5 хвилин.');
          }
        };
      };
      redraw();
    }

    // 3. ІСПАНСЬКО-АНГЛІЙСЬКІ ПАРИ (З'ЄДНАННЯ КАРТОК)
    renderMatchPairs(bodyEl, spec) {
      const pairs = spec.pairs || [
        { left: 'El Sol (ES)', right: 'Sun — Сонце', speak: 'Sun' },
        { left: 'El Perro (ES)', right: 'Dog — Песик', speak: 'Dog' },
        { left: 'La Leche (ES)', right: 'Milk — Молоко', speak: 'Milk' },
        { left: 'El Mar (ES)', right: 'Sea — Море', speak: 'Sea' }
      ];
      const lefts = pairs.map((p, i) => ({ id: i, text: p.left, speak: p.speak }));
      const rights = pairs.map((p, i) => ({ id: i, text: p.right, speak: p.speak })).sort(() => Math.random() - 0.5);
      let selL = null;
      const matched = new Set();

      const redraw = () => {
        bodyEl.innerHTML = `
          <div style="font-size:0.86rem; color:#cbd5e1; margin-top:10px; text-align:center;">
            Обери слово зліва, а потім його правильну пару справа (${matched.size} / ${pairs.length}):
          </div>
          <div class="sp-match-grid">
            <div style="display:flex; flex-direction:column; gap:8px;">
              ${lefts.map(l => `
                <button class="sp-match-card ${matched.has(l.id) ? 'matched' : (selL === l.id ? 'sel' : '')}" data-lid="${l.id}">${l.text}</button>
              `).join('')}
            </div>
            <div style="display:flex; flex-direction:column; gap:8px;">
              ${rights.map(r => `
                <button class="sp-match-card ${matched.has(r.id) ? 'matched' : ''}" data-rid="${r.id}">${r.text}</button>
              `).join('')}
            </div>
          </div>
        `;
        bodyEl.querySelectorAll('[data-lid]').forEach(b => {
          b.onclick = () => {
            const id = Number(b.dataset.lid);
            if (matched.has(id)) return;
            selL = id;
            if (window.soundFX && window.soundFX.playClick) window.soundFX.playClick();
            redraw();
          };
        });
        bodyEl.querySelectorAll('[data-rid]').forEach(b => {
          b.onclick = () => {
            const id = Number(b.dataset.rid);
            if (matched.has(id) || selL === null) return;
            if (id === selL) {
              matched.add(id);
              this.speak(pairs[id].speak, 'en-US');
              selL = null;
              this.setFeedback('Правильна пара!', true);
              redraw();
              if (matched.size === pairs.length) {
                this.winPuzzle(`З’єднано ${pairs.length} мовні пари (${pairs.map(p => p.speak).join(', ')})`, 'Іспанська + Англійська');
              }
            } else {
              this.failPuzzleAttempt(spec, bodyEl, 'Картки не збіглися! Наступна спроба через 5 хвилин.');
            }
          };
        });
      };
      redraw();
    }

    // 4. ЛАБОРАТОРІЯ АЛХІМІЇ КОЛЬОРІВ ТА НАУКИ
    renderScienceMix(bodyEl, spec) {
      const targetName = spec.targetName || 'Зелений (Green)';
      const needPair = (spec.needPair || ['blue', 'yellow']).slice().sort().join('+');
      const flasks = [
        { id: 'red',    label: 'Червоний (Red)',    color: '#ef4444' },
        { id: 'blue',   label: 'Синій (Blue)',      color: '#3b82f6' },
        { id: 'yellow', label: 'Жовтий (Yellow)',   color: '#facc15' },
        { id: 'white',  label: 'Білий (White)',     color: '#f8fafc' }
      ];
      let picked = [];

      const redraw = () => {
        bodyEl.innerHTML = `
          <div style="text-align:center; margin-top:12px;">
            <div style="font-size:0.88rem; color:#cbd5e1;">Обери <b>2 колби</b>, щоб змішати їх у казані та отримати колір:</div>
            <div style="font-size:1.3rem; font-weight:900; color:#fde047; margin:8px 0;">${targetName}</div>
          </div>
          <div class="sp-flask-row">
            ${flasks.map(f => `
              <button class="sp-flask-btn ${picked.includes(f.id) ? 'sel' : ''}" data-fid="${f.id}">
                <span class="sp-flask-dot" style="background:${f.color};"></span>
                <span>${f.label}</span>
              </button>
            `).join('')}
          </div>
          <div style="text-align:center;">
            <button class="sp-pz-btn" id="sp-mix-go">Змішати у казані!</button>
          </div>
        `;
        bodyEl.querySelectorAll('.sp-flask-btn').forEach(b => {
          b.onclick = () => {
            const id = b.dataset.fid;
            if (picked.includes(id)) picked = picked.filter(x => x !== id);
            else if (picked.length < 2) picked.push(id);
            else picked = [picked[1], id];
            if (window.soundFX && window.soundFX.playClick) window.soundFX.playClick();
            redraw();
          };
        });
        bodyEl.querySelector('#sp-mix-go').onclick = () => {
          if (picked.length < 2) { this.setFeedback('Обери рівно 2 колби!'); return; }
          if (picked.slice().sort().join('+') === needPair) {
            this.winPuzzle(`Алхімія: отримано ${targetName}`, 'Наука');
          } else {
            this.failPuzzleAttempt(spec, bodyEl, 'Вийшов інший колір! Наступна спроба через 5 хвилин.');
          }
        };
      };
      redraw();
    }

    // 5. ЛОГІЧНИЙ ШИФР ПОСЛІДОВНОСТЕЙ
    renderLogicSeq(bodyEl, spec, diff) {
      const cfg = (spec.byDiff && spec.byDiff[diff]) || spec.defaultCfg || {
        seq: ['2', '4', '6', '8', '?'], answer: '10', options: ['9', '10', '12'], hint: 'Кожне наступне число більше на 2'
      };
      bodyEl.innerHTML = `
        <div style="text-align:center; margin-top:12px; font-size:0.88rem; color:#cbd5e1;">
          Знайди закономірність і обери число, яке має стояти замість «?»:
        </div>
        <div class="sp-seq-row">
          ${cfg.seq.map(item => `<div class="sp-seq-box ${item === '?' ? 'qmark' : ''}">${item}</div>`).join('')}
        </div>
        <div style="text-align:center; font-size:0.78rem; color:#94a3b8; margin-bottom:14px;">Підказка: ${cfg.hint}</div>
        <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap;">
          ${cfg.options.map(opt => `<button class="sp-pz-btn" data-opt="${opt}" style="min-width:86px; font-size:1.1rem;">${opt}</button>`).join('')}
        </div>
      `;
      bodyEl.querySelectorAll('[data-opt]').forEach(btn => {
        btn.onclick = () => {
          if (btn.dataset.opt === String(cfg.answer)) {
            this.winPuzzle(`Логічний ряд: ${cfg.seq.join(', ')} → ${cfg.answer}`, 'Логіка');
          } else {
            this.failPuzzleAttempt(spec, bodyEl, 'Неправильне число! Наступна спроба через 5 хвилин.');
          }
        };
      });
    }

    // 6. ТАЄМНИЙ ГОДИННИК (ВІЗУАЛЬНІ СТРІЛКИ ГОДИННИКА)
    renderClockSet(bodyEl, spec, diff) {
      const cfg = (spec.byDiff && spec.byDiff[diff]) || spec.defaultCfg || {
        targetH: 3, targetM: 30, prompt: 'Вистав на годиннику рівно 3:30 (три години тридцять хвилин)!'
      };
      let h = 12, m = 0;

      const redraw = () => {
        const minDeg = m * 6;
        const hrDeg = (h % 12) * 30 + m * 0.5;
        const pad = (n) => (n < 10 ? '0' + n : '' + n);
        bodyEl.innerHTML = `
          <div style="text-align:center; margin-top:10px; font-size:0.9rem; font-weight:800; color:#fde047;">${cfg.prompt}</div>
          <div style="display:flex; justify-content:center; margin:14px 0;">
            <svg width="168" height="168" viewBox="0 0 160 160">
              <circle cx="80" cy="80" r="72" fill="#0f172a" stroke="#fde047" stroke-width="4"/>
              ${[12,1,2,3,4,5,6,7,8,9,10,11].map((num, idx) => {
                const a = (idx * 30 - 90) * Math.PI / 180;
                return `<text x="${80 + Math.cos(a) * 54}" y="${80 + Math.sin(a) * 54 + 5}" fill="#e2e8f0" font-size="13" font-weight="800" text-anchor="middle">${num}</text>`;
              }).join('')}
              <line x1="80" y1="80" x2="${80 + Math.sin(hrDeg * Math.PI / 180) * 36}" y2="${80 - Math.cos(hrDeg * Math.PI / 180) * 36}" stroke="#38bdf8" stroke-width="5.5" stroke-linecap="round"/>
              <line x1="80" y1="80" x2="${80 + Math.sin(minDeg * Math.PI / 180) * 50}" y2="${80 - Math.cos(minDeg * Math.PI / 180) * 50}" stroke="#f472b6" stroke-width="3.5" stroke-linecap="round"/>
              <circle cx="80" cy="80" r="5" fill="#fde047"/>
            </svg>
          </div>
          <div style="text-align:center; font-size:1.3rem; font-weight:900; color:#7dd3fc; margin-bottom:10px;">${h}:${pad(m)}</div>
          <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap; margin-bottom:12px;">
            <button class="sp-pz-btn-soft" id="clk-h">+1 година</button>
            <button class="sp-pz-btn-soft" id="clk-m">+15 хвилин</button>
          </div>
          <div style="text-align:center;">
            <button class="sp-pz-btn" id="clk-check">Перевірити час</button>
          </div>
        `;
        bodyEl.querySelector('#clk-h').onclick = () => { h = (h % 12) + 1; if (window.soundFX && window.soundFX.playClick) window.soundFX.playClick(); redraw(); };
        bodyEl.querySelector('#clk-m').onclick = () => { m = (m + 15) % 60; if (m === 0) h = (h % 12) + 1; if (window.soundFX && window.soundFX.playClick) window.soundFX.playClick(); redraw(); };
        bodyEl.querySelector('#clk-check').onclick = () => {
          if (h === cfg.targetH && m === cfg.targetM) {
            this.winPuzzle(`Годинник налаштовано на ${h}:${pad(m)}`, 'Час і Математика');
          } else {
            this.failPuzzleAttempt(spec, bodyEl, 'Стрілки показують інший час! Наступна спроба через 5 хвилин.');
          }
        };
      };
      redraw();
    }
  }

  window.SPIRIT_PUZZLES = new SpiritPuzzleEngine();
})();
