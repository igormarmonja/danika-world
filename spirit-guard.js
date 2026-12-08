// ============================================================================
// SPIRITFARER ANTI-GUESS 5-MIN COOLDOWN & PARENT PIN CONFIRMATION (v20261208_5)
// 1. За неправильну відповідь на будь-який тест/завдання — пауза 5 хвилин
//    (зберігається у localStorage, не збивається закриттям вікна чи оновленням!).
// 2. Завдання без автоматичної перевірки (віршики, вивчення слів/метеликів,
//    прибирання кімнати, посуд, фізкультура) підтверджують батьки PIN-кодом!
// ============================================================================

(function () {
  const COOLDOWN_KEY = 'danika_task_cooldowns_v1';
  const COOLDOWN_MS = 5 * 60 * 1000; // 5 хвилин

  class SpiritGuard {
    constructor() {
      this.cooldowns = this.loadCooldowns();
      this.pinCallback = null;
      this.pinVal = '';
      this.isOpen = false;
      this.ensureDOM();
    }

    loadCooldowns() {
      try {
        const raw = localStorage.getItem(COOLDOWN_KEY);
        if (raw) return JSON.parse(raw);
      } catch (e) {}
      return {};
    }

    saveCooldowns() {
      try {
        const now = Date.now();
        Object.keys(this.cooldowns).forEach(k => {
          if (this.cooldowns[k] <= now) delete this.cooldowns[k];
        });
        localStorage.setItem(COOLDOWN_KEY, JSON.stringify(this.cooldowns));
      } catch (e) {}
    }

    getRemainingSec(taskId) {
      if (!taskId) return 0;
      const until = this.cooldowns[taskId] || 0;
      const diff = Math.ceil((until - Date.now()) / 1000);
      return diff > 0 ? diff : 0;
    }

    isLocked(taskId) {
      return this.getRemainingSec(taskId) > 0;
    }

    formatRemaining(sec) {
      const s = Math.max(0, Math.ceil(sec));
      const m = Math.floor(s / 60);
      const r = s % 60;
      if (m > 0) return `${m} хв ${String(r).padStart(2, '0')} сек`;
      return `${r} сек`;
    }

    lockFor5Min(taskId) {
      if (!taskId) return;
      this.cooldowns[taskId] = Date.now() + COOLDOWN_MS;
      this.saveCooldowns();
    }

    getLockMessage(taskId) {
      const sec = this.getRemainingSec(taskId);
      if (sec <= 0) return '';
      return `Неправильна відповідь! Подумай уважно — наступна спроба через ${this.formatRemaining(sec)}.`;
    }

    // Блокує всі кнопки-варіанти в контейнері та показує точний час очікування 5 хв
    applyWrongAnswerLock(taskId, containerEl, feedbackEl, btnSelector = 'button') {
      this.lockFor5Min(taskId);
      if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
      if (containerEl && btnSelector) {
        containerEl.querySelectorAll(btnSelector).forEach(b => {
          b.disabled = true;
          b.style.opacity = '0.4';
          b.style.cursor = 'not-allowed';
        });
      }
      const msg = this.getLockMessage(taskId);
      if (feedbackEl) {
        feedbackEl.style.color = '#fda4af';
        feedbackEl.textContent = msg;
      }
      if (window.roblox3D && window.roblox3D.showToast) {
        window.roblox3D.showToast(msg);
      }
      return msg;
    }

    // Готова плашка для заблокованого на 5 хв завдання (не можна обійти перевідкриттям!)
    renderLockedHTML(taskId, backBtnHtml = '') {
      const sec = this.getRemainingSec(taskId);
      return `
        ${backBtnHtml}
        <div style="text-align:center; padding:22px 14px; background:rgba(244,63,94,0.12); border:1.5px solid rgba(251,113,133,0.48); border-radius:16px; margin:10px 0;">
          <div style="font-size:1.05rem; font-weight:900; color:#fda4af;">Пауза на роздуми (5 хвилин)</div>
          <div style="font-size:0.88rem; color:#f1f5f9; margin:8px 0 12px; line-height:1.45;">
            Попередня відповідь була неправильною. Щоб не вгадувати навмання, наступна спроба відкриється через:
          </div>
          <div style="display:inline-block; padding:8px 18px; border-radius:12px; background:rgba(15,23,42,0.75); border:1px solid #fb7185; font-size:1.25rem; font-weight:900; color:#fde047;">
            ${this.formatRemaining(sec)}
          </div>
          <div style="font-size:0.78rem; color:#94a3b8; margin-top:10px;">
            Поки чекаєш, можеш виконати інше завдання або пограти в іншій кімнаті!
          </div>
        </div>
      `;
    }

    // ========================================================================
    // ПІДТВЕРДЖЕННЯ БАТЬКІВ (PIN-КОД, ЗА ЗАМОВЧУВАННЯМ 1234)
    // ========================================================================
    getParentPin() {
      if (window.SPIRIT_REWARDS && window.SPIRIT_REWARDS.data && window.SPIRIT_REWARDS.data.pin) {
        return String(window.SPIRIT_REWARDS.data.pin);
      }
      return '1234';
    }

    ensureDOM() {
      if (document.getElementById('sp-parent-pin-overlay')) return;
      const div = document.createElement('div');
      div.id = 'sp-parent-pin-overlay';
      div.innerHTML = `
        <style>
          #sp-parent-pin-overlay {
            position: fixed; inset: 0; z-index: 100095;
            background: rgba(7, 11, 22, 0.82); backdrop-filter: blur(10px);
            display: none; align-items: center; justify-content: center; padding: 14px;
            font-family: 'Nunito', -apple-system, sans-serif; color: #f8fafc;
          }
          .sp-pin-card {
            background: linear-gradient(165deg, rgba(24, 34, 58, 0.98), rgba(11, 18, 32, 0.98));
            border: 1.5px solid rgba(250, 204, 21, 0.55);
            border-radius: 22px; max-width: 360px; width: 100%; padding: 20px;
            box-shadow: 0 28px 75px rgba(0,0,0,0.8); text-align: center;
          }
          .sp-pin-dots {
            display: flex; justify-content: center; gap: 10px; margin: 12px 0;
          }
          .sp-pin-dot {
            width: 36px; height: 42px; border-radius: 10px;
            background: rgba(15, 23, 42, 0.8); border: 1.5px solid rgba(125, 211, 252, 0.45);
            display: flex; align-items: center; justify-content: center;
            font-size: 1.4rem; font-weight: 900; color: #fde047;
          }
          .sp-pin-pad {
            display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 10px;
          }
          .sp-pin-key {
            height: 46px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.2);
            background: rgba(255,255,255,0.08); color: #f8fafc;
            font-size: 1.1rem; font-weight: 900; cursor: pointer;
          }
          .sp-pin-key:active { transform: scale(0.95); background: rgba(56,189,248,0.3); }
          .sp-pin-key.ok { background: rgba(16, 185, 129, 0.32); border-color: #4ade80; color: #dcfce7; }
        </style>
        <div class="sp-pin-card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <span style="font-size:0.74rem; font-weight:900; color:#fde047; letter-spacing:0.04em;">ПІДТВЕРДЖЕННЯ БАТЬКІВ</span>
            <button style="background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);color:#fff;width:28px;height:28px;border-radius:8px;cursor:pointer;font-weight:900;" onclick="window.SPIRIT_GUARD.closePin()">✕</button>
          </div>
          <div id="sp-pin-task-title" style="font-weight:900; font-size:0.98rem; color:#e0f2fe; margin-bottom:4px;"></div>
          <div style="font-size:0.78rem; color:#cbd5e1; line-height:1.35;">
            Поклич маму або тата ввести батьківський PIN-код, щоб підтвердити виконання завдання:
          </div>
          <div class="sp-pin-dots" id="sp-pin-dots"></div>
          <div id="sp-pin-err" style="min-height:18px; font-size:0.78rem; font-weight:800; color:#fda4af;"></div>
          <div class="sp-pin-pad">
            ${[1,2,3,4,5,6,7,8,9].map(n => `<button class="sp-pin-key" onclick="window.SPIRIT_GUARD.pressPin('${n}')">${n}</button>`).join('')}
            <button class="sp-pin-key" onclick="window.SPIRIT_GUARD.backspacePin()">←</button>
            <button class="sp-pin-key" onclick="window.SPIRIT_GUARD.pressPin('0')">0</button>
            <button class="sp-pin-key ok" onclick="window.SPIRIT_GUARD.submitPin()">ОК</button>
          </div>
        </div>
      `;
      document.body.appendChild(div);
    }

    requireParentPin(taskTitle, onConfirmed) {
      this.ensureDOM();
      this.isOpen = true;
      this.pinVal = '';
      this.pinCallback = onConfirmed;
      document.getElementById('sp-pin-task-title').textContent = taskTitle || 'Завдання Даніки';
      document.getElementById('sp-pin-err').textContent = '';
      this.renderPinDots();
      document.getElementById('sp-parent-pin-overlay').style.display = 'flex';
    }

    closePin() {
      this.isOpen = false;
      this.pinCallback = null;
      this.pinVal = '';
      const ov = document.getElementById('sp-parent-pin-overlay');
      if (ov) ov.style.display = 'none';
    }

    renderPinDots() {
      const targetLen = this.getParentPin().length;
      const box = document.getElementById('sp-pin-dots');
      if (!box) return;
      let html = '';
      for (let i = 0; i < targetLen; i++) {
        html += `<div class="sp-pin-dot">${i < this.pinVal.length ? '•' : ''}</div>`;
      }
      box.innerHTML = html;
    }

    pressPin(digit) {
      const targetLen = this.getParentPin().length;
      if (this.pinVal.length >= targetLen) return;
      this.pinVal += String(digit);
      this.renderPinDots();
      if (window.soundFX && window.soundFX.playClick) window.soundFX.playClick();
      if (this.pinVal.length === targetLen) {
        setTimeout(() => this.submitPin(), 120);
      }
    }

    backspacePin() {
      this.pinVal = this.pinVal.slice(0, -1);
      document.getElementById('sp-pin-err').textContent = '';
      this.renderPinDots();
    }

    submitPin() {
      if (this.pinVal === this.getParentPin()) {
        const cb = this.pinCallback;
        this.closePin();
        if (cb) cb();
      } else {
        this.pinVal = '';
        this.renderPinDots();
        if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
        document.getElementById('sp-pin-err').textContent = 'Невірний батьківський PIN-код!';
      }
    }
  }

  window.SPIRIT_GUARD = new SpiritGuard();
})();
