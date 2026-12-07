// ============================================================================
// SPIRITFARER INTERACTIVE SCHOOL ACTIVITIES (v20261207_5)
// 1. SPIRIT_CHALKBOARD — Жива шкільна дошка: малювання/письмо крейдою + текст,
//    малюнок Даніки ОДРАЗУ відображається на реальній зеленій дошці в класі!
// 2. SPIRIT_MUSIC_NOTES — Партитура на сцені: нотний стан (скрипковий ключ),
//    живий синтезатор піаніно (До–Сі–До²), вікторина «Вгадай ноту» + Вільне піаніно!
// ============================================================================

(function () {
  const CHALK_SAVE_KEY = 'danika_chalkboard_art_v1';

  // ==========================================================================
  // 1. ІНТЕРАКТИВНА ШКІЛЬНА ДОШКА (МАЛЮВАННЯ КРЕЙДОЮ + ТЕКСТ НА СТІНІ КЛАСУ!)
  // ==========================================================================
  class SpiritChalkboard {
    constructor() {
      this.isOpen = false;
      this.color = '#f8fafc';
      this.brushSize = 10;
      this.isEraser = false;
      this.drawing = false;
      this.pts = [];
      this.wallImage = null;
      this.textRowY = 132;
      this.ensureDOM();
      this.loadSavedArt();
    }

    ensureDOM() {
      if (document.getElementById('sp-chalk-overlay')) return;
      const div = document.createElement('div');
      div.id = 'sp-chalk-overlay';
      div.innerHTML = `
        <style>
          #sp-chalk-overlay {
            position: fixed; inset: 0; z-index: 100023;
            background: rgba(6, 11, 24, 0.88);
            display: none; align-items: center; justify-content: center; padding: 14px;
            font-family: 'Nunito', -apple-system, sans-serif; color: #f8fafc;
          }
          .sp-chk-card {
            background: linear-gradient(165deg, rgba(24, 34, 58, 0.97), rgba(11, 18, 32, 0.97));
            border: 1.5px solid rgba(167, 243, 208, 0.45);
            border-radius: 22px; max-width: 760px; width: 100%; max-height: 94vh; overflow-y: auto;
            padding: 18px; box-shadow: 0 28px 72px rgba(0,0,0,0.75);
          }
          .sp-chk-frame {
            position: relative; width: 100%; aspect-ratio: 725 / 270;
            background: radial-gradient(circle at 50% 40%, #3d6b50, #284b37);
            border: 9px solid #8c5a32; border-radius: 10px;
            box-shadow: inset 0 0 26px rgba(0,0,0,0.45), 0 8px 24px rgba(0,0,0,0.5);
            overflow: hidden; margin: 12px 0; touch-action: none;
          }
          #sp-chalk-canvas {
            width: 100%; height: 100%; display: block; cursor: crosshair; touch-action: none;
          }
          .sp-chk-bar {
            display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
          }
          .sp-chk-swatches { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
          .sp-chk-dot {
            width: 30px; height: 30px; border-radius: 50%; cursor: pointer;
            border: 2.5px solid rgba(255,255,255,0.45); transition: transform 0.12s;
          }
          .sp-chk-dot.active { border-color: #fde047; transform: scale(1.16); box-shadow: 0 0 12px rgba(250,204,21,0.65); }
          .sp-chk-btn {
            background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.24);
            color: #f8fafc; border-radius: 10px; padding: 7px 12px; font-weight: 800; font-size: 0.8rem; cursor: pointer;
          }
          .sp-chk-btn.active { background: rgba(56,189,248,0.28); border-color: #7dd3fc; }
          .sp-chk-btn-ok {
            background: linear-gradient(135deg, #059669, #10b981); border: 1px solid rgba(255,255,255,0.35);
            color: #fff; border-radius: 10px; padding: 8px 16px; font-weight: 900; font-size: 0.84rem; cursor: pointer;
          }
          .sp-chk-input {
            flex: 1; min-width: 180px; background: rgba(15,23,42,0.75); border: 1px solid rgba(255,255,255,0.25);
            color: #fff; border-radius: 10px; padding: 8px 12px; font-weight: 700; font-size: 0.88rem;
          }
        </style>
        <div class="sp-chk-card">
          <div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:8px; border-bottom:1px solid rgba(255,255,255,0.12);">
            <div>
              <div style="font-weight:900; font-size:1.05rem; color:#a7f3d0;">Шкільна Дошка Класу • Малюй та пиши крейдою!</div>
              <div style="font-size:0.75rem; color:#cbd5e1;">Усе, що ти напишеш або намалюєш, одразу з’явиться на дошці в класі!</div>
            </div>
            <button class="sp-chk-btn" onclick="window.SPIRIT_CHALKBOARD.close()">✕</button>
          </div>

          <div class="sp-chk-frame">
            <canvas id="sp-chalk-canvas" width="1450" height="540"></canvas>
          </div>

          <div class="sp-chk-bar" style="margin-bottom:10px;">
            <div class="sp-chk-swatches" id="sp-chk-colors">
              ${[
                { hex: '#f8fafc', title: 'Біла крейда' },
                { hex: '#fef08a', title: 'Жовта крейда' },
                { hex: '#7dd3fc', title: 'Блакитна крейда' },
                { hex: '#f9a8d4', title: 'Рожева крейда' },
                { hex: '#86efac', title: 'М’ятна крейда' },
                { hex: '#fdba74', title: 'Помаранчева крейда' }
              ].map((c, idx) => `
                <button class="sp-chk-dot ${idx === 0 ? 'active' : ''}" style="background:${c.hex};" title="${c.title}"
                        onclick="window.SPIRIT_CHALKBOARD.pickColor('${c.hex}', this)"></button>
              `).join('')}
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button class="sp-chk-btn active" id="chk-sz-sm" onclick="window.SPIRIT_CHALKBOARD.setSize(10)">Тонка</button>
              <button class="sp-chk-btn" id="chk-sz-lg" onclick="window.SPIRIT_CHALKBOARD.setSize(22)">Товста</button>
              <button class="sp-chk-btn" id="chk-eraser" onclick="window.SPIRIT_CHALKBOARD.toggleEraser()">Губка</button>
              <button class="sp-chk-btn" onclick="window.SPIRIT_CHALKBOARD.clearBoard()">Очистити</button>
            </div>
          </div>

          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <input id="sp-chk-text" class="sp-chk-input" maxlength="38" placeholder="Або введи текст (напр. Привіт! Hola! 5 + 5 = 10)">
            <button class="sp-chk-btn" onclick="window.SPIRIT_CHALKBOARD.stampText()">Написати крейдою</button>
            <button class="sp-chk-btn-ok" onclick="window.SPIRIT_CHALKBOARD.close()">Зберегти на дошці</button>
          </div>
        </div>
      `;
      document.body.appendChild(div);
      this.bindDrawing();
    }

    bindDrawing() {
      const canvas = document.getElementById('sp-chalk-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');

      const getPos = (e) => {
        const r = canvas.getBoundingClientRect();
        return {
          x: (e.clientX - r.left) * (canvas.width / r.width),
          y: (e.clientY - r.top) * (canvas.height / r.height)
        };
      };

      const applyStrokeStyle = () => {
        if (this.isEraser) {
          ctx.globalCompositeOperation = 'destination-out';
          ctx.strokeStyle = 'rgba(0,0,0,1)';
          ctx.lineWidth = 54;
          ctx.shadowBlur = 0;
          ctx.globalAlpha = 1;
        } else {
          ctx.globalCompositeOperation = 'source-over';
          ctx.strokeStyle = this.color;
          ctx.lineWidth = this.brushSize;
          ctx.shadowColor = this.color;
          ctx.shadowBlur = 3;
          ctx.globalAlpha = 0.94;
        }
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      };

      const pushPoint = (pt) => {
        const prev = this.pts[this.pts.length - 1];
        if (prev && Math.hypot(pt.x - prev.x, pt.y - prev.y) < 1.5) return;
        this.pts.push(pt);
        const n = this.pts.length;
        ctx.save();
        applyStrokeStyle();
        ctx.beginPath();
        if (n === 1) {
          ctx.moveTo(pt.x, pt.y);
          ctx.lineTo(pt.x + 0.4, pt.y + 0.4);
        } else if (n === 2) {
          const m = { x: (this.pts[0].x + this.pts[1].x) * 0.5, y: (this.pts[0].y + this.pts[1].y) * 0.5 };
          ctx.moveTo(this.pts[0].x, this.pts[0].y);
          ctx.lineTo(m.x, m.y);
        } else {
          // Плавна квадратична крива Безьє через середні точки — 0 ламаних сегментів!
          const p0 = this.pts[n - 3], p1 = this.pts[n - 2], p2 = this.pts[n - 1];
          const m1 = { x: (p0.x + p1.x) * 0.5, y: (p0.y + p1.y) * 0.5 };
          const m2 = { x: (p1.x + p2.x) * 0.5, y: (p1.y + p2.y) * 0.5 };
          ctx.moveTo(m1.x, m1.y);
          ctx.quadraticCurveTo(p1.x, p1.y, m2.x, m2.y);
        }
        ctx.stroke();
        ctx.restore();
      };

      canvas.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        canvas.setPointerCapture(e.pointerId);
        this.drawing = true;
        this.pts = [];
        pushPoint(getPos(e));
      });
      canvas.addEventListener('pointermove', (e) => {
        if (!this.drawing) return;
        e.preventDefault();
        const evs = (typeof e.getCoalescedEvents === 'function') ? e.getCoalescedEvents() : [e];
        if (evs && evs.length) {
          for (let i = 0; i < evs.length; i++) pushPoint(getPos(evs[i]));
        } else {
          pushPoint(getPos(e));
        }
      });
      const stop = () => {
        if (!this.drawing) return;
        const n = this.pts.length;
        if (n >= 2) {
          const p1 = this.pts[n - 2], p2 = this.pts[n - 1];
          const m = { x: (p1.x + p2.x) * 0.5, y: (p1.y + p2.y) * 0.5 };
          ctx.save();
          applyStrokeStyle();
          ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
          ctx.restore();
        }
        this.drawing = false;
        this.pts = [];
        this.saveArt();
      };
      canvas.addEventListener('pointerup', stop);
      canvas.addEventListener('pointercancel', stop);
    }

    pickColor(hex, btn) {
      this.color = hex;
      this.isEraser = false;
      const er = document.getElementById('chk-eraser');
      if (er) er.classList.remove('active');
      document.querySelectorAll('.sp-chk-dot').forEach(b => b.classList.remove('active'));
      if (btn) btn.classList.add('active');
    }

    setSize(sz) {
      this.brushSize = sz;
      this.isEraser = false;
      const sm = document.getElementById('chk-sz-sm'), lg = document.getElementById('chk-sz-lg'), er = document.getElementById('chk-eraser');
      if (sm) sm.classList.toggle('active', sz <= 12);
      if (lg) lg.classList.toggle('active', sz > 12);
      if (er) er.classList.remove('active');
    }

    toggleEraser() {
      this.isEraser = !this.isEraser;
      const er = document.getElementById('chk-eraser');
      if (er) er.classList.toggle('active', this.isEraser);
    }

    clearBoard() {
      const canvas = document.getElementById('sp-chalk-canvas');
      if (!canvas) return;
      canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
      this.textRowY = 132;
      this.saveArt();
    }

    stampText() {
      const inp = document.getElementById('sp-chk-text');
      const canvas = document.getElementById('sp-chalk-canvas');
      if (!inp || !canvas) return;
      const txt = inp.value.trim();
      if (!txt) return;
      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.font = '800 68px "Nunito", sans-serif';
      ctx.fillStyle = this.color;
      ctx.shadowColor = this.color;
      ctx.shadowBlur = 5;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, canvas.width * 0.5, this.textRowY);
      ctx.restore();
      this.textRowY += 96;
      if (this.textRowY > canvas.height - 64) this.textRowY = 132;
      inp.value = '';
      this.saveArt();
      if (window.soundFX && window.soundFX.playSparkle) window.soundFX.playSparkle();
    }

    saveArt() {
      const canvas = document.getElementById('sp-chalk-canvas');
      if (!canvas) return;
      try {
        const url = canvas.toDataURL('image/png');
        localStorage.setItem(CHALK_SAVE_KEY, url);
        const im = new Image();
        im.onload = () => { this.wallImage = im; };
        im.src = url;
      } catch (e) {}
    }

    loadSavedArt() {
      try {
        const url = localStorage.getItem(CHALK_SAVE_KEY);
        if (!url) return;
        const im = new Image();
        im.onload = () => {
          this.wallImage = im;
          const canvas = document.getElementById('sp-chalk-canvas');
          if (canvas) {
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
          }
        };
        im.src = url;
      } catch (e) {}
    }

    open() {
      this.ensureDOM();
      this.isOpen = true;
      document.getElementById('sp-chalk-overlay').style.display = 'flex';
      if (window.soundFX && window.soundFX.playClick) window.soundFX.playClick();
    }

    close() {
      this.isOpen = false;
      this.saveArt();
      const ov = document.getElementById('sp-chalk-overlay');
      if (ov) ov.style.display = 'none';
    }
  }

  window.SPIRIT_CHALKBOARD = new SpiritChalkboard();

  // ==========================================================================
  // 2. ІНТЕРАКТИВНА ПАРТИТУРА ТА ЗАВДАННЯ НА ЗНАННЯ НОТ + ЖИВЕ ПІАНІНО!
  // ==========================================================================
  // Нотний стан (5 ліній: E4=116, G4=100, B4=84, D5=68, F5=52; крок 8px)
  const NOTES = [
    { id: 'C4', ua: 'До',   intl: 'C', freq: 261.63, y: 132, ledger: true,  desc: 'На першій додатковій лінійці знизу' },
    { id: 'D4', ua: 'Ре',   intl: 'D', freq: 293.66, y: 124, ledger: false, desc: 'Просто під першою лінійкою' },
    { id: 'E4', ua: 'Мі',   intl: 'E', freq: 329.63, y: 116, ledger: false, desc: 'На першій лінійці знизу' },
    { id: 'F4', ua: 'Фа',   intl: 'F', freq: 349.23, y: 108, ledger: false, desc: 'Між 1-ю та 2-ю лінійками' },
    { id: 'G4', ua: 'Соль', intl: 'G', freq: 392.00, y: 100, ledger: false, desc: 'На другій лінійці (де завиток скрипкового ключа!)' },
    { id: 'A4', ua: 'Ля',   intl: 'A', freq: 440.00, y: 92,  ledger: false, desc: 'Між 2-ю та 3-ю лінійками' },
    { id: 'B4', ua: 'Сі',   intl: 'B', freq: 493.88, y: 84,  ledger: false, desc: 'На третій (середній) лінійці' },
    { id: 'C5', ua: 'До²',  intl: 'C5',freq: 523.25, y: 76,  ledger: false, desc: 'Висока До — між 3-ю та 4-ю лінійками' }
  ];

  class SpiritMusicNotes {
    constructor() {
      this.audioCtx = null;
      this.mode = 'quiz'; // 'quiz' | 'free'
      this.targetNote = NOTES[0];
      this.freeNote = NOTES[0];
      this.showHintLadder = false;
      this.solvedCount = 0;
      this.ensureDOM();
    }

    playTone(freq, duration = 0.65) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!this.audioCtx) this.audioCtx = new AC();
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
        const now = this.audioCtx.currentTime;
        const osc1 = this.audioCtx.createOscillator();
        const osc2 = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc1.type = 'triangle';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(freq, now);
        osc2.frequency.setValueAtTime(freq * 2, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.32, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        osc1.connect(gain); osc2.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc1.start(now); osc2.start(now);
        osc1.stop(now + duration + 0.04); osc2.stop(now + duration + 0.04);
      } catch (e) {}
    }

    playSuccessChord() {
      [261.63, 329.63, 392.00, 523.25].forEach((f, i) => {
        setTimeout(() => this.playTone(f, 0.45), i * 85);
      });
    }

    renderStaffSVG(activeNote, showLadder = false) {
      const lines = [52, 68, 84, 100, 116];
      const noteColor = '#fde047';
      const stemUp = activeNote.y >= 92;
      const stemX = stemUp ? 210 : 186;
      const stemY2 = stemUp ? activeNote.y - 42 : activeNote.y + 42;

      const ladderSvg = showLadder ? NOTES.map((n, idx) => {
        const lx = 94 + idx * 34;
        return `
          ${n.ledger ? `<line x1="${lx - 10}" y1="${n.y}" x2="${lx + 10}" y2="${n.y}" stroke="rgba(186,230,253,0.65)" stroke-width="1.6"/>` : ''}
          <ellipse cx="${lx}" cy="${n.y}" rx="6.5" ry="5" fill="rgba(56,189,248,0.45)" stroke="#7dd3fc" stroke-width="1.2"/>
          <text x="${lx}" y="156" fill="#7dd3fc" font-size="11" font-weight="800" text-anchor="middle" font-family="Nunito,sans-serif">${n.ua}</text>
        `;
      }).join('') : '';

      return `
        <svg viewBox="0 0 380 166" style="width:100%; max-width:440px; height:auto; display:block; margin:0 auto;">
          <rect width="380" height="166" rx="14" fill="#131e36" stroke="rgba(253,224,71,0.35)" stroke-width="1.5"/>
          ${lines.map(y => `<line x1="22" y1="${y}" x2="358" y2="${y}" stroke="rgba(226,232,240,0.48)" stroke-width="1.8"/>`).join('')}
          <!-- Стилізований Скрипковий ключ (Treble Clef) -->
          <text x="30" y="114" fill="#fde047" font-size="82" font-family="Georgia, serif">𝄞</text>
          ${ladderSvg}
          <!-- Активна нота -->
          ${activeNote.ledger ? `<line x1="178" y1="${activeNote.y}" x2="218" y2="${activeNote.y}" stroke="#fde047" stroke-width="2.6"/>` : ''}
          <ellipse cx="198" cy="${activeNote.y}" rx="12" ry="8.8" transform="rotate(-18 198 ${activeNote.y})" fill="${noteColor}" stroke="#ffffff" stroke-width="2"/>
          <line x1="${stemX}" y1="${activeNote.y}" x2="${stemX}" y2="${stemY2}" stroke="${noteColor}" stroke-width="3.2" stroke-linecap="round"/>
        </svg>`;
    }

    ensureDOM() {
      if (document.getElementById('sp-music-overlay')) return;
      const div = document.createElement('div');
      div.id = 'sp-music-overlay';
      div.innerHTML = `
        <style>
          #sp-music-overlay {
            position: fixed; inset: 0; z-index: 100024;
            background: rgba(6, 11, 24, 0.82); backdrop-filter: blur(10px);
            display: none; align-items: center; justify-content: center; padding: 14px;
            font-family: 'Nunito', -apple-system, sans-serif; color: #f8fafc;
          }
          .sp-mus-card {
            background: linear-gradient(165deg, rgba(24, 34, 58, 0.97), rgba(11, 18, 32, 0.97));
            border: 1.5px solid rgba(250, 204, 21, 0.45);
            border-radius: 24px; max-width: 600px; width: 100%; max-height: 94vh; overflow-y: auto;
            padding: 18px 20px; box-shadow: 0 28px 72px rgba(0,0,0,0.75);
          }
          .sp-piano-row {
            display: grid; grid-template-columns: repeat(8, 1fr); gap: 5px; margin: 14px 0 8px;
          }
          .sp-piano-key {
            height: 96px; border-radius: 0 0 12px 12px;
            background: linear-gradient(180deg, #ffffff 0%, #f1f5f9 80%, #cbd5e1 100%);
            border: 2px solid #94a3b8; color: #0f172a; cursor: pointer;
            display: flex; flex-direction: column; align-items: center; justify-content: flex-end;
            padding-bottom: 10px; font-weight: 900; font-size: 0.84rem;
            box-shadow: 0 5px 0 #475569; transition: transform 0.08s, background 0.12s;
          }
          .sp-piano-key:active, .sp-piano-key.hit {
            transform: translateY(3px); box-shadow: 0 2px 0 #475569;
            background: linear-gradient(180deg, #fef08a, #fde047);
          }
          .sp-mus-tab {
            background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.22);
            color: #cbd5e1; border-radius: 10px; padding: 6px 13px; font-weight: 800; font-size: 0.8rem; cursor: pointer;
          }
          .sp-mus-tab.active { background: rgba(250,204,21,0.25); border-color: #fde047; color: #fef9c3; }
          .sp-mus-feedback { min-height: 24px; text-align: center; font-weight: 800; font-size: 0.88rem; margin-top: 8px; }
        </style>
        <div class="sp-mus-card">
          <div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:9px; border-bottom:1px solid rgba(255,255,255,0.12);">
            <div>
              <div style="font-weight:900; font-size:1.05rem; color:#fde047;">Шкільна Партитура • Вивчаємо Ноти!</div>
              <div style="font-size:0.75rem; color:#cbd5e1;">Відгадано нот: <b id="sp-mus-score" style="color:#4ade80;">0</b></div>
            </div>
            <button class="sp-mus-tab" onclick="window.SPIRIT_MUSIC_NOTES.close()">✕</button>
          </div>
          <div style="display:flex; justify-content:center; gap:8px; margin:11px 0;">
            <button class="sp-mus-tab active" id="mus-tab-quiz" onclick="window.SPIRIT_MUSIC_NOTES.setMode('quiz')">Завдання: Вгадай ноту</button>
            <button class="sp-mus-tab" id="mus-tab-free" onclick="window.SPIRIT_MUSIC_NOTES.setMode('free')">Вільне Піаніно</button>
          </div>
          <div id="sp-mus-body"></div>
          <div class="sp-mus-feedback" id="sp-mus-feedback"></div>
        </div>
      `;
      document.body.appendChild(div);
    }

    open() {
      this.ensureDOM();
      this.isOpen = true;
      document.getElementById('sp-music-overlay').style.display = 'flex';
      this.setMode('quiz');
    }

    close() {
      this.isOpen = false;
      const ov = document.getElementById('sp-music-overlay');
      if (ov) ov.style.display = 'none';
    }

    setFeedback(msg, ok = false) {
      const el = document.getElementById('sp-mus-feedback');
      if (!el) return;
      el.style.color = ok ? '#4ade80' : '#fda4af';
      el.textContent = msg;
    }

    setMode(m) {
      this.mode = m;
      const q = document.getElementById('mus-tab-quiz'), f = document.getElementById('mus-tab-free');
      if (q) q.classList.toggle('active', m === 'quiz');
      if (f) f.classList.toggle('active', m === 'free');
      this.setFeedback('');
      if (m === 'quiz') this.nextQuizNote();
      else this.renderUI();
    }

    nextQuizNote() {
      let next = NOTES[Math.floor(Math.random() * NOTES.length)];
      if (this.targetNote && next.id === this.targetNote.id) {
        next = NOTES[(NOTES.indexOf(next) + 2) % NOTES.length];
      }
      this.targetNote = next;
      this.renderUI();
      setTimeout(() => this.playTone(this.targetNote.freq, 0.7), 120);
    }

    toggleHint() {
      this.showHintLadder = !this.showHintLadder;
      this.renderUI();
    }

    pressKey(noteId) {
      const note = NOTES.find(n => n.id === noteId);
      if (!note) return;
      this.playTone(note.freq, 0.65);

      if (this.mode === 'free') {
        this.freeNote = note;
        this.renderUI();
        this.setFeedback(`Зіграно ноту: ${note.ua} (${note.intl}) — ${note.desc}`, true);
        return;
      }

      if (note.id === this.targetNote.id) {
        this.solvedCount++;
        const sc = document.getElementById('sp-mus-score');
        if (sc) sc.textContent = this.solvedCount;
        if (window.roblox3D) {
          window.roblox3D.awardCoins(20);
          window.roblox3D.awardXP(20);
        }
        if (window.SPIRIT_REWARDS && window.SPIRIT_REWARDS.recordLearning) {
          window.SPIRIT_REWARDS.recordLearning('Музика', `Відгадала ноту ${note.ua} (${note.intl})`);
        }
        if (window.confetti) window.confetti({ particleCount: 55, spread: 65 });
        this.playSuccessChord();
        this.setFeedback(`Браво! Це нота ${note.ua} (${note.intl}) — ${note.desc}! +20 монет!`, true);
        setTimeout(() => {
          if (this.mode === 'quiz') this.nextQuizNote();
        }, 1250);
      } else {
        this.setFeedback(`Це була нота ${note.ua}. Підказка: потрібна нота — ${this.targetNote.desc.toLowerCase()}!`);
      }
    }

    renderUI() {
      const body = document.getElementById('sp-mus-body');
      if (!body) return;
      const active = this.mode === 'quiz' ? this.targetNote : this.freeNote;

      body.innerHTML = `
        <div style="text-align:center; font-size:0.9rem; font-weight:800; color:#e2e8f0; margin-bottom:9px;">
          ${this.mode === 'quiz'
            ? 'Подивись на жовту ноту на нотному стані та натисни її клавішу на піаніно!'
            : 'Натискай на клавіші піаніно — дивись, де кожна нота живе на нотному стані!'}
        </div>
        ${this.renderStaffSVG(active, this.mode === 'free' || this.showHintLadder)}
        <div class="sp-piano-row">
          ${NOTES.map(n => `
            <button class="sp-piano-key" onclick="window.SPIRIT_MUSIC_NOTES.pressKey('${n.id}')">
              <span>${n.ua}</span>
              <span style="font-size:0.65rem; color:#64748b; margin-top:2px;">${n.intl}</span>
            </button>
          `).join('')}
        </div>
        <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap; margin-top:10px;">
          <button class="sp-mus-tab" onclick="window.SPIRIT_MUSIC_NOTES.playTone(${active.freq}, 0.75)">Послухати ноту</button>
          ${this.mode === 'quiz' ? `
            <button class="sp-mus-tab ${this.showHintLadder ? 'active' : ''}" onclick="window.SPIRIT_MUSIC_NOTES.toggleHint()">
              ${this.showHintLadder ? 'Сховати підказку нот' : 'Підказка: шпаргалка нот'}
            </button>
            <button class="sp-mus-tab" onclick="window.SPIRIT_MUSIC_NOTES.nextQuizNote()">Інша нота</button>
          ` : ''}
        </div>
      `;
    }
  }

  window.SPIRIT_MUSIC_NOTES = new SpiritMusicNotes();

  // ==========================================================================
  // 3. ЛАКОНІЧНІ ІНТЕРАКТИВНІ ЕКСПОНАТИ (4 НОВІ КЛАСИ ШКОЛИ + МУЗЕЙ УКРАЇНИ!)
  // Натискання прямо по намальованому предмету (0 рамок на фоні!) відкриває
  // коротку захопливу історію + міні-запитання (+20 монет, +20 XP)!
  // ==========================================================================
  const EXHIBITS = {
    mega_school: [
      // --- КЛАС ЛІТЕРАТУРИ (Зона 5: x = 9600..12000) ---
      {
        id: 'ex_lit_prince', x1: 9880, x2: 10180, y1: 450, y2: 780,
        category: 'Клас Літератури', title: 'Маленький Принц і Троянда',
        story: 'Цей маленький золотоволосий хлопчик із казки Антуана де Сент-Екзюпері живе на крихітній планеті та щодня доглядає за своєю єдиною Трояндою.',
        q: 'Що головне вчив Маленький Принц про дружбу?',
        options: ['«Ми відповідаємо за тих, кого приручили»', '«Ніколи не читай книжок»', '«Ховайся від друзів»'],
        correct: 0
      },
      {
        id: 'ex_lit_rabbit', x1: 10810, x2: 11140, y1: 590, y2: 910,
        category: 'Клас Літератури', title: 'Білий Кролик із «Аліси в Країні Див»',
        story: 'Білий Кролик із кишеньковим годинником постійно поспішає і саме він привів маленьку Алісу у чарівну Країну Див!',
        q: 'Що завжди тримає в лапках Білий Кролик?',
        options: ['Кишеньковий годинник', 'Парасольку', 'Футбольний м’яч'],
        correct: 0
      },
      {
        id: 'ex_lit_castle', x1: 11540, x2: 11880, y1: 580, y2: 910,
        category: 'Клас Літератури', title: 'Казковий Замок Літератури',
        story: 'У казках різних народів світу добро, кмітливість і дружба завжди перемагають будь-які чари й драконів!',
        q: 'Як називають коротку чарівну історію з вигаданими героями?',
        options: ['Казка', 'Словник', 'Розклад'],
        correct: 0
      },
      {
        id: 'ex_lit_portraits', x1: 9820, x2: 11820, y1: 40, y2: 390,
        category: 'Портрети Поетів', title: 'Галерея Великих Поетів і Письменників',
        story: 'Поети складають вірші з красивою римою, а письменники створюють цілі світи, які живуть у книжках сотні років!',
        q: 'Як називають автора, який пише вірші?',
        options: ['Поет / Поетеса', 'Архітектор', 'Капітан'],
        correct: 0
      },
      {
        id: 'ex_lit_desk', x1: 11160, x2: 11540, y1: 760, y2: 1020,
        category: 'Клас Літератури', title: 'Старовинна Книга та Перо',
        story: 'Колись письменники писали не ручками й комп’ютерами, а справжнім гусячим пером, вмочуючи його в чорнильницю!',
        q: 'Чим писали поети двісті років тому?',
        options: ['Пером і чорнилом', 'Фломастером', 'Кремом'],
        correct: 0
      },
      // --- СПОРТЗАЛ (Зона 6: x = 12000..14400) ---
      {
        id: 'ex_gym_trophies', x1: 13180, x2: 13520, y1: 600, y2: 810,
        category: 'Спортзал', title: 'Полиця Шкільних Кубків',
        story: 'Спорт робить серце сильним, спину рівною, а настрій — радісним! Спробуй також закинути м’яч у баскетбольне кільце поруч!',
        q: 'Що допомагає спортсменам бути здоровими та швидкими?',
        options: ['Щоденна зарядка, вода і рух', 'Сидіти весь день без руху', 'Їсти самі цукерки'],
        correct: 0
      },
      // --- КЛАС МАТЕМАТИКИ (Зона 7: x = 14400..16800) ---
      {
        id: 'ex_math_abacus', x1: 14510, x2: 14840, y1: 580, y2: 960,
        category: 'Клас Математики', title: 'Кольорова Дерев’яна Рахівниця',
        story: 'Рахівниця — це найдавніший «калькулятор» людства! Кожен рядок має рівно 10 намистинок для швидкого рахунку.',
        q: 'Якщо на 3 рядках по 10 намистинок, скільки їх разом?',
        options: ['30 намистинок', '13 намистинок', '20 намистинок'],
        correct: 0
      },
      {
        id: 'ex_math_solids', x1: 14560, x2: 15020, y1: 260, y2: 590,
        category: 'Геометрія', title: 'Об’ємні Геометричні Фігури',
        story: 'На поличках стоять куб, піраміда, куля та циліндр — із таких фігур архітектори будують будинки, вежі й піраміди!',
        q: 'Скільки квадратних граней має звичайний кубик?',
        options: ['6 граней', '4 грані', '8 граней'],
        correct: 0
      },
      {
        id: 'ex_math_scale', x1: 15030, x2: 15380, y1: 610, y2: 890,
        category: 'Клас Математики', title: 'Латунні Терези Рівноваги',
        story: 'Терези показують рівність, як знак «=» у математиці: коли зліва і справа однакова вага — чаші стоять рівно!',
        q: 'Зліва на терезах 7 кг + 5 кг. Скільки треба покласти справа для рівноваги?',
        options: ['12 кг', '10 кг', '14 кг'],
        correct: 0
      },
      {
        id: 'ex_math_wheel', x1: 15880, x2: 16240, y1: 470, y2: 790,
        category: 'Клас Математики', title: 'Веселкове Коло Дробів',
        story: 'Коли ми ділимо піцу чи торт на рівні шматочки, ми користуємося дробами! Половина кола — це 1/2, а чверть — 1/4.',
        q: 'Якщо розрізати піцу на 8 рівних шматочків і з’їсти половину, скільки шматочків ти з’їла?',
        options: ['4 шматочки', '2 шматочки', '6 шматочків'],
        correct: 0
      },
      // --- КЛАС БІОЛОГІЇ (Зона 8: x = 16800..19200) ---
      {
        id: 'ex_bio_micro', x1: 17120, x2: 17360, y1: 740, y2: 1020,
        category: 'Клас Біології', title: 'Латунний Мікроскоп',
        story: 'Крізь лінзи мікроскопа вчені бачать крихітні клітини листочків і мікроскопічний світ, невидимий для звичайного ока!',
        q: 'Завдяки якому процесу зелені рослини створюють кисень на сонячному світлі?',
        options: ['Фотосинтез', 'Магнетизм', 'Гравітація'],
        correct: 0
      },
      {
        id: 'ex_bio_aqua', x1: 17750, x2: 18250, y1: 520, y2: 790,
        category: 'Клас Біології', title: 'Акваріум із Тропічними Рибками',
        story: 'Риби дихають під водою за допомогою зябер, а водорості в акваріумі насичують воду киснем!',
        q: 'Чим дихають рибки під водою?',
        options: ['Зябрами', 'Крильцями', 'Вушками'],
        correct: 0
      },
      {
        id: 'ex_bio_butterflies', x1: 18300, x2: 18620, y1: 480, y2: 880,
        category: 'Клас Біології', title: 'Колекція Метеликів Природи',
        story: 'Кожен барвистий метелик проходить дивовижне перетворення: яйце → гусінь → лялечка → прекрасний метелик!',
        q: 'Хто перетворюється на метелика всередині лялечки?',
        options: ['Гусінь', 'Бджілка', 'Жабеня'],
        correct: 0
      }
    ],

    museum_ukraine: [
      // --- ЗАЛА 1: ТРАДИЦІЇ ТА СИМВОЛИ (x = 0..2400) ---
      {
        id: 'ua_ex_tryzub', x1: 920, x2: 1480, y1: 110, y2: 460,
        category: 'Символи України', title: 'Золотий Тризуб і Синьо-Жовтий Стяг',
        story: 'Тризуб — тисячолітній родовий знак Князя Володимира Великого та Державний Герб України. У ньому зашифроване слово «ВОЛЯ»!',
        q: 'Яке слово бачать у лініях українського Тризуба?',
        options: ['ВОЛЯ', 'ЗИМА', 'МОРЕ'],
        correct: 0
      },
      {
        id: 'ua_ex_vyshyvanka', x1: 1030, x2: 1360, y1: 500, y2: 1030,
        category: 'Традиції України', title: 'Українська Вишиванка',
        story: 'Вишиванка — не просто святковий одяг, а справжній оберіг! Кожен візерунок має значення: ромби — достаток, квіти — краса, зірки — захист.',
        q: 'Що символізує українська вишиванка з давніх часів?',
        options: ['Оберіг, любов до роду й красу', 'Лише зимову куртку', 'Шкільний щоденник'],
        correct: 0
      },
      {
        id: 'ua_ex_pysanky', x1: 650, x2: 1010, y1: 600, y2: 1040,
        category: 'Народне Мистецтво', title: 'Українські Писанки та Петриківський Посуд',
        story: 'Писанки розписують бджолиним воском і фарбами навесні до Великодня. У світі є навіть найбільший у світі пам’ятник Писанці!',
        q: 'До якого весняного свята в Україні традиційно розписують писанки?',
        options: ['До Великодня', 'До Нового року', 'До першого вересня'],
        correct: 0
      },
      {
        id: 'ua_ex_bandura', x1: 1365, x2: 1560, y1: 700, y2: 1090, sound: 'bandura',
        category: 'Музика України', title: 'Українська Бандура',
        story: 'Бандура — ніжний багатоголосий струнний інструмент українських кобзарів! У великій бандурі може бути понад 55 струн.',
        q: 'Як називали давніх українських музикантів, які грали на бандурі та кобзі?',
        options: ['Кобзарі', 'Пірати', 'Лицарі'],
        correct: 0
      },
      {
        id: 'ua_ex_rushnyk', x1: 1565, x2: 1810, y1: 510, y2: 1030,
        category: 'Традиції України', title: 'Вишитий Український Рушник',
        story: 'Вишитим рушником в Україні прикрашають дім, зустрічають дорогих гостей із хлібом-сіллю та благословляють у щасливу дорогу!',
        q: 'З чим за давньою українською традицією зустрічають гостей на вишитому рушнику?',
        options: ['З хлібом і сіллю', 'З морозивом', 'З парасолькою'],
        correct: 0
      },
      {
        id: 'ua_ex_kalyna', x1: 1815, x2: 2370, y1: 720, y2: 1120,
        category: 'Природа України', title: 'Соняшники та Червона Калина',
        story: '«Без верби і калини нема України!» — каже народна мудрість. А золоті соняшники завжди повертають свої голівки до сонця.',
        q: 'Які ягоди ростуть на калині — символі України?',
        options: ['Яскраво-червоні грона', 'Сині ягоди', 'Жовті груші'],
        correct: 0
      },
      // --- ЗАЛА 2: ГЕРОЇ, КОЗАКИ ТА КАЗКИ (x = 2400..4800) ---
      {
        id: 'ua_ex_shevchenko', x1: 2510, x2: 2840, y1: 310, y2: 750,
        category: 'Видатні Українці', title: 'Тарас Шевченко — Великий Кобзар',
        story: 'Тарас Шевченко — найвідоміший український поет і художник! Його збірка віршів «Кобзар» є майже в кожній українській родині.',
        q: 'Як називається найвідоміша книга віршів Тараса Шевченка?',
        options: ['«Кобзар»', '«Пінокіо»', '«Атлас»'],
        correct: 0
      },
      {
        id: 'ua_ex_lesya', x1: 2950, x2: 3280, y1: 200, y2: 590,
        category: 'Видатні Українці', title: 'Леся Українка',
        story: 'Леся Українка — геніальна українська поетеса, яка знала понад 10 мов і написала чарівну драму-казку «Лісова пісня» про Мавку!',
        q: 'Яку відому казку про лісову Мавку написала Леся Українка?',
        options: ['«Лісова пісня»', '«Червона Шапочка»', '«Попелюшка»'],
        correct: 0
      },
      {
        id: 'ua_ex_volodymyr', x1: 3390, x2: 3730, y1: 310, y2: 750,
        category: 'Історія України', title: 'Князь Володимир Великий',
        story: 'Князь Володимир Великий правив у стародавньому Києві понад тисячу років тому. Саме його золотий Тризуб став Гербом України!',
        q: 'Яке місто було столицею Київської Русі за Князя Володимира?',
        options: ['Київ', 'Мадрид', 'Рим'],
        correct: 0
      },
      {
        id: 'ua_ex_cossacks', x1: 2850, x2: 3680, y1: 600, y2: 1120,
        category: 'Історія Козаків', title: 'Запорізька Чайка та Козацька Булава',
        story: 'Запорізькі козаки були сміливими захисниками України! На швидких човнах «чайках» вони перепливали Чорне море, а гетьман тримав золоту булаву.',
        q: 'Що було символом влади українського козацького гетьмана?',
        options: ['Золота Булава', 'Чарівна паличка', 'Компас'],
        correct: 0
      },
      {
        id: 'ua_ex_fairytales', x1: 3860, x2: 4760, y1: 660, y2: 1120,
        category: 'Українські Казки', title: 'Котигорошко, Мавка і Солом’яний Бичок',
        story: 'Котигорошко виріс із горошинки й захистив сестричку від Змія, Мавка оберігає чарівний ліс, а Солом’яний бичок допомагає добрим дідусю й бабусі!',
        q: 'З чого виріс могутній казковий богатир Котигорошко?',
        options: ['Із чарівної горошинки', 'Із кавуна', 'Із горішка'],
        correct: 0
      },
      // --- ЗАЛА 3: КАРПАТИ, ПЕТРИКІВКА ТА СКАРБИ (x = 4800..7200) ---
      {
        id: 'ua_ex_pich', x1: 4930, x2: 5440, y1: 340, y2: 1120,
        category: 'Українська Хата', title: 'Піч із Петриківським Розписом',
        story: 'Петриківський розпис — унікальне українське квіткове мистецтво, внесене до спадщини ЮНЕСКО! Колись майстрині малювали його пензликами з котячої шерсті й пальчиками.',
        q: 'Які візерунки є головними у Петриківському розписі?',
        options: ['Яскраві квіти, ягоди калини та пташки', 'Лише сірі квадрати', 'Цифри і букви'],
        correct: 0
      },
      {
        id: 'ua_ex_trembita', x1: 5560, x2: 6120, y1: 580, y2: 1120, sound: 'trembita',
        category: 'Карпати', title: 'Карпатська Трембіта',
        story: 'Трембіта — найдовший духовий музичний інструмент у світі (до 4 метрів!), зроблений зі смереки. Її голос чутно в Карпатських горах аж за 10 кілометрів!',
        q: 'У яких українських горах звучить гучна трембіта?',
        options: ['У Карпатах', 'У пустелі Сахара', 'В Антарктиді'],
        correct: 0
      },
      {
        id: 'ua_ex_vinok', x1: 6130, x2: 6430, y1: 500, y2: 1120,
        category: 'Символи України', title: 'Український Квітковий Віночок',
        story: 'Український віночок сплітають із 12 цілющих квітів — ромашок, маків, волошок і чорнобривців — та прикрашають кольоровими стрічками, що символізують сонце, небо й землю!',
        q: 'Що прикрашає український дівочий віночок разом із квітами?',
        options: ['Різнокольорові стрічки', 'Залізні ключі', 'Сніжинки'],
        correct: 0
      }
    ]
  };

  class SpiritExhibitsModal {
    constructor() {
      this.isOpen = false;
      this.solvedIds = {};
      this.ensureDOM();
    }

    playInstrument(kind) {
      if (!window.SPIRIT_MUSIC_NOTES) return;
      if (kind === 'bandura') {
        [293.66, 349.23, 440.00, 523.25, 587.33].forEach((f, i) => {
          setTimeout(() => window.SPIRIT_MUSIC_NOTES.playTone(f, 0.75), i * 90);
        });
      } else if (kind === 'trembita') {
        [196.00, 293.66, 392.00].forEach((f, i) => {
          setTimeout(() => window.SPIRIT_MUSIC_NOTES.playTone(f, 0.95), i * 210);
        });
      }
    }

    ensureDOM() {
      if (document.getElementById('sp-exhibit-overlay')) return;
      const div = document.createElement('div');
      div.id = 'sp-exhibit-overlay';
      div.innerHTML = `
        <style>
          #sp-exhibit-overlay {
            position: fixed; inset: 0; z-index: 100024;
            background: rgba(6, 11, 24, 0.84);
            display: none; align-items: center; justify-content: center; padding: 14px;
            font-family: 'Nunito', -apple-system, sans-serif; color: #f8fafc;
          }
          .sp-ex-card {
            background: linear-gradient(165deg, rgba(24, 34, 58, 0.98), rgba(11, 18, 32, 0.98));
            border: 1.5px solid rgba(250, 204, 21, 0.55);
            border-radius: 22px; max-width: 540px; width: 100%; max-height: 92vh; overflow-y: auto;
            padding: 20px; box-shadow: 0 28px 72px rgba(0,0,0,0.75);
          }
          .sp-ex-opt {
            display: block; width: 100%; text-align: left; padding: 11px 14px; margin: 7px 0;
            border-radius: 12px; border: 1.5px solid rgba(255,255,255,0.22);
            background: rgba(255,255,255,0.08); color: #f8fafc; font-weight: 800; font-size: 0.9rem; cursor: pointer;
          }
          .sp-ex-opt:hover { border-color: #fde047; background: rgba(56,189,248,0.22); }
        </style>
        <div class="sp-ex-card">
          <div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:8px; border-bottom:1px solid rgba(255,255,255,0.12);">
            <div>
              <div id="sp-ex-cat" style="font-size:0.72rem; font-weight:900; color:#7dd3fc; text-transform:uppercase; letter-spacing:0.05em;">Експонат</div>
              <div id="sp-ex-title" style="font-size:1.1rem; font-weight:900; color:#fde047; margin-top:2px;">Назва</div>
            </div>
            <button style="background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.22);color:#fff;width:32px;height:32px;border-radius:10px;cursor:pointer;font-weight:900;" onclick="window.SPIRIT_EXHIBITS.close()">✕</button>
          </div>
          <div id="sp-ex-story" style="font-size:0.93rem; line-height:1.5; color:#e2e8f0; margin:12px 0 14px; padding:12px 14px; background:rgba(255,255,255,0.05); border-radius:12px; border-left:3px solid #fde047;"></div>
          <div id="sp-ex-q" style="font-weight:900; font-size:0.95rem; color:#bae6fd; margin-bottom:8px;"></div>
          <div id="sp-ex-opts"></div>
          <div id="sp-ex-fb" style="min-height:22px; text-align:center; font-weight:800; font-size:0.86rem; margin-top:8px;"></div>
        </div>
      `;
      document.body.appendChild(div);
    }

    findAt(roomId, wx, wy) {
      const list = EXHIBITS[roomId] || [];
      return list.find(e => wx >= e.x1 && wx <= e.x2 && wy >= e.y1 && wy <= e.y2) || null;
    }

    open(ex) {
      if (!ex) return;
      this.ensureDOM();
      this.isOpen = true;
      if (ex.sound) this.playInstrument(ex.sound);
      else if (window.soundFX && window.soundFX.playSparkle) window.soundFX.playSparkle();

      document.getElementById('sp-ex-cat').textContent = ex.category;
      document.getElementById('sp-ex-title').textContent = ex.title;
      document.getElementById('sp-ex-story').textContent = ex.story;
      document.getElementById('sp-ex-q').textContent = ex.q;
      const fb = document.getElementById('sp-ex-fb');
      fb.textContent = '';

      const indexed = ex.options.map((text, idx) => ({ text, isRight: idx === ex.correct })).sort(() => Math.random() - 0.5);
      const optsEl = document.getElementById('sp-ex-opts');
      optsEl.innerHTML = indexed.map((o, i) => `<button class="sp-ex-opt" data-ok="${o.isRight ? '1' : '0'}">${o.text}</button>`).join('');

      optsEl.querySelectorAll('.sp-ex-opt').forEach(btn => {
        btn.onclick = () => {
          if (btn.dataset.ok === '1') {
            const firstTime = !this.solvedIds[ex.id];
            this.solvedIds[ex.id] = true;
            if (firstTime && window.roblox3D) {
              window.roblox3D.awardCoins(20);
              window.roblox3D.awardXP(20);
            }
            if (window.SPIRIT_REWARDS && window.SPIRIT_REWARDS.recordLearning) {
              window.SPIRIT_REWARDS.recordLearning(ex.category, ex.title);
            }
            if (window.confetti) window.confetti({ particleCount: 60, spread: 70 });
            if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
            fb.style.color = '#4ade80';
            fb.textContent = firstTime ? 'Молодець! Правильно! +20 монет і +20 XP!' : 'Чудово! Ти це вже знаєш на відмінно!';
            setTimeout(() => this.close(), 1200);
          } else {
            btn.style.opacity = '0.35'; btn.disabled = true;
            if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
            fb.style.color = '#fda4af';
            fb.textContent = 'Спробуй інший варіант — відповідь є в історії вище!';
          }
        };
      });

      document.getElementById('sp-exhibit-overlay').style.display = 'flex';
    }

    close() {
      this.isOpen = false;
      const ov = document.getElementById('sp-exhibit-overlay');
      if (ov) ov.style.display = 'none';
    }
  }

  window.SPIRIT_EXHIBITS = new SpiritExhibitsModal();
})();
