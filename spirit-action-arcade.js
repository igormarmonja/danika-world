// ============================================================================
// SPIRITFARER ACTION ARCADE ENGINE: MOVING TRAPS, FLOATING PLATFORMS,
// SPEED BOOST PADS, TIMED COMPETITIONS & ROOM BOSS «КВІЗ-3000» (v20261214_1)
// 100% Canvas векторна графіка + плавні 60 FPS анімації, 0 емоджі!
// ============================================================================

(function () {
  const BOSS_SAVE_KEY = 'danika_school_boss_v1';

  const BOSS_QUESTIONS = [
    { q: 'Щит Робота №1: Скільки буде 7 + 8?', options: ['14', '15', '16'], correct: 1 },
    { q: 'Щит Робота №2: Як англійською «Стрибати»?', options: ['Jump', 'Sleep', 'Read'], correct: 0 },
    { q: 'Щит Робота №3: Яка столиця України?', options: ['Львів', 'Київ', 'Одеса'], correct: 1 },
    { q: 'Щит Робота №4: Скільки лапок у трьох котиків разом?', options: ['9', '12', '15'], correct: 1 },
    { q: 'Щит Робота №5: Який колір вийде, якщо змішати червоний і білий?', options: ['Рожевий', 'Зелений', 'Чорний'], correct: 0 },
    { q: 'Щит Робота №6: Скільки буде 20 − 7?', options: ['12', '13', '14'], correct: 1 },
    { q: 'Щит Робота №7: Як іспанською «Сонце»?', options: ['Sol', 'Luna', 'Mar'], correct: 0 },
    { q: 'Щит Робота №8: Скільки хвилин у половині години?', options: ['15 хв', '30 хв', '45 хв'], correct: 1 },
    { q: 'Щит Робота №9: Скільки кольорів у веселці?', options: ['5', '7', '9'], correct: 1 }
  ];

  const NPC_AMBIENT_LINES = {
    sch_npc_1:     ['Привіт, Даніко! Пострибай на батуті!', 'Закинеш м’яч у кільце?'],
    sch_npc_2:     ['Шукай Чарівну Лупу в Біології!', 'На 2-му поверсі є таємні двері!'],
    sch_npc_3:     ['Спробуй подвійний стрибок у повітрі!', 'Клікни на Глобус позаду мене!'],
    sch_npc_4:     ['На сцені грає чарівний рояль!', 'Обережно, летять паперові літачки!'],
    sch_npc_lib:   ['У шафах заховані 5 чарівних книжок!', 'Натискай прямо по книжках на полицях!'],
    sch_npc_coach: ['Готова до справжніх присідань?', 'Тримай спинку рівно, чемпіонко!'],
    sch_npc_mia:   ['Давай у Баскетбольний Бліц на 45 сек!', 'Стань на прапорець змагань поруч!'],
    sch_npc_max:   ['На комп’ютерах є 10 задачок на логіку!', 'Перевір свою кмітливість!'],
    sch_npc_bio:   ['Подивись на колекцію 10 метеликів!', 'Обережно праворуч — там Бос Квіз-3000!']
  };

  class SpiritActionArcade {
    constructor() {
      this.bossDefeated = this.loadBossDefeated();
      this.isModalOpen = false;
      this.boostTimer = 0;

      // Рухомі пастки та перешкоди у Мега-Школі (літачки, м'ячі-стрибунці, прискорювачі, летючі платформи)
      this.planes = [];
      this.dodgeballs = [];
      this.boostPads = [];
      this.floatingPlats = [];
      this.bonusArcCoins = [];

      // Станції старту змагань у Мега-Школі
      this.compGates = [];
      this.activeComp = null; // { type: 'basket' | 'race', timeLeft, score, goal, rings: [] }

      // Кімнатний Бос Школи — «Робот Квіз-3000» (Зона 8, x: 18050..18950)
      this.boss = null;
      this.bossOrbs = [];
      this.bossStar = null;
      this.bossBeamTimer = 0;
      this.bossQIdx = 0;

      // Атмосферні світлові пилинки
      this.motes = [];
      for (let i = 0; i < 36; i++) {
        this.motes.push({
          rx: Math.random(), ry: Math.random(),
          r: 2 + Math.random() * 3.5,
          spd: 12 + Math.random() * 20,
          phase: Math.random() * Math.PI * 2
        });
      }

      // Живі фрази NPC при пробіганні повз
      this.npcChatter = {}; // npcId -> { text, timer, cooldown }

      this.ensureDOM();
    }

    loadBossDefeated() {
      try { return localStorage.getItem(BOSS_SAVE_KEY) === '1'; } catch (e) { return false; }
    }

    saveBossDefeated() {
      try { localStorage.setItem(BOSS_SAVE_KEY, '1'); } catch (e) {}
    }

    ensureDOM() {
      if (document.getElementById('sp-arcade-hud')) return;
      const div = document.createElement('div');
      div.id = 'sp-arcade-hud';
      div.innerHTML = `
        <style>
          #sp-arcade-banner {
            position: fixed; top: calc(max(8px, env(safe-area-inset-top)) + 48px); left: 50%;
            transform: translateX(-50%); z-index: 100010;
            background: linear-gradient(135deg, rgba(15, 23, 42, 0.92), rgba(30, 41, 59, 0.88));
            border: 1.5px solid #fde047; border-radius: 16px;
            padding: 7px 16px; color: #fef9c3; font-family: 'Nunito', sans-serif;
            font-weight: 900; font-size: 0.86rem; display: none; align-items: center; gap: 12px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.45); pointer-events: auto;
            max-width: 92vw;
          }
          #sp-arcade-boss-bar {
            position: fixed; top: calc(max(8px, env(safe-area-inset-top)) + 48px); left: 50%;
            transform: translateX(-50%); z-index: 100011;
            background: linear-gradient(135deg, rgba(49, 16, 66, 0.94), rgba(15, 23, 42, 0.92));
            border: 1.5px solid #f472b6; border-radius: 16px;
            padding: 7px 16px; color: #fce7f3; font-family: 'Nunito', sans-serif;
            font-weight: 900; font-size: 0.84rem; display: none; align-items: center; gap: 12px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.5); pointer-events: none;
          }
          .sp-hp-pip {
            display: inline-block; width: 16px; height: 16px; border-radius: 50%;
            background: #f43f5e; border: 2px solid #fff; margin: 0 2px;
            box-shadow: 0 0 8px rgba(244,63,94,0.8);
          }
          .sp-hp-pip.lost { background: rgba(255,255,255,0.16); border-color: rgba(255,255,255,0.35); box-shadow: none; }
          #sp-boss-q-overlay {
            position: fixed; inset: 0; z-index: 100050;
            background: rgba(7, 11, 22, 0.8); backdrop-filter: blur(8px);
            display: none; align-items: center; justify-content: center; padding: 14px;
            font-family: 'Nunito', sans-serif; color: #f8fafc;
          }
          .sp-bq-card {
            background: linear-gradient(165deg, rgba(46, 16, 101, 0.98), rgba(15, 23, 42, 0.98));
            border: 2px solid #f472b6; border-radius: 22px;
            max-width: 440px; width: 100%; padding: 20px; text-align: center;
            box-shadow: 0 24px 65px rgba(0,0,0,0.75);
          }
          .sp-bq-opt {
            display: block; width: 100%; padding: 12px 14px; margin: 8px 0;
            border-radius: 12px; border: 1.5px solid rgba(255,255,255,0.24);
            background: rgba(255,255,255,0.09); color: #fff;
            font-weight: 900; font-size: 0.96rem; cursor: pointer;
          }
          .sp-bq-opt:hover { background: rgba(244,114,182,0.3); border-color: #f472b6; }
        </style>
        <div id="sp-arcade-banner">
          <span id="sp-arcade-banner-text">Змагання!</span>
          <button style="background:rgba(255,255,255,0.14);border:1px solid rgba(255,255,255,0.28);color:#fff;border-radius:8px;padding:3px 9px;font-weight:800;font-size:0.74rem;cursor:pointer;" onclick="window.SPIRIT_ARCADE.stopCompetition()">Стоп</button>
        </div>
        <div id="sp-arcade-boss-bar">
          <span>БОС: РОБОТ КВІЗ-3000</span>
          <span id="sp-boss-hp-pips"></span>
        </div>
        <div id="sp-boss-q-overlay">
          <div class="sp-bq-card">
            <div style="font-size:0.75rem; font-weight:900; color:#f9a8d4; letter-spacing:0.06em;">ПРОБИЙ ЩИТ БОСА!</div>
            <div id="sp-bq-title" style="font-size:1.05rem; font-weight:900; color:#fef08a; margin:10px 0 14px; line-height:1.4;"></div>
            <div id="sp-bq-opts"></div>
          </div>
        </div>
      `;
      document.body.appendChild(div);
    }

    initForRoom(roomId) {
      this.stopCompetition(true);
      this.boostTimer = 0;
      this.bossOrbs = [];
      this.bossStar = null;
      this.bossBeamTimer = 0;
      this.npcChatter = {};
      this.updateBossBar();

      if (roomId !== 'mega_school') {
        this.planes = [];
        this.dodgeballs = [];
        this.boostPads = [];
        this.floatingPlats = [];
        this.bonusArcCoins = [];
        this.compGates = [];
        this.boss = null;
        return;
      }

      // 1. Шкільні літачки, що плавно пролітають коридором (перестрибни за +5 монет!)
      this.planes = [
        { id: 'pl_1', minX: 2550, maxX: 4550, x: 3800, y: 1005, vx: -260, baseY: 1005, phase: 0, hitCd: 0, jumpRewardCd: 0 },
        { id: 'pl_2', minX: 7400, maxX: 9400, x: 8900, y: 995,  vx: -290, baseY: 995,  phase: 1.5, hitCd: 0, jumpRewardCd: 0 },
        { id: 'pl_3', minX: 9850, maxX: 11800, x: 11200, y: 1000, vx: -275, baseY: 1000, phase: 3.1, hitCd: 0, jumpRewardCd: 0 }
      ];

      // 2. Стрибучі гімнастичні м'ячі-перешкоди (Двір + Спортзал + Математика!)
      this.dodgeballs = [
        { id: 'db_1', minX: 850,   maxX: 1520,  x: 1200,  y: 1105, vx: 210,  vy: 0, r: 28, color: '#ef4444', hitCd: 0, jumpRewardCd: 0 },
        { id: 'db_2', minX: 12550, maxX: 13680, x: 13100, y: 1105, vx: -245, vy: 0, r: 30, color: '#f97316', hitCd: 0, jumpRewardCd: 0 },
        { id: 'db_3', minX: 14750, maxX: 16100, x: 15500, y: 1105, vx: 230,  vy: 0, r: 28, color: '#a855f7', hitCd: 0, jumpRewardCd: 0 }
      ];

      // 3. Неонові прискорювачі бігу (Turbo Boost Pads!)
      this.boostPads = [
        { x: 1320,  y: 1135, w: 120, cd: 0 },
        { x: 5250,  y: 1135, w: 120, cd: 0 },
        { x: 10480, y: 1135, w: 120, cd: 0 },
        { x: 14580, y: 1135, w: 120, cd: 0 }
      ];

      // 4. Летючі рухомі платформи для подвійного стрибка + дуги золотих монет!
      this.floatingPlats = [
        { id: 'fp_1', baseX: 5620,  baseY: 885, x: 5620,  y: 885, w: 230, ampX: 140, ampY: 16, spd: 1.5, phase: 0 },
        { id: 'fp_2', baseX: 10680, baseY: 865, x: 10680, y: 865, w: 230, ampX: 120, ampY: 22, spd: 1.7, phase: 1.2 },
        { id: 'fp_3', baseX: 13040, baseY: 830, x: 13040, y: 830, w: 240, ampX: 160, ampY: 18, spd: 1.9, phase: 2.1 },
        { id: 'fp_4', baseX: 15720, baseY: 865, x: 15720, y: 865, w: 230, ampX: 150, ampY: 18, spd: 1.6, phase: 0.7 }
      ];
      this.bonusArcCoins = [];
      this.floatingPlats.forEach(fp => {
        for (let k = -2; k <= 2; k++) {
          this.bonusArcCoins.push({
            x: fp.baseX + k * 58,
            y: fp.baseY - 75 - (2 - Math.abs(k)) * 22,
            collected: false
          });
        }
      });

      // 5. Прапорці старту Змагань
      this.compGates = [
        { id: 'gate_basket_yard', type: 'basket', x: 1600,  y: 1135, title: 'Змагання: Баскетбол Бліц (45с)', color: '#f59e0b' },
        { id: 'gate_race_gym',    type: 'race',   x: 12180, y: 1135, title: 'Змагання: Зоряний Забіг (40с)', color: '#38bdf8' },
        { id: 'gate_basket_gym',  type: 'basket', x: 13440, y: 1135, title: 'Змагання: Баскетбол Бліц (45с)', color: '#f59e0b' }
      ];

      // 6. Кімнатний Бос Школи (Зона 8, перед Золотою Скринею!)
      this.boss = {
        x: 18480, y: 860, baseY: 855, minX: 18060, maxX: 18840,
        vx: -175, hp: 3, maxHp: 3,
        state: this.bossDefeated ? 'friendly' : 'idle', // 'idle' | 'active' | 'hurt' | 'friendly'
        hurtTimer: 0, orbCd: 2.0, starCd: 2.8,
        speech: this.bossDefeated ? 'Привіт, Чемпіонко Даніко!' : 'Хе-хе! Я Робот Квіз-3000! Спробуй перемогти мене!',
        speechTimer: 4.0
      };
    }

    getDynamicPlatforms() {
      return this.floatingPlats.map(fp => ({
        x1: fp.x - fp.w * 0.5,
        x2: fp.x + fp.w * 0.5,
        y: fp.y,
        isFloating: true
      }));
    }

    startCompetition(type) {
      const game = window.roblox3D;
      if (!game) return;
      if (type === 'basket') {
        this.activeComp = { type: 'basket', timeLeft: 45, score: 0, goal: 3, rings: [] };
        game.showToast('БАСКЕТБОЛ БЛІЦ! Закинь 3 м’ячі за 45 секунд за супер-приз!');
        if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
      } else if (type === 'race') {
        const rings = [];
        const startX = 12360;
        for (let i = 0; i < 12; i++) {
          const rx = startX + i * 370;
          const ry = (i % 3 === 1) ? 890 : ((i % 3 === 2) ? 980 : 1045);
          rings.push({ x: rx, y: ry, got: false });
        }
        this.activeComp = { type: 'race', timeLeft: 40, score: 0, goal: 12, rings };
        this.boostTimer = 2.0;
        game.showToast('ЗОРЯНИЙ ЗАБІГ! Збери 12 золотих кілець за 40 секунд! Використовуй подвійний стрибок!');
        if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
      }
      this.updateCompBanner();
    }

    stopCompetition(silent = false) {
      this.activeComp = null;
      const b = document.getElementById('sp-arcade-banner');
      if (b) b.style.display = 'none';
      if (!silent && window.roblox3D) window.roblox3D.showToast('Змагання зупинено.');
    }

    onBasketScored() {
      if (!this.activeComp || this.activeComp.type !== 'basket') return;
      this.activeComp.score++;
      if (window.roblox3D && window.roblox3D.triggerShake) window.roblox3D.triggerShake(10, 0.25);
      if (this.activeComp.score >= this.activeComp.goal) {
        const game = window.roblox3D;
        this.stopCompetition(true);
        if (game) {
          game.awardCoins(60);
          game.awardXP(55);
          game.spawnCoinFountain(game.player.x, game.player.y - 120, 10);
          game.showToast('ЧЕМПІОНКА БАСКЕТБОЛ БЛІЦУ! +60 монет і +1 Зірка Знань!');
        }
        if (window.SPIRIT_REWARDS) window.SPIRIT_REWARDS.recordLearning('Змагання: Баскетбол', 'Перемога в Баскетбольному Бліці (3 голи за 45 сек)!');
        if (window.confetti) window.confetti({ particleCount: 110, spread: 85 });
      } else {
        this.updateCompBanner();
      }
    }

    updateCompBanner() {
      const b = document.getElementById('sp-arcade-banner');
      const t = document.getElementById('sp-arcade-banner-text');
      if (!b || !t) return;
      if (!this.activeComp) { b.style.display = 'none'; return; }
      b.style.display = 'flex';
      const sec = Math.max(0, Math.ceil(this.activeComp.timeLeft));
      if (this.activeComp.type === 'basket') {
        t.textContent = `Баскетбол Бліц • ${sec} сек • Голів: ${this.activeComp.score}/${this.activeComp.goal}`;
      } else {
        t.textContent = `Зоряний Забіг • ${sec} сек • Кільця: ${this.activeComp.score}/${this.activeComp.goal}`;
      }
    }

    updateBossBar() {
      const bar = document.getElementById('sp-arcade-boss-bar');
      const pips = document.getElementById('sp-boss-hp-pips');
      if (!bar || !pips) return;
      if (!this.boss || this.boss.state !== 'active') {
        bar.style.display = 'none';
        return;
      }
      bar.style.display = 'flex';
      let html = '';
      for (let i = 0; i < this.boss.maxHp; i++) {
        html += `<span class="sp-hp-pip ${i < this.boss.hp ? '' : 'lost'}"></span>`;
      }
      pips.innerHTML = html;
    }

    startBossBattle() {
      if (!this.boss) return;
      this.boss.hp = this.boss.maxHp;
      this.boss.state = 'active';
      this.boss.orbCd = 1.6;
      this.boss.starCd = 2.4;
      this.boss.speech = 'Увага! Перестрибуй чорнильні кульки і лови Золоту Зірку Щита!';
      this.boss.speechTimer = 4.2;
      this.bossOrbs = [];
      this.bossStar = null;
      this.updateBossBar();
      if (window.roblox3D) {
        window.roblox3D.triggerShake(10, 0.3);
        window.roblox3D.showToast('БІЙ ІЗ БОСОМ ШКОЛИ! Перестрибуй кульки та лови Золоту Зірку, щоб пробити щит!');
      }
      if (window.soundFX && window.soundFX.playWhoosh) window.soundFX.playWhoosh();
    }

    openBossStrikeQuestion() {
      if (!this.boss || this.boss.state !== 'active') return;
      this.isModalOpen = true;
      const q = BOSS_QUESTIONS[this.bossQIdx % BOSS_QUESTIONS.length];
      this.bossQIdx++;
      const ov = document.getElementById('sp-boss-q-overlay');
      const ttl = document.getElementById('sp-bq-title');
      const optsEl = document.getElementById('sp-bq-opts');
      ttl.textContent = q.q;
      optsEl.innerHTML = q.options.map((o, idx) => `<button class="sp-bq-opt" data-idx="${idx}">${o}</button>`).join('');
      optsEl.querySelectorAll('.sp-bq-opt').forEach(btn => {
        btn.onclick = () => {
          const pick = Number(btn.dataset.idx);
          ov.style.display = 'none';
          this.isModalOpen = false;
          if (pick === q.correct) {
            this.damageBoss();
          } else {
            this.boss.speech = 'Ха-ха! Щит витримав! Спробуй зловити наступну Зірку!';
            this.boss.speechTimer = 3.2;
            this.boss.starCd = 4.0;
            if (window.roblox3D) window.roblox3D.showToast('Щит не пробито — ухиляйся і лови наступну Золоту Зірку!');
            if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
          }
        };
      });
      ov.style.display = 'flex';
    }

    damageBoss() {
      const game = window.roblox3D;
      if (!this.boss || !game) return;
      this.boss.hp = Math.max(0, this.boss.hp - 1);
      this.boss.hurtTimer = 0.85;
      this.bossBeamTimer = 0.65;
      this.bossOrbs = [];
      game.triggerShake(14, 0.35);
      game.spawnSparkleBurst(this.boss.x, this.boss.y, '#fde047', 36);
      game.spawnCoinFountain(this.boss.x, this.boss.y, 6);
      game.commandBrunoTrick('Гав-гав! Пряме влучання, Даніко!');
      if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
      this.updateBossBar();

      if (this.boss.hp <= 0) {
        this.boss.state = 'friendly';
        const firstWin = !this.bossDefeated;
        this.bossDefeated = true;
        this.saveBossDefeated();
        this.boss.speech = 'ЗДАЮСЯ! Ти найрозумніша Чемпіонка Школи!';
        this.boss.speechTimer = 6.0;
        this.updateBossBar();
        game.awardCoins(firstWin ? 100 : 40);
        game.awardXP(firstWin ? 100 : 40);
        game.spawnCoinFountain(this.boss.x, this.boss.y, 16);
        game.addFloatingText(this.boss.x, this.boss.y - 110, firstWin ? 'ПЕРЕМОГА НАД БОСОМ! +100 монет!' : 'Реванш виграно! +40 монет!', '#4ade80');
        game.showToast(firstWin ? 'ТИ ПЕРЕМОГЛА БОСА КВІЗ-3000! +100 монет і +1 Зірка Знань!' : 'Супер-реванш! +40 монет!');
        if (firstWin && window.SPIRIT_REWARDS) {
          window.SPIRIT_REWARDS.recordLearning('Бос Школи', 'Перемогла Робота Квіз-3000 у фінальній битві!');
        }
        if (window.confetti) window.confetti({ particleCount: 150, spread: 100 });
      } else {
        this.boss.speech = this.boss.hp === 2 ? 'БІП-БОП! Ой, мої шестерінки! Тримайся!' : 'ОСТАННЄ СЕРЦЕ! Ти занадто швидка й розумна!';
        this.boss.speechTimer = 3.5;
        this.boss.starCd = 3.5;
        game.addFloatingText(this.boss.x, this.boss.y - 100, `ВЛУЧАННЯ! Залишилось сердець: ${this.boss.hp}`, '#fde047');
      }
    }

    handlePointerClick(wx, wy) {
      // Клік по прапорцю змагань
      for (const g of this.compGates) {
        if (Math.hypot(wx - g.x, wy - (g.y - 75)) < 88) {
          this.startCompetition(g.type);
          return true;
        }
      }
      // Клік по Босу (почати бій або реванш!)
      if (this.boss && (this.boss.state === 'idle' || this.boss.state === 'friendly')) {
        if (Math.hypot(wx - this.boss.x, wy - this.boss.y) < 125) {
          this.startBossBattle();
          return true;
        }
      }
      return false;
    }

    update(dt, game) {
      if (!game || game.currentRoom !== 'mega_school') return;
      const t = performance.now() * 0.001;
      const p = game.player;

      if (this.boostTimer > 0) this.boostTimer = Math.max(0, this.boostTimer - dt);
      if (this.bossBeamTimer > 0) this.bossBeamTimer = Math.max(0, this.bossBeamTimer - dt);

      // 1. Летючі платформи
      this.floatingPlats.forEach(fp => {
        const oldX = fp.x;
        fp.x = fp.baseX + Math.sin(t * fp.spd + fp.phase) * fp.ampX;
        fp.y = fp.baseY + Math.cos(t * fp.spd * 1.3 + fp.phase) * fp.ampY;
        // Якщо Даніка стоїть на цій рухомій платформі — плавно веземо її разом із платформою!
        if (p.onGround && Math.abs(p.y - fp.y) < 22 && p.x >= fp.x - fp.w * 0.52 && p.x <= fp.x + fp.w * 0.52) {
          p.x += (fp.x - oldX);
          p.y = fp.y;
        }
      });

      // Бонусні дуги монет над платформами
      this.bonusArcCoins.forEach(c => {
        if (c.collected) return;
        if (Math.hypot(c.x - p.x, c.y - (p.y - 95)) < 85) {
          c.collected = true;
          game.collectCoinWithCombo(c.x, c.y, 5);
        }
      });

      // 2. Прискорювачі бігу (Turbo Boost Pads)
      this.boostPads.forEach(bp => {
        if (bp.cd > 0) bp.cd = Math.max(0, bp.cd - dt);
        if (bp.cd <= 0 && Math.abs(p.x - bp.x) < 62 && Math.abs(p.y - bp.y) < 32) {
          bp.cd = 3.0;
          this.boostTimer = 2.6;
          game.spawnSparkleBurst(p.x, p.y - 40, '#38bdf8', 22);
          game.addFloatingText(p.x, p.y - 160, 'ТУРБО-ШВИДКІСТЬ!', '#38bdf8');
          game.triggerShake(5, 0.15);
          if (window.soundFX && window.soundFX.playWhoosh) window.soundFX.playWhoosh();
        }
      });

      // 3. Паперові літачки (перестрибни за +5 монет!)
      this.planes.forEach(pl => {
        if (pl.hitCd > 0) pl.hitCd = Math.max(0, pl.hitCd - dt);
        if (pl.jumpRewardCd > 0) pl.jumpRewardCd = Math.max(0, pl.jumpRewardCd - dt);
        pl.x += pl.vx * dt;
        pl.y = pl.baseY + Math.sin(t * 4.2 + pl.phase) * 26;
        if (pl.x < pl.minX) { pl.x = pl.minX; pl.vx = Math.abs(pl.vx); }
        if (pl.x > pl.maxX) { pl.x = pl.maxX; pl.vx = -Math.abs(pl.vx); }

        const dx = Math.abs(p.x - pl.x);
        if (dx < 54 && !p.onGround && p.y < pl.y - 30 && pl.jumpRewardCd <= 0) {
          pl.jumpRewardCd = 3.0;
          game.collectCoinWithCombo(p.x, p.y - 40, 5, 'Перестрибнула! +5');
        } else if (dx < 46 && Math.abs((p.y - 95) - pl.y) < 52 && pl.hitCd <= 0 && game.hurtCooldown <= 0) {
          pl.hitCd = 1.6;
          game.hurtCooldown = 1.1;
          p.vy = -520; p.onGround = false;
          p.x += (pl.vx > 0 ? 70 : -70);
          game.triggerShake(7, 0.18);
          game.addFloatingText(p.x, p.y - 150, 'Упс! Літачок — стрибай вище!', '#fda4af');
          if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
        }
      });

      // 4. Стрибучі гімнастичні м'ячі-перешкоди
      this.dodgeballs.forEach(db => {
        if (db.hitCd > 0) db.hitCd = Math.max(0, db.hitCd - dt);
        if (db.jumpRewardCd > 0) db.jumpRewardCd = Math.max(0, db.jumpRewardCd - dt);
        db.x += db.vx * dt;
        db.vy += 1250 * dt;
        db.y += db.vy * dt;
        if (db.y >= 1105) { db.y = 1105; db.vy = -440; }
        if (db.x < db.minX) { db.x = db.minX; db.vx = Math.abs(db.vx); }
        if (db.x > db.maxX) { db.x = db.maxX; db.vx = -Math.abs(db.vx); }

        const dx = Math.abs(p.x - db.x);
        if (dx < 52 && !p.onGround && p.y < db.y - 35 && db.jumpRewardCd <= 0) {
          db.jumpRewardCd = 2.8;
          game.collectCoinWithCombo(p.x, p.y - 30, 5, 'Класний стрибок! +5');
        } else if (Math.hypot(p.x - db.x, (p.y - 55) - db.y) < 54 && db.hitCd <= 0 && game.hurtCooldown <= 0) {
          db.hitCd = 1.6;
          game.hurtCooldown = 1.1;
          p.vy = -540; p.onGround = false;
          game.triggerShake(7, 0.18);
          game.addFloatingText(p.x, p.y - 150, 'Стрибучий м’яч — перестрибуй!', '#fdba74');
          if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
        }
      });

      // 5. Активне змагання (таймер + збір кілець)
      if (this.activeComp) {
        this.activeComp.timeLeft -= dt;
        if (this.activeComp.type === 'race') {
          this.activeComp.rings.forEach(rg => {
            if (rg.got) return;
            if (Math.hypot(rg.x - p.x, rg.y - (p.y - 95)) < 88) {
              rg.got = true;
              this.activeComp.score++;
              game.collectCoinWithCombo(rg.x, rg.y, 5, `Кільце ${this.activeComp.score}/12!`);
              game.spawnSparkleBurst(rg.x, rg.y, '#38bdf8', 16);
              if (this.activeComp.score >= this.activeComp.goal) {
                this.stopCompetition(true);
                game.awardCoins(80);
                game.awardXP(70);
                game.spawnCoinFountain(p.x, p.y - 130, 12);
                game.showToast('ЧЕМПІОНКА ЗОРЯНОГО ЗАБІГУ! +80 монет і +1 Зірка Знань!');
                if (window.SPIRIT_REWARDS) window.SPIRIT_REWARDS.recordLearning('Змагання: Забіг', 'Пройшла Зоряний Паркур-Забіг (12/12 кілець)!');
                if (window.confetti) window.confetti({ particleCount: 130, spread: 90 });
              }
            }
          });
        }
        if (this.activeComp && this.activeComp.timeLeft <= 0) {
          const got = this.activeComp.score;
          this.stopCompetition(true);
          game.showToast(`Час вийшов! Твій результат: ${got}. Спробуй ще раз — ти точно зможеш!`);
        } else if (this.activeComp) {
          this.updateCompBanner();
        }
      }

      // 6. Кімнатний Бос Школи — «Робот Квіз-3000»
      if (this.boss) {
        const b = this.boss;
        if (b.speechTimer > 0) b.speechTimer = Math.max(0, b.speechTimer - dt);
        if (b.hurtTimer > 0) b.hurtTimer = Math.max(0, b.hurtTimer - dt);
        b.y = b.baseY + Math.sin(t * 2.8) * 26;

        // Авто-активація бою, коли Даніка підбігає до Боса вперше!
        if (b.state === 'idle' && Math.abs(p.x - b.x) < 420) {
          this.startBossBattle();
        }

        if (b.state === 'active') {
          const spd = b.hp === 1 ? 265 : (b.hp === 2 ? 220 : 175);
          b.x += Math.sign(b.vx) * spd * dt;
          if (b.x < b.minX) { b.x = b.minX; b.vx = 1; }
          if (b.x > b.maxX) { b.x = b.maxX; b.vx = -1; }

          // Бос кидає кумедні стрибучі чорнильні кульки
          b.orbCd -= dt;
          if (b.orbCd <= 0) {
            b.orbCd = b.hp === 1 ? 1.85 : 2.35;
            const dir = p.x < b.x ? -1 : 1;
            this.bossOrbs.push({ x: b.x, y: b.y + 45, vx: dir * (260 + Math.random() * 80), vy: -240, life: 4.5 });
          }

          // Кожні 3.4 сек з'являється Золота Зірка Щита — злови її, щоб атакувати Боса!
          if (!this.bossStar) {
            b.starCd -= dt;
            if (b.starCd <= 0) {
              const sx = Math.max(17950, Math.min(18850, b.x + (p.x < b.x ? -240 : 240)));
              this.bossStar = { x: sx, y: 1035, life: 9.0 };
              game.spawnSparkleBurst(sx, 1035, '#fde047', 16);
            }
          } else {
            this.bossStar.life -= dt;
            if (Math.hypot(this.bossStar.x - p.x, this.bossStar.y - (p.y - 80)) < 85) {
              this.bossStar = null;
              this.openBossStrikeQuestion();
            } else if (this.bossStar.life <= 0) {
              this.bossStar = null;
              b.starCd = 2.0;
            }
          }

          // Якщо Даніка пішла далеко від арени — ставимо бій на паузу
          if (p.x < 17300) {
            b.state = 'idle';
            this.bossOrbs = [];
            this.bossStar = null;
            this.updateBossBar();
          }
        }

        // Фізика чорнильних кульок Боса
        for (let i = this.bossOrbs.length - 1; i >= 0; i--) {
          const o = this.bossOrbs[i];
          o.life -= dt;
          o.vy += 1100 * dt;
          o.x += o.vx * dt;
          o.y += o.vy * dt;
          if (o.y >= 1110) { o.y = 1110; o.vy = -380; }
          if (Math.hypot(o.x - p.x, o.y - (p.y - 65)) < 54 && game.hurtCooldown <= 0) {
            this.bossOrbs.splice(i, 1);
            game.hurtCooldown = 1.0;
            p.vy = -480; p.onGround = false;
            game.triggerShake(8, 0.2);
            game.addFloatingText(p.x, p.y - 150, 'Ухиляйся від кульок Боса!', '#f472b6');
            if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
            continue;
          }
          if (o.life <= 0) this.bossOrbs.splice(i, 1);
        }
      }

      // 7. Живі привітні репліки NPC при проходженні повз
      const cfg = game.locations[game.currentRoom];
      (cfg && cfg.npcs ? cfg.npcs : []).forEach(npc => {
        const st = this.npcChatter[npc.id] || { text: '', timer: 0, cooldown: 0 };
        if (st.timer > 0) st.timer = Math.max(0, st.timer - dt);
        if (st.cooldown > 0) st.cooldown = Math.max(0, st.cooldown - dt);
        const d = Math.hypot(npc.x - p.x, npc.y - p.y);
        if (d < 360 && st.cooldown <= 0 && !game.activeDialogNpc) {
          const lines = NPC_AMBIENT_LINES[npc.id];
          if (lines && lines.length) {
            st.text = lines[Math.floor(Math.random() * lines.length)];
            st.timer = 3.2;
            st.cooldown = 14.0;
          }
        }
        this.npcChatter[npc.id] = st;
      });
    }

    renderWorldOverlay(ctx, game, camX, viewW) {
      if (!game || game.currentRoom !== 'mega_school') return;
      const t = performance.now() * 0.004;

      // 1. Сонячні пилинки атмосфери
      ctx.save();
      this.motes.forEach(m => {
        const mx = camX + ((m.rx * viewW + t * m.spd) % (viewW + 40)) - 20;
        const my = 120 + m.ry * 960 + Math.sin(t + m.phase) * 18;
        ctx.fillStyle = `rgba(254, 249, 195, ${(0.22 + 0.18 * Math.sin(t * 1.5 + m.phase)).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(mx, my, m.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();

      // 2. Турбо-прискорювачі на підлозі (яскраві блакитні стрілки-шеврони)
      this.boostPads.forEach(bp => {
        if (bp.x < camX - 160 || bp.x > camX + viewW + 160) return;
        ctx.save();
        ctx.translate(bp.x, bp.y - 6);
        const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 68);
        glow.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
        glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.ellipse(0, 0, 68, 18, 0, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = 'rgba(14, 165, 233, 0.85)';
        ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-52, -10, 104, 18, 9); ctx.fill(); ctx.stroke();

        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (let k = -1; k <= 1; k++) {
          const sx = k * 24 + ((t * 35) % 16) - 8;
          ctx.beginPath(); ctx.moveTo(sx - 6, -5); ctx.lineTo(sx + 4, -1); ctx.lineTo(sx - 6, 3); ctx.stroke();
        }
        ctx.restore();
      });

      // 3. Летючі чарівні платформи + дуги золотих монет
      this.floatingPlats.forEach(fp => {
        if (fp.x < camX - 240 || fp.x > camX + viewW + 240) return;
        ctx.save();
        ctx.translate(fp.x, fp.y);
        const g = ctx.createLinearGradient(-fp.w * 0.5, 0, fp.w * 0.5, 0);
        g.addColorStop(0, '#0284c7'); g.addColorStop(0.5, '#38bdf8'); g.addColorStop(1, '#0284c7');
        ctx.fillStyle = g;
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.roundRect(-fp.w * 0.5, 0, fp.w, 22, 11); ctx.fill(); ctx.stroke();
        // М'який відблиск знизу
        ctx.fillStyle = 'rgba(125, 211, 252, 0.35)';
        ctx.beginPath(); ctx.ellipse(0, 26, fp.w * 0.36, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });

      this.bonusArcCoins.forEach((c, idx) => {
        if (c.collected || c.x < camX - 100 || c.x > camX + viewW + 100) return;
        ctx.save();
        ctx.translate(c.x, c.y + Math.sin(t * 2 + idx) * 6);
        ctx.scale(0.72 + 0.28 * Math.abs(Math.cos(t * 1.5 + idx)), 1);
        ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fillStyle = '#fde047'; ctx.fill();
        ctx.lineWidth = 2.2; ctx.strokeStyle = '#b45309'; ctx.stroke();
        ctx.restore();
      });

      // 4. Прапорці старту Змагань
      this.compGates.forEach(g => {
        if (g.x < camX - 180 || g.x > camX + viewW + 180) return;
        ctx.save();
        ctx.translate(g.x, g.y);
        // Стійка прапорця
        ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -148); ctx.stroke();
        // Прапорець, що майорить
        const wave = Math.sin(t * 2.5 + g.x) * 7;
        ctx.fillStyle = g.color; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(2, -145);
        ctx.quadraticCurveTo(44, -155 + wave, 82, -135 + wave);
        ctx.lineTo(66, -118 + wave * 0.5);
        ctx.lineTo(82, -100 + wave);
        ctx.quadraticCurveTo(44, -108, 2, -102);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Підпис
        if (Math.hypot(game.player.x - g.x, game.player.y - g.y) < 420) {
          ctx.font = '800 16px "Nunito", sans-serif';
          const tw = ctx.measureText(g.title).width + 24;
          ctx.fillStyle = 'rgba(11, 18, 32, 0.86)';
          ctx.beginPath(); ctx.roundRect(-tw / 2, -190, tw, 30, 10); ctx.fill();
          ctx.strokeStyle = g.color; ctx.lineWidth = 1.6; ctx.stroke();
          ctx.fillStyle = '#fef9c3'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(g.title, 0, -175);
        }
        ctx.restore();
      });

      // 5. Кільця Зоряного Забігу (під час змагання!)
      if (this.activeComp && this.activeComp.type === 'race') {
        this.activeComp.rings.forEach((rg, i) => {
          if (rg.got || rg.x < camX - 120 || rg.x > camX + viewW + 120) return;
          ctx.save();
          ctx.translate(rg.x, rg.y + Math.sin(t * 2.4 + i) * 9);
          ctx.strokeStyle = '#fde047'; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.ellipse(0, 0, 32, 42, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(0, 0, 24, 34, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        });
      }

      // 6. Паперові літачки
      this.planes.forEach(pl => {
        if (pl.x < camX - 150 || pl.x > camX + viewW + 150) return;
        ctx.save();
        ctx.translate(pl.x, pl.y);
        const dir = pl.vx >= 0 ? 1 : -1;
        ctx.scale(dir, 1);
        // Пунктирний слід повітря
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.moveTo(-40, 2); ctx.lineTo(-95, 6); ctx.stroke(); ctx.setLineDash([]);
        // Літачок
        ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(36, 0); ctx.lineTo(-26, -18); ctx.lineTo(-16, 0); ctx.lineTo(-26, 14); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#bae6fd';
        ctx.beginPath(); ctx.moveTo(36, 0); ctx.lineTo(-16, 0); ctx.lineTo(-10, 11); ctx.closePath(); ctx.fill();
        ctx.restore();
      });

      // 7. Стрибучі гімнастичні м'ячі
      this.dodgeballs.forEach(db => {
        if (db.x < camX - 120 || db.x > camX + viewW + 120) return;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(db.x, 1132, db.r * 0.9, 8, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(15,23,42,0.28)'; ctx.fill();
        ctx.translate(db.x, db.y);
        ctx.rotate(db.x * 0.025);
        ctx.beginPath(); ctx.arc(0, 0, db.r, 0, Math.PI * 2);
        ctx.fillStyle = db.color; ctx.fill();
        ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff'; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-db.r * 0.7, 0); ctx.lineTo(db.r * 0.7, 0);
        ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3; ctx.stroke();
        ctx.restore();
      });

      // 8. КІМНАТНИЙ БОС ШКОЛИ: РОБОТ КВІЗ-3000!
      if (this.boss && this.boss.x > camX - 240 && this.boss.x < camX + viewW + 240) {
        const b = this.boss;
        ctx.save();
        // Тінь на підлозі
        ctx.beginPath(); ctx.ellipse(b.x, 1134, 68, 14, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.35)'; ctx.fill();

        const shakeX = b.hurtTimer > 0 ? Math.sin(t * 50) * 10 : 0;
        ctx.translate(b.x + shakeX, b.y);

        // Реактивне полум'я знизу
        const flameH = 26 + Math.sin(t * 16) * 8;
        ctx.fillStyle = b.state === 'friendly' ? '#4ade80' : '#38bdf8';
        ctx.beginPath(); ctx.moveTo(-20, 62); ctx.lineTo(20, 62); ctx.lineTo(0, 62 + flameH); ctx.closePath(); ctx.fill();

        // Енергетичний щит (якщо в бою!)
        if (b.state === 'active') {
          ctx.strokeStyle = 'rgba(244, 114, 182, 0.65)'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(0, 0, 88 + Math.sin(t * 5) * 4, 0, Math.PI * 2); ctx.stroke();
        }

        // Механічні ручки, що махають
        const armAng = Math.sin(t * 4) * 0.35;
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 10; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-58, 4); ctx.lineTo(-86, -14 + armAng * 40); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(58, 4);  ctx.lineTo(86, -14 - armAng * 40); ctx.stroke();

        // Корпус Робота (Pixar круглий корпус)
        const bodyGrad = ctx.createLinearGradient(-56, -60, 56, 60);
        bodyGrad.addColorStop(0, b.hurtTimer > 0 ? '#f43f5e' : (b.state === 'friendly' ? '#059669' : '#4f46e5'));
        bodyGrad.addColorStop(1, b.state === 'friendly' ? '#065f46' : '#1e1b4b');
        ctx.fillStyle = bodyGrad; ctx.strokeStyle = '#e0e7ff'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.roundRect(-58, -56, 116, 118, 36); ctx.fill(); ctx.stroke();

        // Антена з іскрою
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(0, -56); ctx.lineTo(0, -84); ctx.stroke();
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(0, -88, 9, 0, Math.PI * 2); ctx.fill();

        // LED-екран обличчя
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.roundRect(-42, -34, 84, 46, 14); ctx.fill();
        const eyeCol = b.state === 'friendly' ? '#4ade80' : (b.hurtTimer > 0 ? '#fde047' : '#38bdf8');
        ctx.fillStyle = eyeCol;
        ctx.beginPath(); ctx.arc(-18, -12, 9, 0, Math.PI * 2); ctx.arc(18, -12, 9, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = eyeCol; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath();
        if (b.state === 'friendly') { ctx.arc(0, -2, 14, 0.15 * Math.PI, 0.85 * Math.PI); }
        else { ctx.moveTo(-14, 2); ctx.lineTo(0, -3); ctx.lineTo(14, 2); }
        ctx.stroke();

        // Табличка імені
        const tag = b.state === 'friendly' ? 'Друг Квіз-3000 (Клік — Реванш!)' : (b.state === 'idle' ? 'БОС: Робот Квіз-3000 (Клік — Бій!)' : 'БОС КВІЗ-3000');
        ctx.font = '900 17px "Nunito", sans-serif';
        const tw = ctx.measureText(tag).width + 24;
        ctx.fillStyle = 'rgba(11, 18, 32, 0.88)';
        ctx.beginPath(); ctx.roundRect(-tw / 2, -132, tw, 30, 10); ctx.fill();
        ctx.strokeStyle = b.state === 'friendly' ? '#4ade80' : '#f472b6'; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.fillStyle = '#fef9c3'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(tag, 0, -117);

        // Репліка Боса
        if (b.speechTimer > 0 && b.speech) {
          game.drawSpeechBubble(ctx, 0, -158, b.speech);
        }
        ctx.restore();
      }

      // Чорнильні кульки Боса
      this.bossOrbs.forEach(o => {
        ctx.save();
        ctx.translate(o.x, o.y);
        ctx.fillStyle = '#c026d3'; ctx.strokeStyle = '#f5d0fe'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      });

      // Золота Зірка Пробиття Щита Боса!
      if (this.bossStar) {
        const s = this.bossStar;
        ctx.save();
        ctx.translate(s.x, s.y + Math.sin(t * 5) * 10);
        const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 56);
        glow.addColorStop(0, 'rgba(253, 224, 71, 0.85)');
        glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? 28 : 13;
          const a = (i * Math.PI) / 5 - Math.PI / 2 + t;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.font = '900 15px "Nunito", sans-serif';
        ctx.fillStyle = '#fef9c3'; ctx.textAlign = 'center';
        ctx.fillText('ЛОВИ ЗІРКУ!', 0, -38);
        ctx.restore();
      }

      // Лазерний промінь атаки Даніки по Босу!
      if (this.bossBeamTimer > 0 && this.boss) {
        ctx.save();
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 14 * (this.bossBeamTimer / 0.65);
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(game.player.x, game.player.y - 120); ctx.lineTo(this.boss.x, this.boss.y); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5 * (this.bossBeamTimer / 0.65);
        ctx.beginPath(); ctx.moveTo(game.player.x, game.player.y - 120); ctx.lineTo(this.boss.x, this.boss.y); ctx.stroke();
        ctx.restore();
      }

      // 9. Лінії швидкості навколо Даніки під час Турбо-прискорення!
      if (this.boostTimer > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          const ly = game.player.y - 45 - i * 48;
          const lx = game.player.x - game.player.facing * (55 + ((t * 140 + i * 33) % 70));
          ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx - game.player.facing * 48, ly); ctx.stroke();
        }
        ctx.restore();
      }

      // 10. Живі привітні хмаринки діалогів NPC (коли Даніка пробігає повз!)
      const cfg = game.locations[game.currentRoom];
      (cfg && cfg.npcs ? cfg.npcs : []).forEach(npc => {
        const st = this.npcChatter[npc.id];
        if (st && st.timer > 0 && st.text && npc.x > camX - 180 && npc.x < camX + viewW + 180) {
          game.drawSpeechBubble(ctx, npc.x, npc.y - 295, st.text);
        }
      });
    }
  }

  window.SPIRIT_ARCADE = new SpiritActionArcade();
})();
