// ============================================================================
// REAL-LIFE REWARDS VAULT, 16-SHARD TREASURE MAP, PARENT PANEL (PIN)
// & 24 TANGLED INTERACTIVE PUZZLES ACROSS ALL 6 MEGA-LOCATIONS (v20261206_2)
// ============================================================================

(function () {
  const REWARDS_SAVE_KEY = 'danika_real_rewards_v3';
  const MAX_DAILY_SCREEN_MIN = 60; // Жорсткий ліміт: не більше 1 години планшета/YouTube на день!

  const DEFAULT_REWARDS_STATE = {
    pin: '1234',
    difficulty: 'medium', // 'easy' | 'medium' | 'hard'
    tasksSolved: 0,       // Зірки Знань (за кожну розв’язану задачу/головоломку/англійську!)
    dailyScreenDate: '',  // YYYY-MM-DD
    dailyScreenMinutes: 0,// Використані хвилини планшета/YouTube сьогодні (макс 60 хв!)
    mapShards: [],        // IDs зібраних фрагментів Великої Карти Скарбів
    completedLevels: [],  // IDs пройдених рівнів
    vouchers: [],         // Отримані купони { id, title, date, redeemed }
    learningLog: [],      // [{ subject, text, time }]
    gifts: [
      { id: 'gift_tab_15',   title: 'Гра на планшеті (15 хвилин)',            img: 'assets/rewards/prize_tablet.jpg',   tabletMinutes: 15, tasks: 4,  coins: 100, shards: 0, levels: 0 },
      { id: 'gift_yt_15',    title: 'Перегляд YouTube (15 хвилин)',           img: 'assets/rewards/prize_youtube.jpg',  tabletMinutes: 15, tasks: 4,  coins: 100, shards: 0, levels: 0 },
      { id: 'gift_tab_30',   title: 'Гра на планшеті (30 хвилин)',            img: 'assets/rewards/prize_tablet.jpg',   tabletMinutes: 30, tasks: 8,  coins: 190, shards: 1, levels: 0 },
      { id: 'gift_icecream', title: 'Улюблене морозиво або смачний десерт',   img: 'assets/rewards/prize_icecream.jpg', tabletMinutes: 0,  tasks: 6,  coins: 150, shards: 1, levels: 0 },
      { id: 'gift_wish',     title: 'Маленьке бажання Даніки',                img: 'assets/rewards/prize_wish.jpg',     tabletMinutes: 0,  tasks: 8,  coins: 210, shards: 2, levels: 0 },
      { id: 'gift_movie',    title: 'Сімейний кіновечір із попкорном',        img: 'assets/rewards/prize_movie.jpg',    tabletMinutes: 0,  tasks: 10, coins: 260, shards: 2, levels: 1 },
      { id: 'gift_squishy',  title: 'Сквиші-смаколики або Іграшка-Сюрприз',   img: 'assets/rewards/prize_toy.jpg',      tabletMinutes: 0,  tasks: 14, coins: 360, shards: 4, levels: 1 }
    ]
  };

  class SpiritRewardsVault {
    constructor() {
      this.data = this.load();
      this.parentUnlocked = false;
      this.ensureDOM();
    }

    load() {
      try {
        const raw = localStorage.getItem(REWARDS_SAVE_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          return Object.assign({}, JSON.parse(JSON.stringify(DEFAULT_REWARDS_STATE)), p);
        }
      } catch (e) {}
      return JSON.parse(JSON.stringify(DEFAULT_REWARDS_STATE));
    }

    save() {
      try { localStorage.setItem(REWARDS_SAVE_KEY, JSON.stringify(this.data)); } catch (e) {}
    }

    getDifficulty() {
      return this.data.difficulty || 'medium';
    }

    getShardCount() {
      return (this.data.mapShards || []).length;
    }

    hasShard(shardId) {
      return (this.data.mapShards || []).includes(shardId);
    }

    addShard(shardId) {
      if (!shardId || this.hasShard(shardId)) return false;
      this.data.mapShards.push(shardId);
      this.save();
      this.syncTopCounter();
      return true;
    }

    completeLevel(roomId) {
      if (!roomId || this.data.completedLevels.includes(roomId)) return false;
      this.data.completedLevels.push(roomId);
      this.save();
      this.syncTopCounter();
      return true;
    }

    recordLearning(subject, text) {
      const now = new Date();
      const t = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      this.data.tasksSolved = (this.data.tasksSolved || 0) + 1;
      this.data.learningLog.unshift({ subject, text, time: t });
      if (this.data.learningLog.length > 50) this.data.learningLog.length = 50;
      this.save();
      this.syncTopCounter();
    }

    syncTopCounter() {
      const el = document.getElementById('sp-shards-val');
      if (el) el.textContent = `${this.getShardCount()}/16`;
      const stEl = document.getElementById('sp-stars-val');
      if (stEl) stEl.textContent = this.data.tasksSolved || 0;
    }

    ensureDOM() {
      if (document.getElementById('sp-rewards-overlay')) return;
      const div = document.createElement('div');
      div.id = 'sp-rewards-overlay';
      div.innerHTML = `
        <style>
          #sp-rewards-overlay {
            position: fixed; inset: 0; z-index: 100025;
            background: rgba(7, 11, 22, 0.78); backdrop-filter: blur(10px);
            display: none; align-items: center; justify-content: center; padding: 14px;
            font-family: 'Nunito', -apple-system, sans-serif; color: #f8fafc;
          }
          .sp-rw-card {
            background: linear-gradient(165deg, rgba(24, 34, 58, 0.97), rgba(11, 18, 32, 0.96));
            border: 1.5px solid rgba(250, 204, 21, 0.45);
            border-radius: 22px; max-width: 780px; width: 100%; max-height: 90vh; overflow-y: auto;
            padding: 20px; box-shadow: 0 26px 70px rgba(0,0,0,0.75);
          }
          .sp-rw-tabs { display: flex; gap: 8px; flex-wrap: wrap; margin: 12px 0; }
          .sp-rw-tab {
            background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.2);
            color: #e2e8f0; border-radius: 10px; padding: 7px 14px; font-weight: 800; font-size: 0.82rem; cursor: pointer;
          }
          .sp-rw-tab.active { background: rgba(250,204,21,0.24); border-color: #fde047; color: #fef9c3; }
          .sp-map-board {
            position: relative; width: 100%; aspect-ratio: 16 / 9; max-height: 280px;
            margin: 0 auto 14px auto; border-radius: 16px; overflow: hidden;
            border: 2px solid rgba(250, 204, 21, 0.55);
            box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
            background: url('assets/characters/pixar/treasure_map_parchment.jpg?v=20261207_1') center/cover no-repeat;
          }
          .sp-map-grid {
            position: absolute; inset: 0;
            display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(4, 1fr);
          }
          .sp-shard-cell {
            display: flex; align-items: center; justify-content: center;
            font-weight: 900; font-size: 0.85rem; transition: all 0.25s ease;
            background: rgba(11, 18, 32, 0.78); backdrop-filter: blur(5px);
            border: 1px dashed rgba(250, 204, 21, 0.35); color: rgba(253, 224, 71, 0.82);
            text-shadow: 0 2px 6px rgba(0,0,0,0.8);
          }
          .sp-shard-cell.got {
            background: rgba(250, 204, 21, 0.06); backdrop-filter: none;
            border: 1px solid rgba(254, 240, 138, 0.45); color: transparent;
            box-shadow: inset 0 0 16px rgba(250, 204, 21, 0.22);
          }
          .sp-gift-row {
            display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;
            background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14);
            border-radius: 14px; padding: 12px 14px; margin-bottom: 9px;
          }
          .sp-gift-row.ready { border-color: #4ade80; background: rgba(16, 185, 129, 0.14); }
          .sp-rw-input {
            background: rgba(15,23,42,0.7); border: 1px solid rgba(255,255,255,0.22);
            color: #fff; border-radius: 9px; padding: 7px 10px; font-size: 0.84rem; font-weight: 700;
          }
          .sp-voucher-box {
            background: linear-gradient(135deg, rgba(250,204,21,0.22), rgba(236,72,153,0.18));
            border: 1.5px solid #fde047; border-radius: 14px; padding: 12px 14px; margin-bottom: 8px;
            display: flex; justify-content: space-between; align-items: center; gap: 10px;
          }
        </style>
        <div class="sp-rw-card">
          <div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:10px; border-bottom:1px solid rgba(255,255,255,0.12);">
            <h3 style="margin:0; font-size:1.1rem; font-weight:900; color:#fde047;">Скриня Реальних Подарунків та Карта Скарбів</h3>
            <button style="background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.2);color:#fff;width:32px;height:32px;border-radius:10px;cursor:pointer;font-weight:900;" onclick="window.SPIRIT_REWARDS.close()">✕</button>
          </div>
          <div class="sp-rw-tabs">
            <button class="sp-rw-tab active" id="rw-tab-gifts" onclick="window.SPIRIT_REWARDS.switchTab('gifts')">Реальні Подарунки</button>
            <button class="sp-rw-tab" id="rw-tab-vouchers" onclick="window.SPIRIT_REWARDS.switchTab('vouchers')">Мої Купони</button>
            <button class="sp-rw-tab" id="rw-tab-parent" onclick="window.SPIRIT_REWARDS.switchTab('parent')">Для Тата і Мами (PIN)</button>
          </div>
          <div id="sp-rw-body"></div>
        </div>
      `;
      document.body.appendChild(div);
    }

    open(tab = 'gifts') {
      this.ensureDOM();
      document.getElementById('sp-rewards-overlay').style.display = 'flex';
      this.switchTab(tab);
    }

    close() {
      const ov = document.getElementById('sp-rewards-overlay');
      if (ov) ov.style.display = 'none';
    }

    switchTab(tab) {
      ['gifts', 'vouchers', 'parent'].forEach(t => {
        const b = document.getElementById('rw-tab-' + t);
        if (b) b.classList.toggle('active', t === tab);
      });
      const body = document.getElementById('sp-rw-body');
      if (!body) return;
      if (tab === 'gifts') this.renderGiftsTab(body);
      else if (tab === 'vouchers') this.renderVouchersTab(body);
      else this.renderParentTab(body);
    }

    getCoins() {
      return (window.roblox3D && window.roblox3D.progress) ? (window.roblox3D.progress.coins || 0) : 0;
    }

    getTodayKey() {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    getUsedScreenMinutesToday() {
      const today = this.getTodayKey();
      if (this.data.dailyScreenDate !== today) {
        this.data.dailyScreenDate = today;
        this.data.dailyScreenMinutes = 0;
        this.save();
      }
      return this.data.dailyScreenMinutes || 0;
    }

    renderGiftsTab(body) {
      const coins = this.getCoins();
      const tasks = this.data.tasksSolved || 0;
      const shards = this.getShardCount();
      const lvls = this.data.completedLevels.length;
      const usedMin = this.getUsedScreenMinutesToday();
      const leftMin = Math.max(0, MAX_DAILY_SCREEN_MIN - usedMin);

      let mapCells = '';
      for (let i = 1; i <= 16; i++) {
        const got = i <= shards;
        mapCells += `<div class="sp-shard-cell ${got ? 'got' : ''}" title="${got ? 'Фрагмент #' + i + ' відкрито!' : 'Фрагмент #' + i + ' (розв’яжи головоломку)'}">${got ? '' : '#' + i}</div>`;
      }

      body.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; font-size:0.84rem; color:#7dd3fc; font-weight:800; margin-bottom:8px;">
          <span>Зірок Знань: <b style="color:#fde047;">${tasks}</b> • Карта: ${shards}/16 • Монет: ${coins}</span>
          <span style="padding:4px 10px; border-radius:10px; background:rgba(56,189,248,0.16); border:1px solid rgba(125,211,252,0.4); color:${leftMin > 0 ? '#bae6fd' : '#fda4af'};">
            Планшет / YouTube сьогодні: <b>${usedMin} / ${MAX_DAILY_SCREEN_MIN} хв</b>
          </span>
        </div>
        <div class="sp-map-board"><div class="sp-map-grid">${mapCells}</div></div>
        <div style="font-size:0.8rem; color:#cbd5e1; margin-bottom:10px;">
          За кожну розв’язану задачу, загадку, віршик або англійські слова ти отримуєш Зірку Знань. За сьогодні можна отримати до 60 хв гри на планшеті або інші класні подарунки!
        </div>
        ${this.data.gifts.map(g => {
          const reqTasks = g.tasks || 4;
          const okTasks = tasks >= reqTasks;
          const okCoins = coins >= g.coins;
          const okShards = shards >= (g.shards || 0);
          const okLvls = lvls >= (g.levels || 0);
          const screenMin = g.tabletMinutes || 0;
          const overDailyLimit = screenMin > 0 && (usedMin + screenMin > MAX_DAILY_SCREEN_MIN);
          const canClaim = !overDailyLimit && okTasks && okCoins && okShards && okLvls;
          return `
            <div class="sp-gift-row ${canClaim ? 'ready' : ''}" style="gap:12px;">
              <div style="display:flex; align-items:center; gap:12px; min-width:0; flex:1;">
                ${g.img ? `<img src="${g.img}?v=20261208_3" alt="${g.title}" style="width:62px; height:62px; border-radius:14px; object-fit:cover; flex-shrink:0; border:1.5px solid rgba(255,255,255,0.28); box-shadow:0 4px 12px rgba(0,0,0,0.35);">` : ''}
                <div style="min-width:0;">
                  <div style="font-weight:900; font-size:0.94rem; color:#fef9c3;">${g.title}</div>
                  <div style="font-size:0.77rem; color:#cbd5e1; margin-top:3px;">
                    Завдання: <b style="color:${okTasks ? '#4ade80' : '#fda4af'}">${tasks}/${reqTasks}</b> •
                    Монети: <b style="color:${okCoins ? '#4ade80' : '#fda4af'}">${coins}/${g.coins}</b>
                    ${(g.shards || 0) > 0 ? `• Карта: <b style="color:${okShards ? '#4ade80' : '#fda4af'}">${shards}/${g.shards}</b>` : ''}
                    ${(g.levels || 0) > 0 ? `• Рівні: <b style="color:${okLvls ? '#4ade80' : '#fda4af'}">${lvls}/${g.levels}</b>` : ''}
                  </div>
                  ${overDailyLimit ? `<div style="font-size:0.72rem; color:#fda4af; font-weight:800; margin-top:3px;">Денний ліміт 60 хв на сьогодні вже досягнуто!</div>` : ''}
                </div>
              </div>
              <button class="sp-rw-tab ${canClaim ? 'active' : ''}" ${canClaim ? '' : 'disabled style="opacity:0.45;cursor:not-allowed;"'}
                      onclick="window.SPIRIT_REWARDS.claimGift('${g.id}')">
                ${overDailyLimit ? 'Ліміт 60 хв' : (canClaim ? 'Отримати!' : 'Ще збираю')}
              </button>
            </div>
          `;
        }).join('')}
      `;
    }

    claimGift(giftId) {
      const g = this.data.gifts.find(x => x.id === giftId);
      if (!g || !window.roblox3D) return;
      const coins = this.getCoins();
      const tasks = this.data.tasksSolved || 0;
      const reqTasks = g.tasks || 4;
      const usedMin = this.getUsedScreenMinutesToday();
      const screenMin = g.tabletMinutes || 0;
      if (screenMin > 0 && (usedMin + screenMin > MAX_DAILY_SCREEN_MIN)) return;
      if (tasks < reqTasks || coins < g.coins || this.getShardCount() < (g.shards || 0) || this.data.completedLevels.length < (g.levels || 0)) return;
      window.roblox3D.progress.coins -= g.coins;
      this.data.tasksSolved = Math.max(0, tasks - reqTasks);
      if (screenMin > 0) {
        this.data.dailyScreenDate = this.getTodayKey();
        this.data.dailyScreenMinutes = usedMin + screenMin;
      }
      window.roblox3D.saveProgress();
      window.roblox3D.syncHUD();
      const now = new Date();
      this.data.vouchers.unshift({
        id: 'v_' + Date.now(),
        title: g.title,
        date: `${now.toLocaleDateString('uk-UA')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
        redeemed: false
      });
      this.save();
      this.syncTopCounter();
      if (window.confetti) window.confetti({ particleCount: 95, spread: 85 });
      if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
      this.switchTab('vouchers');
    }

    renderVouchersTab(body) {
      if (!this.data.vouchers.length) {
        body.innerHTML = `<div style="padding:20px; text-align:center; color:#94a3b8; font-weight:700;">Поки немає купонів — розв’язуй головоломки та обмінюй монети на реальні подарунки!</div>`;
        return;
      }
      body.innerHTML = this.data.vouchers.map(v => `
        <div class="sp-voucher-box" style="${v.redeemed ? 'opacity:0.55; border-color:#4ade80;' : ''}">
          <div>
            <div style="font-size:0.72rem; color:#fde047; font-weight:800;">ЗОЛОТИЙ КУПОН НА РЕАЛЬНИЙ ПОДАРУНОК</div>
            <div style="font-size:1rem; font-weight:900; margin-top:2px;">${v.title}</div>
            <div style="font-size:0.75rem; color:#cbd5e1;">Отримано: ${v.date} • ${v.redeemed ? 'Подарунок вручено!' : 'Покажи татові або мамі!'}</div>
          </div>
          ${!v.redeemed ? `<span style="font-size:0.76rem; color:#fde047; font-weight:900;">АКТИВНИЙ</span>` : `<span style="font-size:0.76rem; color:#4ade80; font-weight:900;">ВРУЧЕНО</span>`}
        </div>
      `).join('');
    }

    renderParentTab(body) {
      if (!this.parentUnlocked) {
        body.innerHTML = `
          <div style="text-align:center; padding:18px;">
            <div style="font-weight:800; margin-bottom:10px;">Введіть батьківський PIN-код (стандартний: <b>1234</b>):</div>
            <input type="password" id="sp-pin-inp" class="sp-rw-input" style="width:140px; text-align:center; font-size:1.1rem;" maxlength="6" placeholder="1234">
            <button class="sp-rw-tab active" style="margin-left:8px;" onclick="window.SPIRIT_REWARDS.unlockParent()">Увійти</button>
          </div>
        `;
        return;
      }

      body.innerHTML = `
        <div style="margin-bottom:14px;">
          <div style="font-weight:900; color:#7dd3fc; margin-bottom:6px;">1. Рівень складності головоломок для Даніки:</div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${[
              { id: 'easy', label: 'Легкий (6–7 років)' },
              { id: 'medium', label: 'Середній (8–9 років)' },
              { id: 'hard', label: 'Складний (10+ років)' }
            ].map(d => `
              <button class="sp-rw-tab ${this.data.difficulty === d.id ? 'active' : ''}" onclick="window.SPIRIT_REWARDS.setDifficulty('${d.id}')">${d.label}</button>
            `).join('')}
          </div>
        </div>

        <div style="margin-bottom:14px; padding-top:10px; border-top:1px solid rgba(255,255,255,0.12);">
          <div style="font-weight:900; color:#fde047; margin-bottom:6px;">2. Додати власний реальний подарунок:</div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <input id="pg-title" class="sp-rw-input" style="flex:1; min-width:190px;" placeholder="Назва подарунка (напр. Похід у зоопарк)">
            <input id="pg-coins" type="number" class="sp-rw-input" style="width:90px;" placeholder="Монети" value="250">
            <input id="pg-shards" type="number" class="sp-rw-input" style="width:95px;" placeholder="Фрагменти" value="4">
            <button class="sp-rw-tab active" onclick="window.SPIRIT_REWARDS.addCustomGift()">Додати</button>
          </div>
          <div style="margin-top:8px;">
            ${this.data.gifts.map(g => `
              <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.8rem; padding:4px 0; border-bottom:1px solid rgba(255,255,255,0.07);">
                <span>${g.title} (${g.coins} монет, ${g.shards} фр.)</span>
                <button class="sp-rw-tab" style="padding:3px 8px; font-size:0.72rem;" onclick="window.SPIRIT_REWARDS.deleteGift('${g.id}')">Видалити</button>
              </div>
            `).join('')}
          </div>
        </div>

        ${this.data.vouchers.some(v => !v.redeemed) ? `
          <div style="margin-bottom:14px; padding-top:10px; border-top:1px solid rgba(255,255,255,0.12);">
            <div style="font-weight:900; color:#4ade80; margin-bottom:6px;">3. Підтвердити вручення купонів:</div>
            ${this.data.vouchers.filter(v => !v.redeemed).map(v => `
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; font-size:0.84rem;">
                <span>${v.title} (${v.date})</span>
                <button class="sp-rw-tab active" onclick="window.SPIRIT_REWARDS.markVoucherRedeemed('${v.id}')">Вручено!</button>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <div style="padding-top:10px; border-top:1px solid rgba(255,255,255,0.12);">
          <div style="font-weight:900; color:#c084fc; margin-bottom:6px;">Журнал Навчання Даніки (щойно розв’язане):</div>
          ${this.data.learningLog.length ? this.data.learningLog.slice(0, 12).map(l => `
            <div style="font-size:0.78rem; color:#cbd5e1; padding:3px 0;">
              <b style="color:#7dd3fc;">[${l.time}] ${l.subject}:</b> ${l.text}
            </div>
          `).join('') : `<div style="font-size:0.8rem; color:#94a3b8;">Поки записів немає — нехай Даніка розгадає першу головоломку!</div>`}
        </div>
      `;
    }

    unlockParent() {
      const inp = document.getElementById('sp-pin-inp');
      if (inp && inp.value === this.data.pin) {
        this.parentUnlocked = true;
        this.switchTab('parent');
      }
    }

    setDifficulty(d) {
      this.data.difficulty = d;
      this.save();
      this.switchTab('parent');
    }

    addCustomGift() {
      const t = document.getElementById('pg-title').value.trim();
      const c = Math.max(20, parseInt(document.getElementById('pg-coins').value, 10) || 160);
      const s = Math.max(0, parseInt(document.getElementById('pg-shards').value, 10) || 1);
      if (!t) return;
      this.data.gifts.push({ id: 'g_' + Date.now(), title: t, tasks: 6, coins: c, shards: s, levels: 0 });
      this.save();
      this.switchTab('parent');
    }

    deleteGift(id) {
      this.data.gifts = this.data.gifts.filter(g => g.id !== id);
      this.save();
      this.switchTab('parent');
    }

    markVoucherRedeemed(id) {
      const v = this.data.vouchers.find(x => x.id === id);
      if (v) v.redeemed = true;
      this.save();
      this.switchTab('parent');
    }
  }

  window.SPIRIT_REWARDS = new SpiritRewardsVault();

  // ==========================================================================
  // БІБЛІОТЕКА 24 ЗАПЛУТАНИХ ІНТЕРАКТИВНИХ ГОЛОВОЛОМОК (ПО 4 НА КОЖНУ МЕГА-ЛОКАЦІЮ!)
  // Кожна головоломка дає +1 Фрагмент Великої Карти Скарбів!
  // Зібравши всі 4 фрагменти на локації, Даніка відкриває ЗАМКНЕНЕ СХОВИЩЕ РІВНЯ!
  // ==========================================================================
  window.SPIRIT_LEVEL_PUZZLES = {
    mega_school: [
      {
        id: 'pz_sch_1', shardId: 'sh_sch_1', x: 1320, y: 1135, kind: 'word_builder',
        title: 'Шкільна Дошка Літер', prompt: 'Скласти англійське слово (Фрагмент Карти 1/4)',
        byDiff: {
          easy:   { word: 'BOOK',   ua: 'Книжка',     hint: 'Її читають на уроці' },
          medium: { word: 'SCHOOL', ua: 'Школа',      hint: 'Місце, де вчаться діти' },
          hard:   { word: 'LIBRARY',ua: 'Бібліотека', hint: 'Кімната з сотнями книжок' }
        }
      },
      {
        id: 'pz_sch_2', shardId: 'sh_sch_2', x: 2400 + 620, y: 540, kind: 'safe_dial',
        title: 'Сейф Бібліотеки (2-й поверх)', prompt: 'Зламати математичний сейф (Фрагмент Карти 2/4)',
        byDiff: {
          easy:   { code: [5, 7, 4], clues: ['Цифра 1: 2 + 3 = ?', 'Цифра 2: 10 - 3 = ?', 'Цифра 3: 2 + 2 = ?'] },
          medium: { code: [8, 6, 9], clues: ['Цифра 1: 4 × 2 = ?', 'Цифра 2: 15 - 9 = ?', 'Цифра 3: 3 × 3 = ?'] },
          hard:   { code: [7, 8, 6], clues: ['Цифра 1: 42 ÷ 6 = ?', 'Цифра 2: 32 ÷ 4 = ?', 'Цифра 3: 18 - 12 = ?'] }
        }
      },
      {
        id: 'pz_sch_3', shardId: 'sh_sch_3', x: 5640, y: 1135, kind: 'science_mix',
        title: 'Алхімічний Стіл Лабораторії', prompt: 'Змішати формулу кольору (Фрагмент Карти 3/4)',
        targetName: 'Зелений (Green)', needPair: ['blue', 'yellow']
      },
      {
        id: 'pz_sch_4', shardId: 'sh_sch_4', x: 7980, y: 1135, kind: 'clock_set',
        title: 'Шкільний Годинник Вистави', prompt: 'Налаштувати годинник сцени (Фрагмент Карти 4/4)',
        byDiff: {
          easy:   { targetH: 3, targetM: 0,  prompt: 'Вистав на годиннику рівно 3:00 (початок вистави)!' },
          medium: { targetH: 4, targetM: 30, prompt: 'Вистав на годиннику 4:30 (пів на п’яту)!' },
          hard:   { targetH: 6, targetM: 45, prompt: 'Вистав 6:45 (без п’ятнадцяти сьома)!' }
        }
      }
    ],

    mercadona: [
      {
        id: 'pz_mc_1', shardId: 'sh_mc_1', x: 3180, y: 1135, kind: 'word_builder',
        title: 'Кошик Англійських Фруктів', prompt: 'Скласти англійське слово фрукта (Фрагмент Карти 1/4)',
        byDiff: {
          easy:   { word: 'APPLE',  ua: 'Яблуко',   hint: 'Солодкий зелений або червоний фрукт' },
          medium: { word: 'ORANGE', ua: 'Апельсин', hint: 'Символ сонячної Валенсії та Гандії' },
          hard:   { word: 'BANANA', ua: 'Банан',    hint: 'Жовтий тропічний фрукт' }
        }
      },
      {
        id: 'pz_mc_2', shardId: 'sh_mc_2', x: 4800 + 1620, y: 650, kind: 'match_pairs',
        title: 'Словник Пекарні (ES ↔ EN)', prompt: 'З’єднати іспанські та англійські слова (Фрагмент Карти 2/4)',
        pairs: [
          { left: 'El Pan (ES)',   right: 'Bread — Хліб',      speak: 'Bread' },
          { left: 'La Leche (ES)', right: 'Milk — Молоко',     speak: 'Milk' },
          { left: 'El Queso (ES)', right: 'Cheese — Сир',      speak: 'Cheese' },
          { left: 'El Agua (ES)',  right: 'Water — Вода',      speak: 'Water' }
        ]
      },
      {
        id: 'pz_mc_3', shardId: 'sh_mc_3', x: 10180, y: 1135, kind: 'safe_dial',
        title: 'Сейф Відділу Солодощів', prompt: 'Відімкнути сейф цукерок (Фрагмент Карти 3/4)',
        byDiff: {
          easy:   { code: [6, 4, 8], clues: ['Цифра 1: 3 + 3 = ?', 'Цифра 2: 9 - 5 = ?', 'Цифра 3: 4 + 4 = ?'] },
          medium: { code: [9, 5, 7], clues: ['Цифра 1: 18 - 9 = ?', 'Цифра 2: 25 ÷ 5 = ?', 'Цифра 3: 14 ÷ 2 = ?'] },
          hard:   { code: [8, 9, 4], clues: ['Цифра 1: 56 ÷ 7 = ?', 'Цифра 2: 27 ÷ 3 = ?', 'Цифра 3: 36 ÷ 9 = ?'] }
        }
      },
      {
        id: 'pz_mc_4', shardId: 'sh_mc_4', x: 12000 + 680, y: 650, kind: 'logic_seq',
        title: 'Шифр Складу (2-й поверх)', prompt: 'Розгадати числовий шифр (Фрагмент Карти 4/4)',
        byDiff: {
          easy:   { seq: ['2', '4', '6', '8', '?'],     answer: '10', options: ['9', '10', '11'], hint: 'Додавай по 2' },
          medium: { seq: ['5', '10', '15', '20', '?'],  answer: '25', options: ['24', '25', '30'], hint: 'Додавай по 5' },
          hard:   { seq: ['3', '6', '12', '24', '?'],   answer: '48', options: ['36', '48', '42'], hint: 'Множ кожне число на 2' }
        }
      }
    ],

    petpark: [
      {
        id: 'pz_pk_1', shardId: 'sh_pk_1', x: 2040, y: 1120, kind: 'word_builder',
        title: 'Табличка Парку Бруно', prompt: 'Скласти англійське слово (Фрагмент Карти 1/4)',
        byDiff: {
          easy:   { word: 'DOG',    ua: 'Песик',    hint: 'Наш найкращий друг Бруно' },
          medium: { word: 'PUPPY',  ua: 'Цуценя',   hint: 'Маленький веселий песик' },
          hard:   { word: 'GARDEN', ua: 'Сад',      hint: 'Місце, де цвітуть квіти' }
        }
      },
      {
        id: 'pz_pk_2', shardId: 'sh_pk_2', x: 6420, y: 1120, kind: 'science_mix',
        title: 'Фарби Художника біля Річки', prompt: 'Змішати кольори для веселки (Фрагмент Карти 2/4)',
        targetName: 'Фіолетовий (Purple)', needPair: ['red', 'blue']
      },
      {
        id: 'pz_pk_3', shardId: 'sh_pk_3', x: 7200 + 1780, y: 650, kind: 'safe_dial',
        title: 'Сейф Будиночка на Дереві', prompt: 'Зламати код на дереві (Фрагмент Карти 3/4)',
        byDiff: {
          easy:   { code: [4, 6, 5], clues: ['Цифра 1: 1 + 3 = ?', 'Цифра 2: 3 + 3 = ?', 'Цифра 3: 8 - 3 = ?'] },
          medium: { code: [6, 9, 3], clues: ['Цифра 1: 3 × 2 = ?', 'Цифра 2: 12 - 3 = ?', 'Цифра 3: 15 ÷ 5 = ?'] },
          hard:   { code: [9, 4, 8], clues: ['Цифра 1: 63 ÷ 7 = ?', 'Цифра 2: 28 ÷ 7 = ?', 'Цифра 3: 64 ÷ 8 = ?'] }
        }
      },
      {
        id: 'pz_pk_4', shardId: 'sh_pk_4', x: 12000 + 1760, y: 710, kind: 'match_pairs',
        title: 'Картки Водоспаду (ES ↔ EN)', prompt: 'З’єднати природні пари слів (Фрагмент Карти 4/4)',
        pairs: [
          { left: 'El Sol (ES)',   right: 'Sun — Сонце',   speak: 'Sun' },
          { left: 'El Árbol (ES)', right: 'Tree — Дерево', speak: 'Tree' },
          { left: 'La Flor (ES)',  right: 'Flower — Квітка', speak: 'Flower' },
          { left: 'El Río (ES)',   right: 'River — Річка', speak: 'River' }
        ]
      }
    ],

    mega_chachi: [
      {
        id: 'pz_ch_1', shardId: 'sh_ch_1', x: 1120, y: 1135, kind: 'word_builder',
        title: 'Кубики Веселки', prompt: 'Скласти слово (Фрагмент Карти 1/4)',
        byDiff: {
          easy:   { word: 'BALL',    ua: 'М’яч',    hint: 'Стрибає в басейні кульок' },
          medium: { word: 'RAINBOW', ua: 'Веселка', hint: 'Має 7 яскравих кольорів' },
          hard:   { word: 'BALLOON', ua: 'Кулька',  hint: 'Літає в небі на святі' }
        }
      },
      {
        id: 'pz_ch_2', shardId: 'sh_ch_2', x: 2400 + 960, y: 575, kind: 'science_mix',
        title: 'Чарівна Фарба Замку', prompt: 'Отримати Помаранчевий (Фрагмент Карти 2/4)',
        targetName: 'Помаранчевий (Orange)', needPair: ['red', 'yellow']
      },
      {
        id: 'pz_ch_3', shardId: 'sh_ch_3', x: 5840, y: 1135, kind: 'logic_seq',
        title: 'Код Ігрового Автомата', prompt: 'Розгадати послідовність (Фрагмент Карти 3/4)',
        byDiff: {
          easy:   { seq: ['1', '3', '5', '7', '?'],     answer: '9',  options: ['8', '9', '10'],  hint: 'Додавай по 2' },
          medium: { seq: ['3', '6', '9', '12', '?'],    answer: '15', options: ['14', '15', '16'], hint: 'Таблиця на 3' },
          hard:   { seq: ['10', '20', '35', '55', '?'], answer: '80', options: ['75', '80', '85'], hint: '+10, +15, +20, +25' }
        }
      },
      {
        id: 'pz_ch_4', shardId: 'sh_ch_4', x: 8680, y: 1135, kind: 'clock_set',
        title: 'Годинник Вечірки', prompt: 'Виставити час свята (Фрагмент Карти 4/4)',
        byDiff: {
          easy:   { targetH: 5, targetM: 0,  prompt: 'Свято починається о 5:00!' },
          medium: { targetH: 5, targetM: 15, prompt: 'Вистав 5:15 (п’ята п’ятнадцять)!' },
          hard:   { targetH: 7, targetM: 45, prompt: 'Вистав 7:45 (без п’ятнадцяти восьма)!' }
        }
      }
    ],

    mega_beach: [
      {
        id: 'pz_mb_1', shardId: 'sh_mb_1', x: 1380, y: 1145, kind: 'word_builder',
        title: 'Дошка Набережної (EN)', prompt: 'Скласти морське слово (Фрагмент Карти 1/4)',
        byDiff: {
          easy:   { word: 'SEA',   ua: 'Море',  hint: 'Тепле й бірюзове в Гандії' },
          medium: { word: 'BEACH', ua: 'Пляж',  hint: 'Золотий пісок біля моря' },
          hard:   { word: 'OCEAN', ua: 'Океан', hint: 'Величезна морська стихія' }
        }
      },
      {
        id: 'pz_mb_2', shardId: 'sh_mb_2', x: 2400 + 680, y: 547, kind: 'match_pairs',
        title: 'Пюпітр Маяка (2-й поверх)', prompt: 'З’єднати морські слова (Фрагмент Карти 2/4)',
        pairs: [
          { left: 'El Mar (ES)',     right: 'Sea — Море',         speak: 'Sea' },
          { left: 'La Arena (ES)',   right: 'Sand — Пісок',       speak: 'Sand' },
          { left: 'El Helado (ES)',  right: 'Ice Cream — Морозиво', speak: 'Ice Cream' },
          { left: 'El Barco (ES)',   right: 'Boat — Корабель',    speak: 'Boat' }
        ]
      },
      {
        id: 'pz_mb_3', shardId: 'sh_mb_3', x: 6180, y: 1145, kind: 'safe_dial',
        title: 'Сейф Аквапарку', prompt: 'Відкрити сейф піратів (Фрагмент Карти 3/4)',
        byDiff: {
          easy:   { code: [3, 5, 7], clues: ['Цифра 1: 1 + 2 = ?', 'Цифра 2: 2 + 3 = ?', 'Цифра 3: 4 + 3 = ?'] },
          medium: { code: [7, 4, 8], clues: ['Цифра 1: 14 ÷ 2 = ?', 'Цифра 2: 12 ÷ 3 = ?', 'Цифра 3: 4 × 2 = ?'] },
          hard:   { code: [6, 9, 7], clues: ['Цифра 1: 48 ÷ 8 = ?', 'Цифра 2: 81 ÷ 9 = ?', 'Цифра 3: 49 ÷ 7 = ?'] }
        }
      },
      {
        id: 'pz_mb_4', shardId: 'sh_mb_4', x: 8820, y: 1145, kind: 'logic_seq',
        title: 'Навігатор Яхти', prompt: 'Прокласти числовий курс (Фрагмент Карти 4/4)',
        byDiff: {
          easy:   { seq: ['10', '20', '30', '40', '?'], answer: '50', options: ['45', '50', '60'], hint: 'Десятки по порядку' },
          medium: { seq: ['4', '8', '12', '16', '?'],   answer: '20', options: ['18', '20', '24'], hint: 'Таблиця на 4' },
          hard:   { seq: ['2', '6', '18', '54', '?'],   answer: '162', options: ['108', '162', '144'], hint: 'Множ на 3' }
        }
      }
    ],

    mega_valencia: [
      {
        id: 'pz_mv_1', shardId: 'sh_mv_1', x: 1640, y: 1145, kind: 'word_builder',
        title: 'Табло ТЦ Ла Віталь', prompt: 'Скласти англійське слово (Фрагмент Карти 1/4)',
        byDiff: {
          easy:   { word: 'GIFT',   ua: 'Подарунок', hint: 'У коробці з бантиком' },
          medium: { word: 'FRIEND', ua: 'Друг',      hint: 'Той, з ким весело грати' },
          hard:   { word: 'PALACE', ua: 'Палац',     hint: 'Королівський замок' }
        }
      },
      {
        id: 'pz_mv_2', shardId: 'sh_mv_2', x: 3920, y: 1145, kind: 'science_mix',
        title: 'Майстерня Фарб Валенсії', prompt: 'Змішати Ніжно-Рожевий (Фрагмент Карти 2/4)',
        targetName: 'Рожевий (Pink)', needPair: ['red', 'white']
      },
      {
        id: 'pz_mv_3', shardId: 'sh_mv_3', x: 4800 + 1320, y: 555, kind: 'clock_set',
        title: 'Годинник Басейну на Даху', prompt: 'Налаштувати час (Фрагмент Карти 3/4)',
        byDiff: {
          easy:   { targetH: 2, targetM: 0,  prompt: 'Час плавати — вистав рівно 2:00!' },
          medium: { targetH: 2, targetM: 30, prompt: 'Вистав 2:30 (пів на третю)!' },
          hard:   { targetH: 9, targetM: 15, prompt: 'Вистав 9:15 (дев’ята п’ятнадцять)!' }
        }
      },
      {
        id: 'pz_mv_4', shardId: 'sh_mv_4', x: 7200 + 1860, y: 690, kind: 'safe_dial',
        title: 'Королівський Сейф Горища', prompt: 'Зламати головний сейф (Фрагмент Карти 4/4)',
        byDiff: {
          easy:   { code: [9, 6, 3], clues: ['Цифра 1: 5 + 4 = ?', 'Цифра 2: 10 - 4 = ?', 'Цифра 3: 6 - 3 = ?'] },
          medium: { code: [8, 7, 5], clues: ['Цифра 1: 16 ÷ 2 = ?', 'Цифра 2: 21 ÷ 3 = ?', 'Цифра 3: 20 ÷ 4 = ?'] },
          hard:   { code: [9, 8, 7], clues: ['Цифра 1: 72 ÷ 8 = ?', 'Цифра 2: 40 ÷ 5 = ?', 'Цифра 3: 56 ÷ 8 = ?'] }
        }
      }
    ],

    museum_ukraine: [
      {
        id: 'pz_ua_1', shardId: 'sh_ua_1', x: 1180, y: 1135, kind: 'word_builder',
        title: 'Дошка Символів України (EN)', prompt: 'Скласти українське слово англійською (Фрагмент 1/4)',
        byDiff: {
          easy:   { word: 'KYIV',    ua: 'Київ',      hint: 'Золотоверха столиця України' },
          medium: { word: 'UKRAINE', ua: 'Україна',   hint: 'Наша рідна прекрасна країна' },
          hard:   { word: 'BANDURA', ua: 'Бандура',   hint: 'Український струнний музичний інструмент' }
        }
      },
      {
        id: 'pz_ua_2', shardId: 'sh_ua_2', x: 2880, y: 1135, kind: 'match_pairs',
        title: 'Пюпітр Українських Традицій', prompt: 'З’єднати символи України (Фрагмент 2/4)',
        pairs: [
          { left: 'Тризуб',     right: 'Державний Герб України',       speak: 'Trident' },
          { left: 'Вишиванка',  right: 'Сорочка-оберіг з візерунком',  speak: 'Vyshyvanka' },
          { left: 'Писанка',    right: 'Розписане великоднє яйце',     speak: 'Pysanka' },
          { left: 'Бандура',    right: 'Музичний інструмент кобзарів', speak: 'Bandura' }
        ]
      },
      {
        id: 'pz_ua_3', shardId: 'sh_ua_3', x: 4220, y: 1135, kind: 'safe_dial',
        title: 'Козацький Сейф Героїв', prompt: 'Відкрити козацький шифр (Фрагмент 3/4)',
        byDiff: {
          easy:   { code: [4, 6, 8], clues: ['Цифра 1: 2 + 2 = ?', 'Цифра 2: 3 + 3 = ?', 'Цифра 3: 5 + 3 = ?'] },
          medium: { code: [6, 9, 5], clues: ['Цифра 1: 3 × 2 = ?', 'Цифра 2: 18 ÷ 2 = ?', 'Цифра 3: 15 ÷ 3 = ?'] },
          hard:   { code: [8, 7, 9], clues: ['Цифра 1: 64 ÷ 8 = ?', 'Цифра 2: 49 ÷ 7 = ?', 'Цифра 3: 27 ÷ 3 = ?'] }
        }
      },
      {
        id: 'pz_ua_4', shardId: 'sh_ua_4', x: 5620, y: 1135, kind: 'science_mix',
        title: 'Палітра Петриківського Розпису', prompt: 'Змішати Фіолетовий для квітки (Фрагмент 4/4)',
        targetName: 'Фіолетовий (Purple)', needPair: ['red', 'blue']
      }
    ]
  };
})();
