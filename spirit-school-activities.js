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
})();
