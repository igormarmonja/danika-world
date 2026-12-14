// ============================================================================
// SPIRITFARER ACTION ARCADE ENGINE (v20261214_2)
// Мальовані спрайти у стилі Spiritfarer + плавна «жива» фізика:
// - Еластичний squash-and-stretch для стрибучих м'ячів
// - Плавний тангаж (нахил носа) та повітряний шлейф паперових літачків
// - Пружинне прогинання чарівних хмарних платформ при приземленні Даніки
// - 4-кадрова анімація Боса «Робот Квіз-3000» (idle, attack-телеграф, hurt, friendly)
// - Турбо-прискорювачі, 2 змагання на час, живі репліки друзів (0 емоджі!)
// ============================================================================

(function () {
  const BOSS_SAVE_KEY = 'danika_school_boss_v1';
  const ARCADE_VER = '20261214_2';

  const SPRITE_FILES = {
    boss_idle:     'assets/arcade/boss_idle.png',
    boss_attack:   'assets/arcade/boss_attack.png',
    boss_hurt:     'assets/arcade/boss_hurt.png',
    boss_friendly: 'assets/arcade/boss_friendly.png',
    plane:         'assets/arcade/prop_plane.png',
    dodgeball:     'assets/arcade/prop_dodgeball.png',
    platform:      'assets/arcade/prop_platform.png',
    boostpad:      'assets/arcade/prop_boostpad.png',
    flag:          'assets/arcade/prop_flag.png',
    star:          'assets/arcade/prop_star.png'
  };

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

      this.sprites = {};
      this.loadSprites();

      this.planes = [];
      this.dodgeballs = [];
      this.boostPads = [];
      this.floatingPlats = [];
      this.bonusArcCoins = [];

      this.compGates = [];
      this.activeComp = null;

      this.boss = null;
      this.bossOrbs = [];
      this.bossStar = null;
      this.bossBeamTimer = 0;
      this.bossQIdx = 0;

      this.motes = [];
      for (let i = 0; i < 32; i++) {
        this.motes.push({
          rx: Math.random(), ry: Math.random(),
          r: 1.8 + Math.random() * 2.8,
          spd: 10 + Math.random() * 18,
          phase: Math.random() * Math.PI * 2
        });
      }

      this.npcChatter = {};
      this.ensureDOM();
    }

    loadSprites() {
      Object.keys(SPRITE_FILES).forEach(k => {
        const im = new Image();
        im.onload = () => { this.sprites[k] = im; };
        im.src = SPRITE_FILES[k] + '?v=' + ARCADE_VER;
      });
    }

    drawSpriteFit(ctx, img, cx, cy, maxW, maxH, rot = 0, scaleX = 1, scaleY = 1, anchorBottom = false) {
      if (!img || !img.width || !img.height) return false;
      const asp = img.width / img.height;
      let dw = maxW, dh = maxW / asp;
      if (dh > maxH) { dh = maxH; dw = dh * asp; }
      ctx.save();
      ctx.translate(cx, anchorBottom ? cy - dh * 0.5 * Math.abs(scaleY) : cy);
      if (rot) ctx.rotate(rot);
      ctx.scale(scaleX, scaleY);
      ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
      ctx.restore();
      return true;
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
            border: 1.5px solid rgba(253, 224, 71, 0.85); border-radius: 16px;
            padding: 7px 16px; color: #fef9c3; font-family: 'Nunito', sans-serif;
            font-weight: 900; font-size: 0.85rem; display: none; align-items: center; gap: 12px;
            box-shadow: 0 10px 28px rgba(0,0,0,0.45); pointer-events: auto;
            max-width: 92vw;
          }
          #sp-arcade-boss-bar {
            position: fixed; top: calc(max(8px, env(safe-area-inset-top)) + 48px); left: 50%;
            transform: translateX(-50%); z-index: 100011;
            background: linear-gradient(135deg, rgba(49, 16, 66, 0.94), rgba(15, 23, 42, 0.92));
            border: 1.5px solid rgba(244, 114, 182, 0.85); border-radius: 16px;
            padding: 7px 16px; color: #fce7f3; font-family: 'Nunito', sans-serif;
            font-weight: 900; font-size: 0.83rem; display: none; align-items: center; gap: 12px;
            box-shadow: 0 10px 28px rgba(0,0,0,0.5); pointer-events: none;
          }
          .sp-hp-pip {
            display: inline-block; width: 15px; height: 15px; border-radius: 50%;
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

      // 1. Паперові літачки з плавним польотом, нахилом носа та м'яким шлейфом
      this.planes = [
        { id: 'pl_1', minX: 2580, maxX: 4520, x: 3800, y: 995, vx: -250, vy: 0, baseY: 995, phase: 0,   hitCd: 0, jumpRewardCd: 0, trail: [] },
        { id: 'pl_2', minX: 7450, maxX: 9380, x: 8900, y: 985, vx: -275, vy: 0, baseY: 985, phase: 1.5, hitCd: 0, jumpRewardCd: 0, trail: [] },
        { id: 'pl_3', minX: 9860, maxX: 11780, x: 11200, y: 990, vx: -260, vy: 0, baseY: 990, phase: 3.1, hitCd: 0, jumpRewardCd: 0, trail: [] }
      ];

      // 2. Стрибучі гімнастичні м'ячі з еластичним squash-and-stretch
      this.dodgeballs = [
        { id: 'db_1', minX: 850,   maxX: 1520,  x: 1200,  y: 1102, vx: 205,  vy: 0, r: 30, rot: 0, sx: 1, sy: 1, hitCd: 0, jumpRewardCd: 0 },
        { id: 'db_2', minX: 12550, maxX: 13680, x: 13100, y: 1102, vx: -235, vy: 0, r: 32, rot: 0, sx: 1, sy: 1, hitCd: 0, jumpRewardCd: 0 },
        { id: 'db_3', minX: 14750, maxX: 16100, x: 15500, y: 1102, vx: 220,  vy: 0, r: 30, rot: 0, sx: 1, sy: 1, hitCd: 0, jumpRewardCd: 0 }
      ];

      // 3. Мальовані турбо-килимки прискорення на підлозі
      this.boostPads = [
        { x: 1320,  y: 1135, w: 126, cd: 0, pulse: 0 },
        { x: 5250,  y: 1135, w: 126, cd: 0, pulse: 0 },
        { x: 10480, y: 1135, w: 126, cd: 0, pulse: 0 },
        { x: 14580, y: 1135, w: 126, cd: 0, pulse: 0 }
      ];

      // 4. Затишні чарівні хмарні полиці-платформи з м'яким прогинанням при приземленні
      this.floatingPlats = [
        { id: 'fp_1', baseX: 5620,  baseY: 885, x: 5620,  y: 885, w: 235, ampX: 135, ampY: 14, spd: 1.35, phase: 0,   dipY: 0, dipV: 0, hadPlayer: false },
        { id: 'fp_2', baseX: 10680, baseY: 865, x: 10680, y: 865, w: 235, ampX: 115, ampY: 18, spd: 1.5,  phase: 1.2, dipY: 0, dipV: 0, hadPlayer: false },
        { id: 'fp_3', baseX: 13040, baseY: 830, x: 13040, y: 830, w: 245, ampX: 150, ampY: 16, spd: 1.65, phase: 2.1, dipY: 0, dipV: 0, hadPlayer: false },
        { id: 'fp_4', baseX: 15720, baseY: 865, x: 15720, y: 865, w: 235, ampX: 140, ampY: 16, spd: 1.45, phase: 0.7, dipY: 0, dipV: 0, hadPlayer: false }
      ];
      this.bonusArcCoins = [];
      this.floatingPlats.forEach(fp => {
        for (let k = -2; k <= 2; k++) {
          this.bonusArcCoins.push({
            x: fp.baseX + k * 58,
            y: fp.baseY - 78 - (2 - Math.abs(k)) * 22,
            collected: false
          });
        }
      });

      // 5. Мальовані прапорці старту Змагань
      this.compGates = [
        { id: 'gate_basket_yard', type: 'basket', x: 1600,  y: 1135, title: 'Баскетбол Бліц (45с)', color: '#f59e0b' },
        { id: 'gate_race_gym',    type: 'race',   x: 12180, y: 1135, title: 'Зоряний Забіг (40с)',  color: '#38bdf8' },
        { id: 'gate_basket_gym',  type: 'basket', x: 13440, y: 1135, title: 'Баскетбол Бліц (45с)', color: '#f59e0b' }
      ];

      // 6. Кімнатний Бос Школи — «Робот Квіз-3000» (4 живі мальовані анімації!)
      this.boss = {
        x: 18480, y: 860, baseY: 855, minX: 18060, maxX: 18840,
        vx: -165, hp: 3, maxHp: 3,
        state: this.bossDefeated ? 'friendly' : 'idle',
        hurtTimer: 0, attackAnimTimer: 0, pendingThrow: false,
        orbCd: 2.1, starCd: 2.8,
        speech: this.bossDefeated ? 'Привіт, Чемпіонко Даніко!' : 'Хе-хе! Я Робот Квіз-3000! Спробуй перемогти мене!',
        speechTimer: 4.0
      };
    }

    getDynamicPlatforms() {
      return this.floatingPlats.map(fp => ({
        x1: fp.x - fp.w * 0.5,
        x2: fp.x + fp.w * 0.5,
        y: fp.y + (fp.dipY || 0),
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
          const ry = (i % 3 === 1) ? 895 : ((i % 3 === 2) ? 980 : 1045);
          rings.push({ x: rx, y: ry, got: false });
        }
        this.activeComp = { type: 'race', timeLeft: 40, score: 0, goal: 12, rings };
        this.boostTimer = 2.0;
        game.showToast('ЗОРЯНИЙ ЗАБІГ! Збери 12 золотих зірок за 40 секунд! Використовуй подвійний стрибок!');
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
      if (window.roblox3D && window.roblox3D.triggerShake) window.roblox3D.triggerShake(9, 0.22);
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
        t.textContent = `Зоряний Забіг • ${sec} сек • Зірки: ${this.activeComp.score}/${this.activeComp.goal}`;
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
      this.boss.orbCd = 1.8;
      this.boss.starCd = 2.4;
      this.boss.attackAnimTimer = 0;
      this.boss.pendingThrow = false;
      this.boss.speech = 'Увага! Перестрибуй чарівні кульки і лови Золоту Зірку Щита!';
      this.boss.speechTimer = 4.2;
      this.bossOrbs = [];
      this.bossStar = null;
      this.updateBossBar();
      if (window.roblox3D) {
        window.roblox3D.triggerShake(8, 0.25);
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
      this.boss.hurtTimer = 1.05;
      this.boss.attackAnimTimer = 0;
      this.boss.pendingThrow = false;
      this.bossBeamTimer = 0.65;
      this.bossOrbs = [];
      game.triggerShake(12, 0.32);
      game.spawnSparkleBurst(this.boss.x, this.boss.y, '#fde047', 34);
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
        game.addFloatingText(this.boss.x, this.boss.y - 115, firstWin ? 'ПЕРЕМОГА НАД БОСОМ! +100 монет!' : 'Реванш виграно! +40 монет!', '#4ade80');
        game.showToast(firstWin ? 'ТИ ПЕРЕМОГЛА БОСА КВІЗ-3000! +100 монет і +1 Зірка Знань!' : 'Супер-реванш! +40 монет!');
        if (firstWin && window.SPIRIT_REWARDS) {
          window.SPIRIT_REWARDS.recordLearning('Бос Школи', 'Перемогла Робота Квіз-3000 у фінальній битві!');
        }
        if (window.confetti) window.confetti({ particleCount: 150, spread: 100 });
      } else {
        this.boss.speech = this.boss.hp === 2 ? 'БІП-БОП! Ой, мої шестерінки! Тримайся!' : 'ОСТАННЄ СЕРЦЕ! Ти занадто швидка й розумна!';
        this.boss.speechTimer = 3.5;
        this.boss.starCd = 3.5;
        game.addFloatingText(this.boss.x, this.boss.y - 105, `ВЛУЧАННЯ! Залишилось сердець: ${this.boss.hp}`, '#fde047');
      }
    }

    handlePointerClick(wx, wy) {
      for (const g of this.compGates) {
        if (Math.hypot(wx - g.x, wy - (g.y - 80)) < 90) {
          this.startCompetition(g.type);
          return true;
        }
      }
      if (this.boss && (this.boss.state === 'idle' || this.boss.state === 'friendly')) {
        if (Math.hypot(wx - this.boss.x, wy - this.boss.y) < 130) {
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

      // 1. Хмарні платформи + м'яка пружина прогинання при приземленні!
      this.floatingPlats.forEach(fp => {
        const oldX = fp.x;
        fp.x = fp.baseX + Math.sin(t * fp.spd + fp.phase) * fp.ampX;
        fp.y = fp.baseY + Math.cos(t * fp.spd * 1.2 + fp.phase) * fp.ampY;

        // Пружинне прогинання (damped harmonic oscillator)
        const springK = 140, damp = 14;
        fp.dipV += (-springK * fp.dipY - damp * fp.dipV) * dt;
        fp.dipY += fp.dipV * dt;

        const onThis = p.onGround && Math.abs(p.y - (fp.y + fp.dipY)) < 24 && p.x >= fp.x - fp.w * 0.52 && p.x <= fp.x + fp.w * 0.52;
        if (onThis) {
          if (!fp.hadPlayer) {
            fp.dipV = 165; // Легке приємне прогинання хмаринки під ніжками Даніки!
            game.spawnSparkleBurst(p.x, fp.y + 12, '#fef9c3', 8);
          }
          p.x += (fp.x - oldX);
          p.y = fp.y + fp.dipY;
        }
        fp.hadPlayer = onThis;
      });

      this.bonusArcCoins.forEach(c => {
        if (c.collected) return;
        if (Math.hypot(c.x - p.x, c.y - (p.y - 95)) < 85) {
          c.collected = true;
          game.collectCoinWithCombo(c.x, c.y, 5);
        }
      });

      // 2. Турбо-килимки прискорення
      this.boostPads.forEach(bp => {
        if (bp.cd > 0) bp.cd = Math.max(0, bp.cd - dt);
        if (bp.pulse > 0) bp.pulse = Math.max(0, bp.pulse - dt * 2.5);
        if (bp.cd <= 0 && Math.abs(p.x - bp.x) < 62 && Math.abs(p.y - bp.y) < 32) {
          bp.cd = 3.0;
          bp.pulse = 1.0;
          this.boostTimer = 2.6;
          game.spawnSparkleBurst(p.x, p.y - 36, '#38bdf8', 20);
          game.addFloatingText(p.x, p.y - 160, 'ТУРБО-ШВИДКІСТЬ!', '#7dd3fc');
          game.triggerShake(4, 0.14);
          if (window.soundFX && window.soundFX.playWhoosh) window.soundFX.playWhoosh();
        }
      });

      // 3. Паперові літачки (плавний політ + реальний нахил носа + м'який шлейф)
      this.planes.forEach(pl => {
        if (pl.hitCd > 0) pl.hitCd = Math.max(0, pl.hitCd - dt);
        if (pl.jumpRewardCd > 0) pl.jumpRewardCd = Math.max(0, pl.jumpRewardCd - dt);
        const prevY = pl.y;
        pl.x += pl.vx * dt;
        pl.y = pl.baseY + Math.sin(t * 3.4 + pl.phase) * 28;
        pl.vy = (pl.y - prevY) / Math.max(0.001, dt);
        if (pl.x < pl.minX) { pl.x = pl.minX; pl.vx = Math.abs(pl.vx); pl.trail = []; }
        if (pl.x > pl.maxX) { pl.x = pl.maxX; pl.vx = -Math.abs(pl.vx); pl.trail = []; }

        pl.trail.push({ x: pl.x, y: pl.y });
        if (pl.trail.length > 14) pl.trail.shift();

        const dx = Math.abs(p.x - pl.x);
        if (dx < 56 && !p.onGround && p.y < pl.y - 28 && pl.jumpRewardCd <= 0) {
          pl.jumpRewardCd = 3.0;
          game.collectCoinWithCombo(p.x, p.y - 40, 5, 'Перестрибнула! +5');
        } else if (dx < 44 && Math.abs((p.y - 95) - pl.y) < 48 && pl.hitCd <= 0 && game.hurtCooldown <= 0) {
          pl.hitCd = 1.6;
          game.hurtCooldown = 1.1;
          p.vy = -510; p.onGround = false;
          p.x += (pl.vx > 0 ? 64 : -64);
          game.triggerShake(6, 0.16);
          game.addFloatingText(p.x, p.y - 150, 'Упс! Літачок — стрибай вище!', '#fda4af');
          if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
        }
      });

      // 4. Стрибучі гімнастичні м'ячі (еластичний squash-and-stretch + м'яке обертання!)
      this.dodgeballs.forEach(db => {
        if (db.hitCd > 0) db.hitCd = Math.max(0, db.hitCd - dt);
        if (db.jumpRewardCd > 0) db.jumpRewardCd = Math.max(0, db.jumpRewardCd - dt);
        db.x += db.vx * dt;
        db.vy += 1220 * dt;
        db.y += db.vy * dt;
        db.rot += (db.vx * dt) / Math.max(20, db.r);
        // Плавне повернення форми м'яча до 1.0 після стискання
        db.sx += (1 - db.sx) * Math.min(1, dt * 11);
        db.sy += (1 - db.sy) * Math.min(1, dt * 11);

        if (db.y >= 1102) {
          db.y = 1102;
          db.vy = -445;
          db.sx = 1.24; // Пружне сплющення при ударі об паркет!
          db.sy = 0.78;
        }
        if (db.x < db.minX) { db.x = db.minX; db.vx = Math.abs(db.vx); }
        if (db.x > db.maxX) { db.x = db.maxX; db.vx = -Math.abs(db.vx); }

        const dx = Math.abs(p.x - db.x);
        if (dx < 52 && !p.onGround && p.y < db.y - 34 && db.jumpRewardCd <= 0) {
          db.jumpRewardCd = 2.8;
          game.collectCoinWithCombo(p.x, p.y - 30, 5, 'Класний стрибок! +5');
        } else if (Math.hypot(p.x - db.x, (p.y - 55) - db.y) < 52 && db.hitCd <= 0 && game.hurtCooldown <= 0) {
          db.hitCd = 1.6;
          game.hurtCooldown = 1.1;
          p.vy = -530; p.onGround = false;
          db.sx = 1.25; db.sy = 0.78;
          game.triggerShake(6, 0.16);
          game.addFloatingText(p.x, p.y - 150, 'Стрибучий м’яч — перестрибуй!', '#fdba74');
          if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
        }
      });

      // 5. Активне змагання
      if (this.activeComp) {
        this.activeComp.timeLeft -= dt;
        if (this.activeComp.type === 'race') {
          this.activeComp.rings.forEach(rg => {
            if (rg.got) return;
            if (Math.hypot(rg.x - p.x, rg.y - (p.y - 95)) < 88) {
              rg.got = true;
              this.activeComp.score++;
              game.collectCoinWithCombo(rg.x, rg.y, 5, `Зірка ${this.activeComp.score}/12!`);
              game.spawnSparkleBurst(rg.x, rg.y, '#fde047', 16);
              if (this.activeComp.score >= this.activeComp.goal) {
                this.stopCompetition(true);
                game.awardCoins(80);
                game.awardXP(70);
                game.spawnCoinFountain(p.x, p.y - 130, 12);
                game.showToast('ЧЕМПІОНКА ЗОРЯНОГО ЗАБІГУ! +80 монет і +1 Зірка Знань!');
                if (window.SPIRIT_REWARDS) window.SPIRIT_REWARDS.recordLearning('Змагання: Забіг', 'Пройшла Зоряний Паркур-Забіг (12/12 зірок)!');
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

      // 6. Кімнатний Бос Школи — «Робот Квіз-3000» (з плавною анімацією кидка!)
      if (this.boss) {
        const b = this.boss;
        if (b.speechTimer > 0) b.speechTimer = Math.max(0, b.speechTimer - dt);
        if (b.hurtTimer > 0) b.hurtTimer = Math.max(0, b.hurtTimer - dt);
        if (b.attackAnimTimer > 0) {
          b.attackAnimTimer = Math.max(0, b.attackAnimTimer - dt);
          if (b.pendingThrow && b.attackAnimTimer <= 0.18) {
            b.pendingThrow = false;
            const dir = p.x < b.x ? -1 : 1;
            this.bossOrbs.push({ x: b.x + dir * 48, y: b.y + 18, vx: dir * (255 + Math.random() * 75), vy: -250, sx: 1, sy: 1, life: 4.5 });
            if (window.soundFX && window.soundFX.playWhoosh) window.soundFX.playWhoosh();
          }
        }
        b.y = b.baseY + Math.sin(t * 2.5) * 20;

        if (b.state === 'idle' && Math.abs(p.x - b.x) < 420) {
          this.startBossBattle();
        }

        if (b.state === 'active') {
          const spd = b.hp === 1 ? 245 : (b.hp === 2 ? 205 : 165);
          b.x += Math.sign(b.vx) * spd * dt;
          if (b.x < b.minX) { b.x = b.minX; b.vx = 1; }
          if (b.x > b.maxX) { b.x = b.maxX; b.vx = -1; }

          b.orbCd -= dt;
          if (b.orbCd <= 0 && b.hurtTimer <= 0) {
            b.orbCd = b.hp === 1 ? 2.0 : 2.5;
            b.attackAnimTimer = 0.52; // 0.34с красива анімація замаху перед кидком!
            b.pendingThrow = true;
          }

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

          if (p.x < 17300) {
            b.state = 'idle';
            this.bossOrbs = [];
            this.bossStar = null;
            this.updateBossBar();
          }
        }

        for (let i = this.bossOrbs.length - 1; i >= 0; i--) {
          const o = this.bossOrbs[i];
          o.life -= dt;
          o.vy += 1080 * dt;
          o.x += o.vx * dt;
          o.y += o.vy * dt;
          o.sx += (1 - o.sx) * Math.min(1, dt * 10);
          o.sy += (1 - o.sy) * Math.min(1, dt * 10);
          if (o.y >= 1110) { o.y = 1110; o.vy = -385; o.sx = 1.24; o.sy = 0.76; }
          if (Math.hypot(o.x - p.x, o.y - (p.y - 65)) < 50 && game.hurtCooldown <= 0) {
            this.bossOrbs.splice(i, 1);
            game.hurtCooldown = 1.0;
            p.vy = -480; p.onGround = false;
            game.triggerShake(7, 0.18);
            game.addFloatingText(p.x, p.y - 150, 'Ухиляйся від кульок Боса!', '#f472b6');
            if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
            continue;
          }
          if (o.life <= 0) this.bossOrbs.splice(i, 1);
        }
      }

      // 7. Живі привітні репліки NPC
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

      // 1. Теплі сонячні пилинки
      ctx.save();
      this.motes.forEach(m => {
        const mx = camX + ((m.rx * viewW + t * m.spd) % (viewW + 40)) - 20;
        const my = 120 + m.ry * 960 + Math.sin(t + m.phase) * 16;
        ctx.fillStyle = `rgba(254, 249, 195, ${(0.18 + 0.16 * Math.sin(t * 1.4 + m.phase)).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(mx, my, m.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();

      // 2. Мальовані турбо-килимки прискорення на підлозі
      this.boostPads.forEach(bp => {
        if (bp.x < camX - 160 || bp.x > camX + viewW + 160) return;
        ctx.save();
        const sc = 1 + bp.pulse * 0.12;
        const glow = ctx.createRadialGradient(bp.x, bp.y - 6, 8, bp.x, bp.y - 6, 72);
        glow.addColorStop(0, `rgba(125, 211, 252, ${(0.34 + 0.12 * Math.sin(t * 2 + bp.x)).toFixed(2)})`);
        glow.addColorStop(1, 'rgba(125, 211, 252, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.ellipse(bp.x, bp.y - 6, 72, 18, 0, 0, Math.PI * 2); ctx.fill();

        if (!this.drawSpriteFit(ctx, this.sprites.boostpad, bp.x, bp.y - 8, 134, 62, 0, sc, sc, false)) {
          ctx.fillStyle = 'rgba(14, 165, 233, 0.78)';
          ctx.beginPath(); ctx.roundRect(bp.x - 52, bp.y - 16, 104, 16, 8); ctx.fill();
        }
        ctx.restore();
      });

      // 3. Мальовані хмарно-дерев'яні платформи + золоті монети
      this.floatingPlats.forEach(fp => {
        if (fp.x < camX - 260 || fp.x > camX + viewW + 260) return;
        const py = fp.y + (fp.dipY || 0);
        ctx.save();
        const glow = ctx.createRadialGradient(fp.x, py + 24, 10, fp.x, py + 24, fp.w * 0.52);
        glow.addColorStop(0, 'rgba(254, 243, 199, 0.35)');
        glow.addColorStop(1, 'rgba(254, 243, 199, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.ellipse(fp.x, py + 28, fp.w * 0.5, 20, 0, 0, Math.PI * 2); ctx.fill();

        if (!this.drawSpriteFit(ctx, this.sprites.platform, fp.x, py + 24, fp.w + 26, 118, 0, 1, 1, false)) {
          ctx.fillStyle = '#d97706'; ctx.strokeStyle = '#fef3c7'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.roundRect(fp.x - fp.w * 0.5, py, fp.w, 22, 11); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      });

      this.bonusArcCoins.forEach((c, idx) => {
        if (c.collected || c.x < camX - 100 || c.x > camX + viewW + 100) return;
        ctx.save();
        ctx.translate(c.x, c.y + Math.sin(t * 2 + idx) * 5);
        ctx.scale(0.74 + 0.26 * Math.abs(Math.cos(t * 1.5 + idx)), 1);
        ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fillStyle = '#fde047'; ctx.fill();
        ctx.lineWidth = 2.2; ctx.strokeStyle = '#b45309'; ctx.stroke();
        ctx.restore();
      });

      // 4. Мальовані прапорці старту Змагань
      this.compGates.forEach(g => {
        if (g.x < camX - 180 || g.x > camX + viewW + 180) return;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(g.x, g.y - 2, 34, 8, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(15,23,42,0.24)'; ctx.fill();

        const sway = Math.sin(t * 1.6 + g.x * 0.01) * 0.045;
        if (!this.drawSpriteFit(ctx, this.sprites.flag, g.x + 12, g.y + 4, 138, 178, sway, 1, 1, true)) {
          ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(g.x, g.y); ctx.lineTo(g.x, g.y - 145); ctx.stroke();
        }

        if (Math.hypot(game.player.x - g.x, game.player.y - g.y) < 380) {
          ctx.font = '800 15px "Nunito", sans-serif';
          const tw = ctx.measureText(g.title).width + 24;
          ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
          ctx.beginPath(); ctx.roundRect(g.x - tw / 2, g.y - 208, tw, 28, 10); ctx.fill();
          ctx.strokeStyle = g.color; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.fillStyle = '#fef9c3'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(g.title, g.x, g.y - 194);
        }
        ctx.restore();
      });

      // 5. Золоті зірки Зоряного Забігу (під час активного змагання!)
      if (this.activeComp && this.activeComp.type === 'race') {
        this.activeComp.rings.forEach((rg, i) => {
          if (rg.got || rg.x < camX - 120 || rg.x > camX + viewW + 120) return;
          const ry = rg.y + Math.sin(t * 2.2 + i) * 8;
          ctx.save();
          const glow = ctx.createRadialGradient(rg.x, ry, 6, rg.x, ry, 44);
          glow.addColorStop(0, 'rgba(253, 224, 71, 0.6)');
          glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath(); ctx.arc(rg.x, ry, 44, 0, Math.PI * 2); ctx.fill();
          const pulse = 1 + Math.sin(t * 3 + i) * 0.08;
          if (!this.drawSpriteFit(ctx, this.sprites.star, rg.x, ry, 72, 72, Math.sin(t + i) * 0.18, pulse, pulse, false)) {
            ctx.strokeStyle = '#fde047'; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.arc(rg.x, ry, 28, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.restore();
        });
      }

      // 6. Мальовані паперові літачки з плавним повітряним шлейфом та нахилом носа!
      this.planes.forEach(pl => {
        if (pl.x < camX - 180 || pl.x > camX + viewW + 180) return;
        ctx.save();
        if (pl.trail && pl.trail.length > 2) {
          for (let i = 1; i < pl.trail.length; i++) {
            const frac = i / pl.trail.length;
            ctx.strokeStyle = `rgba(255, 251, 235, ${(frac * 0.48).toFixed(2)})`;
            ctx.lineWidth = 1.5 + frac * 3.5;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(pl.trail[i - 1].x, pl.trail[i - 1].y);
            ctx.lineTo(pl.trail[i].x, pl.trail[i].y);
            ctx.stroke();
          }
        }
        const dir = pl.vx >= 0 ? 1 : -1;
        const pitch = Math.max(-0.28, Math.min(0.28, Math.atan2(pl.vy, Math.abs(pl.vx)) * 0.55));
        if (!this.drawSpriteFit(ctx, this.sprites.plane, pl.x, pl.y, 92, 62, pitch * dir, dir, 1, false)) {
          ctx.translate(pl.x, pl.y); ctx.scale(dir, 1);
          ctx.fillStyle = '#fef9c3'; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(32, 0); ctx.lineTo(-24, -14); ctx.lineTo(-14, 0); ctx.lineTo(-24, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      });

      // 7. Мальовані стрибучі гімнастичні м'ячі (еластичний squash-and-stretch + динамічна тінь!)
      this.dodgeballs.forEach(db => {
        if (db.x < camX - 120 || db.x > camX + viewW + 120) return;
        ctx.save();
        const hAbove = Math.max(0, 1102 - db.y);
        const shScale = Math.max(0.42, 1 - hAbove / 260);
        ctx.beginPath(); ctx.ellipse(db.x, 1134, db.r * 0.95 * shScale, 8 * shScale, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(15, 23, 42, ${(0.28 * shScale).toFixed(2)})`; ctx.fill();

        const sz = db.r * 2.15;
        if (!this.drawSpriteFit(ctx, this.sprites.dodgeball, db.x, db.y, sz, sz, db.rot, db.sx, db.sy, false)) {
          ctx.translate(db.x, db.y); ctx.scale(db.sx, db.sy);
          ctx.beginPath(); ctx.arc(0, 0, db.r, 0, Math.PI * 2); ctx.fillStyle = '#ef4444'; ctx.fill();
        }
        ctx.restore();
      });

      // 8. МАЛЬОВАНИЙ КІМНАТНИЙ БОС ШКОЛИ: РОБОТ КВІЗ-3000 (4 ЖИВІ АНІМАЦІЇ!)
      if (this.boss && this.boss.x > camX - 280 && this.boss.x < camX + viewW + 280) {
        const b = this.boss;
        ctx.save();
        const hBob = b.y - b.baseY;
        const shSc = Math.max(0.75, 1 - (hBob + 24) / 240);
        ctx.beginPath(); ctx.ellipse(b.x, 1134, 72 * shSc, 14 * shSc, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.30)'; ctx.fill();

        const faceDir = game.player.x < b.x ? -1 : 1;
        const shakeX = b.hurtTimer > 0 ? Math.sin(t * 48) * 9 : 0;
        const tilt = b.hurtTimer > 0 ? -0.14 * faceDir : (b.attackAnimTimer > 0 ? 0.08 * faceDir : Math.sin(t * 1.4) * 0.04);
        const scX = (b.hurtTimer > 0 ? 1.08 : 1) * faceDir;
        const scY = b.hurtTimer > 0 ? 0.92 : (1 + Math.sin(t * 2.5) * 0.025);

        // М'який чарівний щит під час бою
        if (b.state === 'active') {
          const shGrad = ctx.createRadialGradient(b.x, b.y, 48, b.x, b.y, 112);
          shGrad.addColorStop(0, 'rgba(244, 114, 182, 0)');
          shGrad.addColorStop(0.8, 'rgba(244, 114, 182, 0.16)');
          shGrad.addColorStop(1, 'rgba(244, 114, 182, 0.45)');
          ctx.fillStyle = shGrad;
          ctx.beginPath(); ctx.arc(b.x, b.y, 112 + Math.sin(t * 4) * 4, 0, Math.PI * 2); ctx.fill();
        }

        const poseKey = b.hurtTimer > 0 ? 'boss_hurt'
          : (b.state === 'friendly' ? 'boss_friendly'
          : (b.attackAnimTimer > 0 ? 'boss_attack' : 'boss_idle'));
        const sp = this.sprites[poseKey] || this.sprites.boss_idle;

        if (!this.drawSpriteFit(ctx, sp, b.x + shakeX, b.y, 215, 225, tilt, scX, scY, false)) {
          ctx.fillStyle = '#4f46e5'; ctx.beginPath(); ctx.arc(b.x, b.y, 62, 0, Math.PI * 2); ctx.fill();
        }

        // Акуратна підпис-табличка Боса
        const tag = b.state === 'friendly' ? 'Друг Квіз-3000 (Клік — Реванш)' : (b.state === 'idle' ? 'БОС: Робот Квіз-3000 (Клік — Бій!)' : 'БОС КВІЗ-3000');
        ctx.font = '800 16px "Nunito", sans-serif';
        const tw = ctx.measureText(tag).width + 24;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
        ctx.beginPath(); ctx.roundRect(b.x - tw / 2, b.y - 146, tw, 28, 10); ctx.fill();
        ctx.strokeStyle = b.state === 'friendly' ? '#4ade80' : '#f472b6'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = '#fef9c3'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(tag, b.x, b.y - 132);

        if (b.speechTimer > 0 && b.speech) {
          game.drawSpeechBubble(ctx, b.x, b.y - 172, b.speech);
        }
        ctx.restore();
      }

      // М'які сяючі лавандові кульки Боса (з еластичним відскоком!)
      this.bossOrbs.forEach(o => {
        ctx.save();
        const shSc = Math.max(0.4, 1 - Math.max(0, 1110 - o.y) / 240);
        ctx.beginPath(); ctx.ellipse(o.x, 1134, 22 * shSc, 6 * shSc, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(88, 28, 135, ${(0.28 * shSc).toFixed(2)})`; ctx.fill();
        ctx.translate(o.x, o.y); ctx.scale(o.sx, o.sy);
        const og = ctx.createRadialGradient(-6, -6, 3, 0, 0, 22);
        og.addColorStop(0, '#fae8ff'); og.addColorStop(0.45, '#d946ef'); og.addColorStop(1, '#701a75');
        ctx.fillStyle = og; ctx.strokeStyle = '#f5d0fe'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      });

      // Мальована Золота Зірка Пробиття Щита Боса!
      if (this.bossStar) {
        const s = this.bossStar;
        const sy = s.y + Math.sin(t * 4) * 9;
        ctx.save();
        const glow = ctx.createRadialGradient(s.x, sy, 8, s.x, sy, 62);
        glow.addColorStop(0, 'rgba(253, 224, 71, 0.72)');
        glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(s.x, sy, 62, 0, Math.PI * 2); ctx.fill();

        const pulse = 1 + Math.sin(t * 5) * 0.08;
        if (!this.drawSpriteFit(ctx, this.sprites.star, s.x, sy, 86, 86, Math.sin(t * 2) * 0.22, pulse, pulse, false)) {
          ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(s.x, sy, 26, 0, Math.PI * 2); ctx.fill();
        }
        ctx.font = '900 15px "Nunito", sans-serif';
        ctx.fillStyle = '#fef9c3'; ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(15,23,42,0.85)'; ctx.lineWidth = 3.5;
        ctx.strokeText('ЛОВИ ЗІРКУ!', s.x, sy - 48);
        ctx.fillText('ЛОВИ ЗІРКУ!', s.x, sy - 48);
        ctx.restore();
      }

      // Зоряний промінь атаки Даніки по Босу
      if (this.bossBeamTimer > 0 && this.boss) {
        ctx.save();
        const k = this.bossBeamTimer / 0.65;
        ctx.strokeStyle = `rgba(253, 224, 71, ${k.toFixed(2)})`; ctx.lineWidth = 14 * k; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(game.player.x, game.player.y - 120); ctx.lineTo(this.boss.x, this.boss.y); ctx.stroke();
        ctx.strokeStyle = `rgba(255, 255, 255, ${k.toFixed(2)})`; ctx.lineWidth = 5 * k;
        ctx.beginPath(); ctx.moveTo(game.player.x, game.player.y - 120); ctx.lineTo(this.boss.x, this.boss.y); ctx.stroke();
        ctx.restore();
      }

      // М'які лінії вітру під час Турбо-прискорення
      if (this.boostTimer > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.62)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          const ly = game.player.y - 45 - i * 48;
          const lx = game.player.x - game.player.facing * (55 + ((t * 140 + i * 33) % 70));
          ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx - game.player.facing * 44, ly); ctx.stroke();
        }
        ctx.restore();
      }

      // Живі привітні хмаринки діалогів NPC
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
