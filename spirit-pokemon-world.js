// ============================================================================
// SPIRITFARER POKEMON WORLD: ПОКЕ-ДОЛИНА ТА АРЕНА ЧЕМПІОНІВ (v20261216_1)
// 4 мальовані зони (9,600px), 6 покемонів для ловлі з анімацією Покеболу
// та Покедексом, вибір активного покемона-супутника, рухомі перешкоди,
// хмарні платформи, Поке-Забіг на час та Кімнатний Бос «Мега-Вогнекрил»!
// (100% мальовані спрайти Spiritfarer, 0 емоджі!)
// ============================================================================

(function () {
  const ZONE_W = 2400;
  const VER = '20261216_1';
  const POKE_SAVE_KEY = 'danika_pokemon_world_v1';

  const POKE_SPECIES = [
    {
      id: 'pika', name: 'Піка-Іскра', element: 'Електро', color: '#facc15',
      img: 'assets/pokemon/poke_pika.png', x: 1740, y: 1135, minX: 1500, maxX: 2040,
      fact: 'Заряджає свої пухнасті щічки веселими іскорками та дуже любить яблучка!',
      q: 'Електро-загадка Піка-Іскри: Скільки буде 9 + 6?',
      options: ['14', '15', '16'], correct: 1
    },
    {
      id: 'bulba', name: 'Бульба-Лист', element: 'Трава', color: '#4ade80',
      img: 'assets/pokemon/poke_bulba.png', x: 3260, y: 1135, minX: 2980, maxX: 3600,
      fact: 'На спинці носить чарівну квіткову цибулинку, яка росте від сонячного світла!',
      q: 'Лісова загадка Бульба-Листа: Що потрібно зеленим рослинам, щоб рости?',
      options: ['Сонце і вода', 'Тільки сніг', 'Лише цукерки'], correct: 0
    },
    {
      id: 'char', name: 'Чар-Вогник', element: 'Вогонь', color: '#fb923c',
      img: 'assets/pokemon/poke_char.png', x: 2400 + 540, y: 682, minX: 2400 + 340, maxX: 2400 + 820,
      fact: 'Теплий вогник на його хвостику світиться ще яскравіше, коли він радіє друзям!',
      q: 'Вогняна Англійська Чар-Вогника: Як англійською «Вогонь»?',
      options: ['Water', 'Fire', 'Tree'], correct: 1
    },
    {
      id: 'squirtle', name: 'Сквірт-Хвилька', element: 'Вода', color: '#38bdf8',
      img: 'assets/pokemon/poke_squirtle.png', x: 5180, y: 1135, minX: 4960, maxX: 5440,
      fact: 'Обожнює плавати в кришталевих хвилях і пускати веселі мильні бульбашки!',
      q: 'Водна задача Сквірт-Хвильки: У ставку плавало 12 рибок, 5 сховалися. Скільки видно?',
      options: ['6 рибок', '7 рибок', '8 рибок'], correct: 1
    },
    {
      id: 'eevee', name: 'Іві-Пухнастик', element: 'Природа', color: '#f59e0b',
      img: 'assets/pokemon/poke_eevee.png', x: 6680, y: 1135, minX: 6420, maxX: 6960,
      fact: 'Неймовірно пухнастий друг, який може перетворюватися на різні стихії завдяки Кристалам!',
      q: 'Кристальна Англійська Іві: Як перекладається «Star»?',
      options: ['Зірка', 'Хмара', 'Книга'], correct: 0
    },
    {
      id: 'jiggly', name: 'Джіглі-Нотка', element: 'Музика', color: '#f472b6',
      img: 'assets/pokemon/poke_jiggly.png', x: 7460, y: 1135, minX: 7280, maxX: 7740,
      fact: 'Співає найніжніші колискові пісеньки та знає всі сім музичних нот!',
      q: 'Музична загадка Джіглі-Нотки: Скільки основних нот у музичній гамі (До..Сі)?',
      options: ['5 нот', '7 нот', '10 нот'], correct: 1
    }
  ];

  const ARENA_BOSS_QUESTIONS = [
    { q: 'Арена Чемпіонів №1: Скільки буде 8 + 7?', options: ['14', '15', '16'], correct: 1 },
    { q: 'Арена Чемпіонів №2: Як англійською «Блискавка / Грім»?', options: ['Thunder', 'Apple', 'Chair'], correct: 0 },
    { q: 'Арена Чемпіонів №3: Яка стихія сильніша проти Вогню?', options: ['Вода', 'Папір', 'Сухе листя'], correct: 0 },
    { q: 'Арена Чемпіонів №4: Скільки лапок у 4 покемонів, якщо в кожного по 4 лапки?', options: ['12', '16', '20'], correct: 1 },
    { q: 'Арена Чемпіонів №5: Як іспанською «Друг»?', options: ['Amigo', 'Casa', 'Gato'], correct: 0 },
    { q: 'Арена Чемпіонів №6: Скільки буде 18 − 9?', options: ['8', '9', '10'], correct: 1 }
  ];

  const POKE_ZONES = [
    'assets/pokemon/pokemon_z1_lab.jpg',
    'assets/pokemon/pokemon_z2_forest.jpg',
    'assets/pokemon/pokemon_z3_center.jpg',
    'assets/pokemon/pokemon_z4_arena.jpg'
  ];

  const POKE_BIOMES = [
    { x1: 0,    x2: 2400, name: '1/4 • Поке-Селище та Лабораторія Професора' },
    { x1: 2400, x2: 4800, name: '2/4 • Смарагдовий Ліс і Будиночок на Дереві' },
    { x1: 4800, x2: 7200, name: '3/4 • Поке-Центр та Печера Кристалів Еволюції' },
    { x1: 7200, x2: 9600, name: '4/4 • Сонячна Поке-Арена Чемпіонів' }
  ];

  const POKE_PLATFORMS = [
    // 2-й поверх будиночка на дереві у pokemon_z2_forest.jpg (точно по рівню балкона!)
    { x1: 2400 + 250, x2: 2400 + 1315, y: 682, invisible: true },
    // Батути-подушки
    { x1: 1420, x2: 1560, y: 1065, isTrampoline: true, style: 'cushion' },
    { x1: 4160, x2: 4300, y: 1065, isTrampoline: true, style: 'cushion' },
    { x1: 6020, x2: 6160, y: 1065, isTrampoline: true, style: 'cushion' }
  ];

  const POKE_STAIRS = [
    // Точні сходи з проміжною площадкою до будиночка на дереві у Зоні 2!
    {
      id: 'pk_st_tree',
      points: [
        { x: 2400 + 1955, y: 1135 },
        { x: 2400 + 1645, y: 920 },
        { x: 2400 + 1572, y: 920 },
        { x: 2400 + 1296, y: 682 }
      ]
    }
  ];

  const POKE_HAZARDS = [
    { id: 'pkhz_1', type: 'boxes', x: 1160, y: 1135, w: 96, cleanable: true, label: 'Прибрати порожні коробки Поке-пошти (+10 монет)' },
    { id: 'pkhz_2', type: 'trash', x: 3820, y: 1135, w: 94, cleanable: true, label: 'Прибрати лісові гілочки зі стежки (+10 монет)' },
    { id: 'pkhz_3', type: 'juice', x: 5840, y: 1135, w: 94, cleanable: true, label: 'Витерти пролитий ягідний сік (+10 монет)' }
  ];

  const POKE_PROPS = [
    { id: 'pkp_bell_1', type: 'bell',     x: 640,        y: 900,  label: 'Дзвіночок Поке-Лабораторії' },
    { id: 'pkp_bln_1',  type: 'balloons', x: 2120,       y: 910,  label: 'Святкові кульки Поке-Селища' },
    { id: 'pkp_gift_1', type: 'stargift', x: 2400 + 380, y: 682,  label: 'Лісовий сюрприз на дереві' },
    { id: 'pkp_fnt_1',  type: 'fountain', x: 5360,       y: 1135, label: 'Цілющий фонтан Поке-Центру' },
    { id: 'pkp_vend_1', type: 'vending',  x: 5680,       y: 1135, label: 'Автомат Поке-наліпок!' },
    { id: 'pkp_bln_2',  type: 'balloons', x: 7860,       y: 900,  label: 'Чемпіонські кульки Арени' }
  ];

  const POKE_NPCS = [
    {
      id: 'pk_npc_prof', name: 'Професор Оук', role: 'Дослідник Покемонів',
      sprite: 'assets/characters/char_school_mateo.png',
      x: 780, y: 1135, patrolMin: 560, patrolMax: 1020, speed: 54, facing: 1,
      questId: 'q_mpoke_1', needItem: 'thunder_stone', rewardItem: 'key_poke_arena',
      rewardCoins: 55, rewardXp: 65,
      dialogBefore: 'Вітаю у Світі Покемонів, Даніко! Натискай на диких покемонів по всій долині, щоб зловити всіх 6 у свій Покедекс! А ще — у Кришталевій Печері (Зона 3) сяє Громовий Камінь Еволюції. Принеси його мені за Золотий Значок Поке-Ліги!',
      dialogReady: 'Неймовірно! Громовий Камінь Еволюції вже у твоєму Рюкзачку! Тримай Золотий Значок Поке-Ліги — він відкриває Таємний Портал Чемпіонів на Арені!',
      dialogAfter: 'Ти справжня юна дослідниця! Злови всіх 6 покемонів і перемагай на Сонячній Арені!'
    },
    {
      id: 'pk_npc_misty', name: 'Тренерка Місті', role: 'Спостерігачка Лісу',
      sprite: 'assets/characters/char_park_sofia.png',
      x: 2400 + 960, y: 682, patrolMin: 2400 + 780, patrolMax: 2400 + 1210, speed: 58, facing: -1,
      questId: 'q_mpoke_2', isPuzzle: true, enSpeak: 'Catch them all',
      puzzle: { q: 'Англійська Тренера: Що означає веселий девіз «Catch them all»?', options: ['Злови їх усіх!', 'Час спати', 'Йдемо обідати'], correct: 0 },
      rewardCoins: 45, rewardXp: 55,
      dialogBefore: 'Круто, ти піднялася на будиночок на дереві! Поруч ховається Чар-Вогник — клікни по ньому! А ще розгадай девіз усіх тренерів!',
      dialogAfter: 'Браво! Далі праворуч — Поке-Центр і Печера Кристалів!'
    },
    {
      id: 'pk_npc_joy', name: 'Медсестра Джой', role: 'Поке-Центр і Покедекс',
      sprite: 'assets/characters/char_mall_chloe.png',
      x: 5520, y: 1135, patrolMin: 5380, patrolMax: 5720, speed: 50, facing: -1,
      openPokedex: true,
      questId: 'q_mpoke_joy',
      dialogBefore: 'Ласкаво прошу в Поке-Центр! Тут ти можеш відкрити свій Покедекс, подивитися всіх спійманих друзів і обрати Покемона-супутника, який буде стрибати поруч із тобою та Бруно!',
      dialogAfter: 'Твої покемони сповнені сил! Відкрий Покедекс у будь-який момент!'
    },
    {
      id: 'pk_npc_ash', name: 'Тренер Еш', role: 'Капітан Поке-Арени',
      sprite: 'assets/characters/char_beach_lucas.png',
      x: 7740, y: 1135, patrolMin: 7560, patrolMax: 7940, speed: 62, facing: 1,
      questId: 'q_mpoke_3', isPuzzle: true, enSpeak: 'Pokemon Champion',
      puzzle: { q: 'Загадка Арени: У тренера було 3 покебола, а Професор подарував ще 9. Скільки стало разом?', options: ['11', '12', '13'], correct: 1 },
      rewardCoins: 50, rewardXp: 60,
      dialogBefore: 'Привіт на Сонячній Поке-Арені! Попереду чекає наш доброзичливий Бос Арени — Мега-Вогнекрил! Спочатку розімнись на моїй загадці!',
      dialogAfter: 'Уперед на бій із Мега-Вогнекрилом праворуч! Лови Золоту Зірку, щоб перемогти!'
    }
  ];

  const POKE_STATIONS = [
    { id: 'pk_grand_chest', x: 9340, y: 1135, title: 'Золотий Кубок Поке-Ліги', prompt: 'Відкрити Скарб Поке-Арени (+130 монет)', chestId: 'ch_megapokemon', bonus: 130 }
  ];

  const POKE_SECRETS = [
    { id: 'pk_sec_stone', x: 6430, y: 1030, giveItem: 'thunder_stone', label: 'Громовий Камінь Еволюції (для Професора Оука!)', coins: 35, xp: 30 },
    { id: 'pk_sec_h1',    x: 680,  y: 820,  invisible: true, enWord: 'Pokeball', label: 'Схований Покебол (Pokeball)', coins: 25, xp: 20 }
  ];

  const POKE_DOORS = [
    { id: 'pk_d_left',   x: 150,  y: 1135, label: 'Повернутися до Мега-Школи',          targetRoom: 'mega_school', targetX: 460, targetY: 1135, needKey: null },
    { id: 'pk_d_secret', x: 9040, y: 1135, label: 'Таємний Портал Ліги (у Віллу)',      targetRoom: 'villa',       targetX: 900, targetY: 1135, needKey: 'key_poke_arena' }
  ];

  // ==========================================================================
  // РЕНДЕРЕР 4 ЗОН СВІТУ ПОКЕМОНІВ
  // ==========================================================================
  const zoneImgs = [];
  let zonesStarted = false;

  function renderPokemonWorld(ctx, camX, viewW, worldH, state, interactProps) {
    if (window.SPIRIT_WORLD_PROPS) window.SPIRIT_WORLD_PROPS.ensureSharedProps();
    if (!zonesStarted) {
      zonesStarted = true;
      POKE_ZONES.forEach((src, i) => {
        const im = new Image();
        im.src = src + '?v=' + VER;
        im.onload = () => { zoneImgs[i] = im; };
      });
    }

    for (let i = 0; i < POKE_ZONES.length; i++) {
      const zx = i * ZONE_W;
      if (zx + ZONE_W < camX - 160 || zx > camX + viewW + 160) continue;
      if (zoneImgs[i]) {
        ctx.drawImage(zoneImgs[i], zx, 0, ZONE_W, worldH);
      } else {
        ctx.fillStyle = '#0f2942'; ctx.fillRect(zx, 0, ZONE_W, worldH);
      }
    }

    if (window.SPIRIT_WORLD_PROPS) {
      const spMod = window.SPIRIT_WORLD_PROPS;
      spMod.drawContinuousWalkway(ctx, camX, viewW, worldH, 1135, 'outdoor');
      for (let i = 1; i < POKE_ZONES.length; i++) {
        const seamX = i * ZONE_W;
        if (seamX > camX - 240 && seamX < camX + viewW + 240) {
          spMod.drawSmoothZoneSeam(ctx, seamX, worldH, 'outdoor', 1135);
        }
      }
      POKE_PLATFORMS.forEach(p => {
        if (!p.isTrampoline) return;
        if (p.x2 < camX - 120 || p.x1 > camX + viewW + 120) return;
        spMod.drawWorldProp(ctx, spMod.propSprites.cushion, (p.x1 + p.x2) * 0.5, p.y + 72, 128, 102);
      });
      POKE_HAZARDS.forEach(hz => {
        if (hz.x + hz.w < camX - 150 || hz.x - hz.w > camX + viewW + 150) return;
        if (state.clearedHazards && state.clearedHazards[hz.id]) return;
        spMod.drawWorldProp(ctx, spMod.propSprites[hz.type] || spMod.propSprites.trash, hz.x, hz.y + 6, 118, 98);
      });
      POKE_STATIONS.forEach(st => {
        if (!st.chestId) return;
        if (st.x < camX - 150 || st.x > camX + viewW + 150) return;
        spMod.drawWorldProp(ctx, spMod.propSprites.pz_vault || spMod.propSprites.chest, st.x, st.y + 8, 152, 134);
      });
      spMod.renderInteractiveProps(ctx, interactProps, camX, viewW);
    }
  }

  window.MEGA_POKEMON_DATA = {
    WORLD_W: 9600, GROUND_Y: 1135, BIOMES: POKE_BIOMES, PLATFORMS: POKE_PLATFORMS,
    STAIR_PATHS: POKE_STAIRS, HAZARDS: POKE_HAZARDS, LEVERS: [], MOVING_NPCS: POKE_NPCS,
    SECRETS: POKE_SECRETS, STATIONS: POKE_STATIONS, DOORS: POKE_DOORS, INTERACT_PROPS: POKE_PROPS,
    getBiomeAt: (x) => POKE_BIOMES.find(b => x >= b.x1 && x < b.x2) || POKE_BIOMES[POKE_BIOMES.length - 1],
    renderWorld: renderPokemonWorld
  };

  // ==========================================================================
  // ІГРОВА ЛОГІКА ПОКЕМОНІВ: ЛОВЛЯ, ПОКЕДЕКС, ПАРТНЕР, ПАСТКИ, ЗМАГАННЯ ТА БОС!
  // ==========================================================================
  class SpiritPokemonController {
    constructor() {
      this.state = this.loadState();
      this.isModalOpen = false;
      this.sprites = {};
      this.loadSprites();

      this.wildList = [];
      this.partner = { x: 640, y: 1135, facing: 1, hopPhase: 0 };
      this.floatingPlats = [];
      this.arcCoins = [];
      this.energyBalls = [];
      this.boostPads = [];
      this.raceGate = { x: 2580, y: 1135, title: 'Поке-Забіг за Зірками (35с)' };
      this.activeRace = null;
      this.boostTimer = 0;

      // Бос Поке-Арени «Мега-Вогнекрил» (Зона 4, x: 8480)
      this.boss = null;
      this.bossFireballs = [];
      this.bossStar = null;
      this.bossBeamTimer = 0;
      this.bossQIdx = 0;

      this.ensureDOM();
    }

    loadState() {
      try {
        const raw = localStorage.getItem(POKE_SAVE_KEY);
        if (raw) return JSON.parse(raw);
      } catch (e) {}
      return { caught: [], activePartner: null, bossDefeated: false, allBonusClaimed: false };
    }

    saveState() {
      try { localStorage.setItem(POKE_SAVE_KEY, JSON.stringify(this.state)); } catch (e) {}
    }

    loadSprites() {
      const files = {
        pokeball:     'assets/pokemon/pokeball.png',
        thunderstone: 'assets/pokemon/thunder_stone.png',
        boss_battle:  'assets/pokemon/boss_dragon_battle.png',
        boss_happy:   'assets/pokemon/boss_dragon_happy.png'
      };
      POKE_SPECIES.forEach(s => { files['poke_' + s.id] = s.img; });
      Object.keys(files).forEach(k => {
        const im = new Image();
        im.onload = () => { this.sprites[k] = im; };
        im.src = files[k] + '?v=' + VER;
      });
    }

    drawFit(ctx, img, cx, cy, maxW, maxH, rot = 0, sx = 1, sy = 1, bottomAnchor = false) {
      if (!img || !img.width || !img.height) return false;
      const asp = img.width / img.height;
      let dw = maxW, dh = maxW / asp;
      if (dh > maxH) { dh = maxH; dw = dh * asp; }
      ctx.save();
      ctx.translate(cx, bottomAnchor ? cy - dh * 0.5 * Math.abs(sy) : cy);
      if (rot) ctx.rotate(rot);
      ctx.scale(sx, sy);
      ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
      ctx.restore();
      return true;
    }

    ensureDOM() {
      if (document.getElementById('sp-poke-overlay')) return;
      const div = document.createElement('div');
      div.id = 'sp-poke-overlay';
      div.innerHTML = `
        <style>
          #sp-poke-modal {
            position: fixed; inset: 0; z-index: 100055;
            background: rgba(7, 11, 22, 0.82); backdrop-filter: blur(10px);
            display: none; align-items: center; justify-content: center; padding: 14px;
            font-family: 'Nunito', -apple-system, sans-serif; color: #f8fafc;
          }
          .sp-pk-card {
            background: linear-gradient(165deg, rgba(24, 34, 58, 0.98), rgba(11, 18, 32, 0.98));
            border: 1.5px solid rgba(250, 204, 21, 0.55); border-radius: 22px;
            max-width: 600px; width: 100%; max-height: 90dvh; overflow-y: auto;
            padding: 18px 20px; box-shadow: 0 28px 75px rgba(0,0,0,0.8);
          }
          .sp-pk-btn {
            background: rgba(255,255,255,0.09); border: 1.5px solid rgba(255,255,255,0.22);
            color: #fff; border-radius: 12px; padding: 9px 14px; font-weight: 800; font-size: 0.88rem; cursor: pointer;
          }
          .sp-pk-btn:hover { background: rgba(56,189,248,0.24); border-color: #38bdf8; }
          .sp-pk-opt {
            display: block; width: 100%; padding: 11px 14px; margin: 7px 0;
            border-radius: 12px; border: 1.5px solid rgba(255,255,255,0.22);
            background: rgba(255,255,255,0.08); color: #fff; font-weight: 800; font-size: 0.94rem;
            cursor: pointer; text-align: left;
          }
          .sp-pk-opt:hover { background: rgba(250,204,21,0.22); border-color: #fde047; }
          .sp-pk-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; margin-top: 12px; }
          .sp-pk-tile {
            background: rgba(255,255,255,0.06); border: 1.5px solid rgba(255,255,255,0.16);
            border-radius: 16px; padding: 10px; text-align: center;
          }
          .sp-pk-tile.caught { border-color: rgba(74,222,128,0.55); background: rgba(16,185,129,0.14); }
          .sp-pk-tile.active { border-color: #fde047; box-shadow: 0 0 18px rgba(250,204,21,0.35); }
          @keyframes pkWiggle {
            0%, 100% { transform: rotate(0deg) scale(1); }
            25% { transform: rotate(-18deg) scale(1.06); }
            75% { transform: rotate(18deg) scale(1.06); }
          }
          .pk-ball-wiggle { animation: pkWiggle 0.45s ease-in-out 3; }
          #sp-poke-banner {
            position: fixed; top: calc(max(8px, env(safe-area-inset-top)) + 48px); left: 50%;
            transform: translateX(-50%); z-index: 100012;
            background: linear-gradient(135deg, rgba(15, 23, 42, 0.92), rgba(30, 41, 59, 0.9));
            border: 1.5px solid #fde047; border-radius: 16px;
            padding: 7px 16px; color: #fef9c3; font-family: 'Nunito', sans-serif;
            font-weight: 900; font-size: 0.84rem; display: none; align-items: center; gap: 12px;
            box-shadow: 0 10px 28px rgba(0,0,0,0.48);
          }
        </style>
        <div id="sp-poke-banner"><span id="sp-poke-banner-txt">Поке-Арена!</span></div>
        <div id="sp-poke-modal">
          <div class="sp-pk-card">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding-bottom:9px; border-bottom:1px solid rgba(255,255,255,0.12);">
              <div>
                <div id="sp-pk-title" style="font-weight:900; font-size:1.08rem; color:#fde047;">Світ Покемонів</div>
                <div id="sp-pk-sub" style="font-size:0.75rem; color:#cbd5e1;">Покедекс Даніки</div>
              </div>
              <button class="sp-pk-btn" style="padding:5px 11px;" onclick="window.SPIRIT_POKEMON.closeModal()">&times;</button>
            </div>
            <div id="sp-pk-body" style="margin-top:12px;"></div>
          </div>
        </div>
      `;
      document.body.appendChild(div);
    }

    closeModal() {
      this.isModalOpen = false;
      const m = document.getElementById('sp-poke-modal');
      if (m) m.style.display = 'none';
    }

    initForRoom(roomId) {
      this.activeRace = null;
      this.boostTimer = 0;
      this.bossFireballs = [];
      this.bossStar = null;
      this.bossBeamTimer = 0;
      this.updateBanner();

      if (window.roblox3D) {
        this.partner.x = Math.max(120, window.roblox3D.player.x - 210);
        this.partner.y = window.roblox3D.player.y;
      }

      if (roomId !== 'mega_pokemon') {
        this.wildList = [];
        this.floatingPlats = [];
        this.arcCoins = [];
        this.energyBalls = [];
        this.boostPads = [];
        this.boss = null;
        return;
      }

      this.wildList = POKE_SPECIES.map((s, idx) => Object.assign({
        vx: (idx % 2 === 0 ? 75 : -75),
        hopPhase: idx * 1.1,
        baseY: s.y,
        facing: idx % 2 === 0 ? 1 : -1
      }, s));

      this.floatingPlats = [
        { id: 'pkfp_1', baseX: 3980, baseY: 870, x: 3980, y: 870, w: 235, ampX: 130, ampY: 16, spd: 1.5, phase: 0, dipY: 0, dipV: 0, hadPlayer: false },
        { id: 'pkfp_2', baseX: 6280, baseY: 855, x: 6280, y: 855, w: 235, ampX: 145, ampY: 18, spd: 1.65, phase: 1.4, dipY: 0, dipV: 0, hadPlayer: false }
      ];
      this.arcCoins = [];
      this.floatingPlats.forEach(fp => {
        for (let k = -2; k <= 2; k++) {
          this.arcCoins.push({ x: fp.baseX + k * 56, y: fp.baseY - 76 - (2 - Math.abs(k)) * 20, collected: false });
        }
      });

      this.energyBalls = [
        { id: 'pkeb_1', minX: 3100, maxX: 4380, x: 3650, y: 1102, vx: 225, vy: 0, r: 29, rot: 0, sx: 1, sy: 1, hitCd: 0, jumpRewardCd: 0 },
        { id: 'pkeb_2', minX: 5720, maxX: 6900, x: 6300, y: 1102, vx: -235, vy: 0, r: 29, rot: 0, sx: 1, sy: 1, hitCd: 0, jumpRewardCd: 0 }
      ];

      this.boostPads = [
        { x: 1260, y: 1135, cd: 0, pulse: 0 },
        { x: 5020, y: 1135, cd: 0, pulse: 0 }
      ];

      this.boss = {
        x: 8540, y: 865, baseY: 860, minX: 8140, maxX: 8920,
        vx: -170, hp: 3, maxHp: 3,
        state: this.state.bossDefeated ? 'friendly' : 'idle',
        hurtTimer: 0, orbCd: 2.0, starCd: 2.6,
        speech: this.state.bossDefeated ? 'Привіт, Чемпіонко Поке-Арени!' : 'Р-р-р! Я Мега-Вогнекрил! Перевір свою сміливість на Арені!',
        speechTimer: 4.5
      };

      if (window.roblox3D) {
        this.partner.x = Math.max(120, window.roblox3D.player.x - 210);
        this.partner.y = window.roblox3D.player.y;
      }
    }

    getDynamicPlatforms() {
      return this.floatingPlats.map(fp => ({
        x1: fp.x - fp.w * 0.5, x2: fp.x + fp.w * 0.5, y: fp.y + (fp.dipY || 0), isFloating: true
      }));
    }

    updateBanner() {
      const b = document.getElementById('sp-poke-banner');
      const t = document.getElementById('sp-poke-banner-txt');
      if (!b || !t) return;
      if (this.activeRace) {
        b.style.display = 'flex';
        t.textContent = `Поке-Забіг • ${Math.max(0, Math.ceil(this.activeRace.timeLeft))} сек • Зірки: ${this.activeRace.score}/${this.activeRace.goal}`;
      } else if (this.boss && this.boss.state === 'active') {
        b.style.display = 'flex';
        t.textContent = `БОС АРЕНИ: МЕГА-ВОГНЕКРИЛ • Сердець: ${this.boss.hp}/${this.boss.maxHp}`;
      } else {
        b.style.display = 'none';
      }
    }

    openCatchModal(species) {
      if (!species) return;
      const alreadyCaught = this.state.caught.includes(species.id);
      if (alreadyCaught) {
        this.openPokedex();
        return;
      }
      this.isModalOpen = true;
      document.getElementById('sp-pk-title').textContent = `Дикий покемон: ${species.name}!`;
      document.getElementById('sp-pk-sub').textContent = `Стихія: ${species.element} • Відповідай правильно, щоб кинути Покебол!`;
      const body = document.getElementById('sp-pk-body');
      const lockKey = 'poke_catch_' + species.id;

      if (window.SPIRIT_GUARD && window.SPIRIT_GUARD.isLocked(lockKey)) {
        body.innerHTML = window.SPIRIT_GUARD.renderLockedHTML(lockKey);
        document.getElementById('sp-poke-modal').style.display = 'flex';
        return;
      }

      body.innerHTML = `
        <div style="display:flex; align-items:center; gap:14px; background:rgba(255,255,255,0.06); border-radius:16px; padding:12px; margin-bottom:12px;">
          <img src="${species.img}?v=${VER}" alt="${species.name}" style="width:104px; height:104px; object-fit:contain; flex-shrink:0;">
          <div>
            <div style="display:inline-block; padding:2px 9px; border-radius:8px; background:${species.color}; color:#0b1220; font-size:0.72rem; font-weight:900;">${species.element}</div>
            <div style="font-size:0.88rem; color:#e2e8f0; margin-top:6px; line-height:1.4;">${species.fact}</div>
          </div>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px; flex-wrap:wrap;">
          <div style="font-weight:900; font-size:0.96rem; color:#fef08a;">${species.q}</div>
          <button class="sp-pk-btn" id="pk-voice-btn" style="padding:5px 10px; font-size:0.75rem; border-color:#facc15; color:#fef08a;">Озвучити (−20)</button>
        </div>
        <div id="pk-opts">
          ${species.options.map((opt, idx) => `<button class="sp-pk-opt" data-idx="${idx}">${opt}</button>`).join('')}
        </div>
        <div id="pk-fb" style="min-height:24px; text-align:center; font-weight:800; margin-top:8px;"></div>
      `;

      body.querySelector('#pk-voice-btn').onclick = () => {
        const optsTxt = species.options.map((o, i) => `Варіант ${i + 1}: ${o}`).join('. ');
        if (window.roblox3D && window.roblox3D.speakTaskPaid) {
          window.roblox3D.speakTaskPaid(`${species.name}. ${species.q}. ${optsTxt}`, 'uk-UA', 20);
        }
      };

      body.querySelectorAll('.sp-pk-opt').forEach(btn => {
        btn.onclick = () => {
          const pick = Number(btn.dataset.idx);
          const fb = document.getElementById('pk-fb');
          if (pick === species.correct) {
            // Анімація ловлі Покеболом!
            body.innerHTML = `
              <div style="text-align:center; padding:18px 10px;">
                <img src="assets/pokemon/pokeball.png?v=${VER}" class="pk-ball-wiggle" style="width:96px; height:96px; object-fit:contain;">
                <div style="font-size:1.15rem; font-weight:900; color:#fde047; margin-top:10px;">Кидаємо Покебол...</div>
              </div>
            `;
            if (window.soundFX && window.soundFX.playWhoosh) window.soundFX.playWhoosh();
            setTimeout(() => {
              if (!this.state.caught.includes(species.id)) this.state.caught.push(species.id);
              if (!this.state.activePartner) this.state.activePartner = species.id;
              this.saveState();
              if (window.roblox3D) {
                window.roblox3D.awardCoins(35);
                window.roblox3D.awardXP(35);
                window.roblox3D.spawnSparkleBurst(species.x, species.y - 60, species.color, 30);
              }
              if (window.SPIRIT_REWARDS) {
                window.SPIRIT_REWARDS.recordLearning('Світ Покемонів', `Зловила покемона: ${species.name}!`);
              }
              let bonusMsg = '';
              if (this.state.caught.length >= POKE_SPECIES.length && !this.state.allBonusClaimed) {
                this.state.allBonusClaimed = true;
                this.saveState();
                if (window.roblox3D) window.roblox3D.awardCoins(100);
                bonusMsg = ' УСІ 6 ПОКЕМОНІВ ЗІБРАНО! СУПЕР-БОНУС +100 МОНЕТ!';
              }
              if (window.confetti) window.confetti({ particleCount: 85, spread: 80 });
              if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
              body.innerHTML = `
                <div style="text-align:center; padding:12px;">
                  <img src="${species.img}?v=${VER}" style="width:128px; height:128px; object-fit:contain;">
                  <div style="font-size:1.25rem; font-weight:900; color:#4ade80; margin-top:6px;">УРА! ${species.name} у твоєму Покедексі!</div>
                  <div style="font-size:0.88rem; color:#fef9c3; margin:8px 0 14px; font-weight:700;">
                    +35 монет і +1 Зірка Знань! Зібрано: ${this.state.caught.length}/${POKE_SPECIES.length}.${bonusMsg}
                  </div>
                  <div style="display:flex; justify-content:center; gap:9px; flex-wrap:wrap;">
                    <button class="sp-pk-btn" style="border-color:#fde047; color:#fef08a;" onclick="window.SPIRIT_POKEMON.setPartner('${species.id}'); window.SPIRIT_POKEMON.closeModal();">Взяти гуляти поруч!</button>
                    <button class="sp-pk-btn" onclick="window.SPIRIT_POKEMON.openPokedex()">Відкрити Покедекс</button>
                  </div>
                </div>
              `;
            }, 1300);
          } else {
            if (window.SPIRIT_GUARD) {
              window.SPIRIT_GUARD.applyWrongAnswerLock(lockKey, body, fb, '.sp-pk-opt');
              setTimeout(() => { body.innerHTML = window.SPIRIT_GUARD.renderLockedHTML(lockKey); }, 900);
            }
          }
        };
      });

      document.getElementById('sp-poke-modal').style.display = 'flex';
    }

    setPartner(id) {
      if (!this.state.caught.includes(id)) return;
      this.state.activePartner = id;
      this.saveState();
      const sp = POKE_SPECIES.find(s => s.id === id);
      if (window.roblox3D && sp) window.roblox3D.showToast(`${sp.name} тепер гуляє поруч із тобою та Бруно!`);
    }

    openPokedex() {
      this.isModalOpen = true;
      document.getElementById('sp-pk-title').textContent = `Покедекс Даніки (${this.state.caught.length} / ${POKE_SPECIES.length})`;
      document.getElementById('sp-pk-sub').textContent = 'Натисни на спійманого покемона, щоб взяти його з собою на прогулянку!';
      const body = document.getElementById('sp-pk-body');
      body.innerHTML = `
        <div class="sp-pk-grid">
          ${POKE_SPECIES.map(s => {
            const got = this.state.caught.includes(s.id);
            const active = this.state.activePartner === s.id;
            return `
              <div class="sp-pk-tile ${got ? 'caught' : ''} ${active ? 'active' : ''}" ${got ? `style="cursor:pointer;" onclick="window.SPIRIT_POKEMON.setPartner('${s.id}'); window.SPIRIT_POKEMON.openPokedex();"` : ''}>
                <img src="${s.img}?v=${VER}" style="width:76px; height:76px; object-fit:contain; ${got ? '' : 'filter:brightness(0.15) opacity(0.55);'}">
                <div style="font-weight:900; font-size:0.86rem; margin-top:4px; color:${got ? '#fef9c3' : '#94a3b8'};">${got ? s.name : '???'}</div>
                <div style="font-size:0.72rem; color:${got ? s.color : '#64748b'}; font-weight:800;">${s.element}</div>
                <div style="font-size:0.7rem; color:${active ? '#fde047' : (got ? '#4ade80' : '#64748b')}; margin-top:4px; font-weight:800;">
                  ${active ? 'Гуляє поруч!' : (got ? 'Обрати другом' : 'Шукай у долині')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
      document.getElementById('sp-poke-modal').style.display = 'flex';
    }

    startRace() {
      const rings = [];
      for (let i = 0; i < 10; i++) {
        rings.push({ x: 2820 + i * 440, y: (i % 3 === 1) ? 890 : ((i % 3 === 2) ? 985 : 1045), got: false });
      }
      this.activeRace = { timeLeft: 35, score: 0, goal: 10, rings };
      this.boostTimer = 2.0;
      this.updateBanner();
      if (window.roblox3D) window.roblox3D.showToast('ПОКЕ-ЗАБІГ! Збери 10 золотих зірок за 35 секунд!');
      if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
    }

    startBossBattle() {
      if (!this.boss) return;
      this.boss.hp = this.boss.maxHp;
      this.boss.state = 'active';
      this.boss.orbCd = 1.8;
      this.boss.starCd = 2.4;
      this.boss.speech = 'Лови Золоту Зірку й відповідай на питання Тренера!';
      this.boss.speechTimer = 4.2;
      this.bossFireballs = [];
      this.bossStar = null;
      this.updateBanner();
      if (window.roblox3D) {
        window.roblox3D.triggerShake(9, 0.28);
        window.roblox3D.showToast('БІЙ НА ПОКЕ-АРЕНІ! Перестрибуй вогняні кульки та лови Золоту Зірку!');
      }
      if (window.soundFX && window.soundFX.playWhoosh) window.soundFX.playWhoosh();
    }

    openBossQuestion() {
      if (!this.boss || this.boss.state !== 'active') return;
      this.isModalOpen = true;
      const q = ARENA_BOSS_QUESTIONS[this.bossQIdx % ARENA_BOSS_QUESTIONS.length];
      this.bossQIdx++;
      document.getElementById('sp-pk-title').textContent = 'Атака Чемпіона Поке-Арени!';
      document.getElementById('sp-pk-sub').textContent = `Пробий вогняний щит Мега-Вогнекрила (залишилось сердець: ${this.boss.hp})`;
      const body = document.getElementById('sp-pk-body');
      body.innerHTML = `
        <div style="font-weight:900; font-size:1.05rem; color:#fef08a; margin-bottom:12px;">${q.q}</div>
        ${q.options.map((o, i) => `<button class="sp-pk-opt" data-i="${i}">${o}</button>`).join('')}
      `;
      body.querySelectorAll('.sp-pk-opt').forEach(btn => {
        btn.onclick = () => {
          const pick = Number(btn.dataset.i);
          this.closeModal();
          if (pick === q.correct) {
            this.damageBoss();
          } else {
            this.boss.speech = 'Вогняний щит витримав! Лови наступну Зірку!';
            this.boss.speechTimer = 3.2;
            this.boss.starCd = 3.8;
            if (window.roblox3D) window.roblox3D.showToast('Не влучила — ухиляйся і лови наступну Зірку!');
            if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
          }
        };
      });
      document.getElementById('sp-poke-modal').style.display = 'flex';
    }

    damageBoss() {
      const game = window.roblox3D;
      if (!this.boss || !game) return;
      this.boss.hp = Math.max(0, this.boss.hp - 1);
      this.boss.hurtTimer = 0.95;
      this.bossBeamTimer = 0.65;
      this.bossFireballs = [];
      game.triggerShake(12, 0.3);
      game.spawnSparkleBurst(this.boss.x, this.boss.y, '#fde047', 36);
      game.spawnCoinFountain(this.boss.x, this.boss.y, 7);
      if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
      this.updateBanner();

      if (this.boss.hp <= 0) {
        this.boss.state = 'friendly';
        const first = !this.state.bossDefeated;
        this.state.bossDefeated = true;
        this.saveState();
        this.boss.speech = 'БРАВО! Ти нова Чемпіонка Поке-Арени!';
        this.boss.speechTimer = 6.0;
        this.updateBanner();
        game.awardCoins(first ? 100 : 40);
        game.awardXP(first ? 100 : 40);
        game.spawnCoinFountain(this.boss.x, this.boss.y, 16);
        game.addFloatingText(this.boss.x, this.boss.y - 120, first ? 'ЧЕМПІОНКА ПОКЕ-АРЕНИ! +100 монет!' : 'Перемога в реванші! +40 монет!', '#4ade80');
        game.showToast(first ? 'ПЕРЕМОГА НА ПОКЕ-АРЕНІ! +100 монет і +1 Зірка Знань!' : 'Чудовий реванш на Арені! +40 монет!');
        if (first && window.SPIRIT_REWARDS) window.SPIRIT_REWARDS.recordLearning('Поке-Арена', 'Перемогла Боса Мега-Вогнекрила!');
        if (window.confetti) window.confetti({ particleCount: 150, spread: 100 });
      } else {
        this.boss.speech = this.boss.hp === 2 ? 'Ого, сильна атака! Тримайся!' : 'Останнє серце — покажи свою силу!';
        this.boss.speechTimer = 3.2;
        this.boss.starCd = 3.4;
      }
    }

    handlePointerClick(wx, wy) {
      if (!window.roblox3D) return false;
      // Клік по своєму Покемону-супутнику у будь-якій кімнаті відкриває Покедекс!
      if (this.state.activePartner && Math.hypot(wx - this.partner.x, wy - (this.partner.y - 52)) < 68) {
        this.openPokedex();
        return true;
      }
      if (window.roblox3D.currentRoom !== 'mega_pokemon') return false;
      // 1. Клік по дикому покемону -> Ловля!
      for (const w of this.wildList) {
        if (this.state.caught.includes(w.id)) continue;
        if (Math.hypot(wx - w.x, wy - (w.y - 52)) < 85) {
          this.openCatchModal(w);
          return true;
        }
      }
      // 2. Клік по прапорцю Поке-Забігу
      if (Math.hypot(wx - this.raceGate.x, wy - (this.raceGate.y - 80)) < 90) {
        this.startRace();
        return true;
      }
      // 3. Клік по Босу Поке-Арени
      if (this.boss && (this.boss.state === 'idle' || this.boss.state === 'friendly')) {
        if (Math.hypot(wx - this.boss.x, wy - this.boss.y) < 140) {
          this.startBossBattle();
          return true;
        }
      }
      return false;
    }

    update(dt, game) {
      if (!game) return;
      const p = game.player;

      // Обраний Покемон-супутник радісно стрибає слідом за Бруно у БУДЬ-ЯКІЙ локації!
      if (this.state.activePartner) {
        const tx = game.bruno.x - p.facing * 95;
        const ty = game.bruno.y;
        const dx = tx - this.partner.x;
        if (Math.abs(dx) > 18) {
          this.partner.x += Math.sign(dx) * Math.min(Math.abs(dx), 390 * dt);
          this.partner.facing = dx > 0 ? 1 : -1;
          this.partner.hopPhase += dt * 10;
        } else {
          this.partner.hopPhase = 0;
        }
        this.partner.y += (ty - this.partner.y) * Math.min(1, 9 * dt);
      }

      if (game.currentRoom !== 'mega_pokemon') return;
      const t = performance.now() * 0.001;

      if (this.boostTimer > 0) this.boostTimer = Math.max(0, this.boostTimer - dt);
      if (this.bossBeamTimer > 0) this.bossBeamTimer = Math.max(0, this.bossBeamTimer - dt);

      // 1. Дикі покемони стрибають по локації!
      this.wildList.forEach(w => {
        if (this.state.caught.includes(w.id)) return;
        w.x += w.vx * dt;
        w.hopPhase += dt * 7.5;
        if (w.x < w.minX) { w.x = w.minX; w.vx = Math.abs(w.vx); w.facing = 1; }
        if (w.x > w.maxX) { w.x = w.maxX; w.vx = -Math.abs(w.vx); w.facing = -1; }
      });

      // 3. Летючі хмарні платформи + пружинне прогинання
      this.floatingPlats.forEach(fp => {
        const oldX = fp.x;
        fp.x = fp.baseX + Math.sin(t * fp.spd + fp.phase) * fp.ampX;
        fp.y = fp.baseY + Math.cos(t * fp.spd * 1.2 + fp.phase) * fp.ampY;
        fp.dipV += (-140 * fp.dipY - 14 * fp.dipV) * dt;
        fp.dipY += fp.dipV * dt;
        const onThis = p.onGround && Math.abs(p.y - (fp.y + fp.dipY)) < 24 && p.x >= fp.x - fp.w * 0.52 && p.x <= fp.x + fp.w * 0.52;
        if (onThis) {
          if (!fp.hadPlayer) { fp.dipV = 160; game.spawnSparkleBurst(p.x, fp.y + 12, '#fef9c3', 8); }
          p.x += (fp.x - oldX); p.y = fp.y + fp.dipY;
        }
        fp.hadPlayer = onThis;
      });
      this.arcCoins.forEach(c => {
        if (!c.collected && Math.hypot(c.x - p.x, c.y - (p.y - 95)) < 85) {
          c.collected = true; game.collectCoinWithCombo(c.x, c.y, 5);
        }
      });

      // 4. Турбо-килимки
      this.boostPads.forEach(bp => {
        if (bp.cd > 0) bp.cd = Math.max(0, bp.cd - dt);
        if (bp.pulse > 0) bp.pulse = Math.max(0, bp.pulse - dt * 2.5);
        if (bp.cd <= 0 && Math.abs(p.x - bp.x) < 62 && Math.abs(p.y - bp.y) < 32) {
          bp.cd = 3.0; bp.pulse = 1; this.boostTimer = 2.6;
          if (window.SPIRIT_ARCADE) window.SPIRIT_ARCADE.boostTimer = 2.6;
          game.spawnSparkleBurst(p.x, p.y - 36, '#38bdf8', 20);
          game.addFloatingText(p.x, p.y - 160, 'ПОКЕ-ТУРБО!', '#7dd3fc');
          if (window.soundFX && window.soundFX.playWhoosh) window.soundFX.playWhoosh();
        }
      });

      // 5. Стрибучі енерго-м'ячі
      this.energyBalls.forEach(db => {
        if (db.hitCd > 0) db.hitCd = Math.max(0, db.hitCd - dt);
        if (db.jumpRewardCd > 0) db.jumpRewardCd = Math.max(0, db.jumpRewardCd - dt);
        db.x += db.vx * dt; db.vy += 1220 * dt; db.y += db.vy * dt;
        db.rot += (db.vx * dt) / db.r;
        db.sx += (1 - db.sx) * Math.min(1, dt * 11);
        db.sy += (1 - db.sy) * Math.min(1, dt * 11);
        if (db.y >= 1102) { db.y = 1102; db.vy = -445; db.sx = 1.24; db.sy = 0.78; }
        if (db.x < db.minX) { db.x = db.minX; db.vx = Math.abs(db.vx); }
        if (db.x > db.maxX) { db.x = db.maxX; db.vx = -Math.abs(db.vx); }
        if (Math.abs(p.x - db.x) < 52 && !p.onGround && p.y < db.y - 34 && db.jumpRewardCd <= 0) {
          db.jumpRewardCd = 2.8; game.collectCoinWithCombo(p.x, p.y - 30, 5, 'Класний стрибок! +5');
        } else if (Math.hypot(p.x - db.x, (p.y - 55) - db.y) < 52 && db.hitCd <= 0 && game.hurtCooldown <= 0) {
          db.hitCd = 1.6; game.hurtCooldown = 1.1; p.vy = -520; p.onGround = false;
          game.triggerShake(6, 0.16);
          game.addFloatingText(p.x, p.y - 150, 'Перестрибуй Поке-кулю!', '#fdba74');
          if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
        }
      });

      // 6. Поке-Забіг за Зірками
      if (this.activeRace) {
        this.activeRace.timeLeft -= dt;
        this.activeRace.rings.forEach(rg => {
          if (!rg.got && Math.hypot(rg.x - p.x, rg.y - (p.y - 95)) < 88) {
            rg.got = true; this.activeRace.score++;
            game.collectCoinWithCombo(rg.x, rg.y, 5, `Зірка ${this.activeRace.score}/10!`);
            if (this.activeRace.score >= this.activeRace.goal) {
              this.activeRace = null; this.updateBanner();
              game.awardCoins(70); game.awardXP(65);
              game.spawnCoinFountain(p.x, p.y - 130, 10);
              game.showToast('ЧЕМПІОНКА ПОКЕ-ЗАБІГУ! +70 монет і +1 Зірка Знань!');
              if (window.SPIRIT_REWARDS) window.SPIRIT_REWARDS.recordLearning('Поке-Забіг', 'Зібрала всі 10 зірок у Поке-Долині!');
              if (window.confetti) window.confetti({ particleCount: 120, spread: 85 });
            }
          }
        });
        if (this.activeRace && this.activeRace.timeLeft <= 0) {
          this.activeRace = null; this.updateBanner();
          game.showToast('Час Поке-Забігу вийшов — спробуй ще раз!');
        } else if (this.activeRace) {
          this.updateBanner();
        }
      }

      // 7. Бос Поке-Арени «Мега-Вогнекрил»
      if (this.boss) {
        const b = this.boss;
        if (b.speechTimer > 0) b.speechTimer = Math.max(0, b.speechTimer - dt);
        if (b.hurtTimer > 0) b.hurtTimer = Math.max(0, b.hurtTimer - dt);
        b.y = b.baseY + Math.sin(t * 2.6) * 24;
        if (b.state === 'idle' && Math.abs(p.x - b.x) < 420) this.startBossBattle();

        if (b.state === 'active') {
          const spd = b.hp === 1 ? 240 : (b.hp === 2 ? 200 : 165);
          b.x += Math.sign(b.vx) * spd * dt;
          if (b.x < b.minX) { b.x = b.minX; b.vx = 1; }
          if (b.x > b.maxX) { b.x = b.maxX; b.vx = -1; }
          b.orbCd -= dt;
          if (b.orbCd <= 0 && b.hurtTimer <= 0) {
            b.orbCd = b.hp === 1 ? 1.9 : 2.4;
            const dir = p.x < b.x ? -1 : 1;
            this.bossFireballs.push({ x: b.x + dir * 50, y: b.y + 20, vx: dir * 280, vy: -240, sx: 1, sy: 1, life: 4.5 });
            if (window.soundFX && window.soundFX.playWhoosh) window.soundFX.playWhoosh();
          }
          if (!this.bossStar) {
            b.starCd -= dt;
            if (b.starCd <= 0) {
              const sx = Math.max(8020, Math.min(8960, b.x + (p.x < b.x ? -230 : 230)));
              this.bossStar = { x: sx, y: 1035, life: 9.0 };
              game.spawnSparkleBurst(sx, 1035, '#fde047', 16);
            }
          } else {
            this.bossStar.life -= dt;
            if (Math.hypot(this.bossStar.x - p.x, this.bossStar.y - (p.y - 80)) < 85) {
              this.bossStar = null; this.openBossQuestion();
            } else if (this.bossStar.life <= 0) {
              this.bossStar = null; b.starCd = 2.0;
            }
          }
          if (p.x < 7350) { b.state = 'idle'; this.bossFireballs = []; this.bossStar = null; this.updateBanner(); }
        }

        for (let i = this.bossFireballs.length - 1; i >= 0; i--) {
          const o = this.bossFireballs[i];
          o.life -= dt; o.vy += 1080 * dt; o.x += o.vx * dt; o.y += o.vy * dt;
          o.sx += (1 - o.sx) * Math.min(1, dt * 10); o.sy += (1 - o.sy) * Math.min(1, dt * 10);
          if (o.y >= 1110) { o.y = 1110; o.vy = -385; o.sx = 1.24; o.sy = 0.76; }
          if (Math.hypot(o.x - p.x, o.y - (p.y - 65)) < 50 && game.hurtCooldown <= 0) {
            this.bossFireballs.splice(i, 1); game.hurtCooldown = 1.0; p.vy = -480; p.onGround = false;
            game.triggerShake(7, 0.18); game.addFloatingText(p.x, p.y - 150, 'Перестрибуй вогняну кульку!', '#fb923c');
            if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
            continue;
          }
          if (o.life <= 0) this.bossFireballs.splice(i, 1);
        }
      }
    }

    renderOverlay(ctx, game, camX, viewW) {
      if (!game) return;
      const t = performance.now() * 0.004;

      // Обраний Покемон-супутник видимий поруч із Данікою та Бруно у БУДЬ-ЯКІЙ локації!
      if (this.state.activePartner) {
        const sp = POKE_SPECIES.find(s => s.id === this.state.activePartner);
        if (sp && this.partner.x > camX - 150 && this.partner.x < camX + viewW + 150) {
          const hop = Math.abs(Math.sin(this.partner.hopPhase)) * 16;
          ctx.save();
          ctx.beginPath(); ctx.ellipse(this.partner.x, this.partner.y - 2, 30, 8, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(15,23,42,0.26)'; ctx.fill();
          ctx.restore();
          this.drawFit(ctx, this.sprites['poke_' + sp.id], this.partner.x, this.partner.y - hop, 108, 108, 0, this.partner.facing, 1, true);
        }
      }

      if (game.currentRoom !== 'mega_pokemon') return;
      const arcSp = (window.SPIRIT_ARCADE && window.SPIRIT_ARCADE.sprites) || {};

      // 1. Турбо-килимки
      this.boostPads.forEach(bp => {
        if (bp.x < camX - 160 || bp.x > camX + viewW + 160) return;
        const sc = 1 + bp.pulse * 0.12;
        this.drawFit(ctx, arcSp.boostpad, bp.x, bp.y - 8, 134, 62, 0, sc, sc, false);
      });

      // 2. Хмарні платформи + золоті монети
      this.floatingPlats.forEach(fp => {
        if (fp.x < camX - 260 || fp.x > camX + viewW + 260) return;
        this.drawFit(ctx, arcSp.platform, fp.x, fp.y + (fp.dipY || 0) + 24, fp.w + 26, 118, 0, 1, 1, false);
      });
      this.arcCoins.forEach((c, idx) => {
        if (c.collected || c.x < camX - 100 || c.x > camX + viewW + 100) return;
        ctx.save();
        ctx.translate(c.x, c.y + Math.sin(t * 2 + idx) * 5);
        ctx.scale(0.74 + 0.26 * Math.abs(Math.cos(t * 1.5 + idx)), 1);
        ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fillStyle = '#fde047'; ctx.fill();
        ctx.lineWidth = 2.2; ctx.strokeStyle = '#b45309'; ctx.stroke();
        ctx.restore();
      });

      // 3. Прапорець Поке-Забігу + Зірки забігу
      if (this.raceGate.x > camX - 180 && this.raceGate.x < camX + viewW + 180) {
        const sway = Math.sin(t * 1.6) * 0.045;
        this.drawFit(ctx, arcSp.flag, this.raceGate.x + 12, this.raceGate.y + 4, 138, 178, sway, 1, 1, true);
        if (Math.hypot(game.player.x - this.raceGate.x, game.player.y - this.raceGate.y) < 380) {
          ctx.save(); ctx.font = '800 15px "Nunito", sans-serif';
          const tw = ctx.measureText(this.raceGate.title).width + 24;
          ctx.fillStyle = 'rgba(15,23,42,0.85)';
          ctx.beginPath(); ctx.roundRect(this.raceGate.x - tw / 2, this.raceGate.y - 208, tw, 28, 10); ctx.fill();
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.6; ctx.stroke();
          ctx.fillStyle = '#fef9c3'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(this.raceGate.title, this.raceGate.x, this.raceGate.y - 194);
          ctx.restore();
        }
      }
      if (this.activeRace) {
        this.activeRace.rings.forEach((rg, i) => {
          if (rg.got || rg.x < camX - 120 || rg.x > camX + viewW + 120) return;
          const ry = rg.y + Math.sin(t * 2.4 + i) * 8;
          this.drawFit(ctx, arcSp.star, rg.x, ry, 72, 72, Math.sin(t + i) * 0.2, 1, 1, false);
        });
      }

      // 4. Громовий Камінь Еволюції у Кришталевій Печері (якщо ще не підібраний!)
      if (!game.progress.foundSecrets['pk_sec_stone'] && 6430 > camX - 140 && 6430 < camX + viewW + 140) {
        const sy = 1030 + Math.sin(t * 2.5) * 9;
        this.drawFit(ctx, this.sprites.thunderstone, 6430, sy, 86, 86, 0, 1, 1, false);
      }

      // 5. Стрибучі енерго-м'ячі (Поке-кулі!)
      this.energyBalls.forEach(db => {
        if (db.x < camX - 120 || db.x > camX + viewW + 120) return;
        const shSc = Math.max(0.42, 1 - Math.max(0, 1102 - db.y) / 260);
        ctx.save();
        ctx.beginPath(); ctx.ellipse(db.x, 1134, db.r * 0.95 * shSc, 8 * shSc, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(15,23,42,${(0.28 * shSc).toFixed(2)})`; ctx.fill();
        ctx.restore();
        this.drawFit(ctx, this.sprites.pokeball || arcSp.dodgeball, db.x, db.y, db.r * 2.15, db.r * 2.15, db.rot, db.sx, db.sy, false);
      });

      // 6. ДИКІ ПОКЕМОНИ ДЛЯ ЛОВЛІ (живі підстрибування + табличка «Зловити!»)
      this.wildList.forEach(w => {
        if (this.state.caught.includes(w.id)) return;
        if (w.x < camX - 160 || w.x > camX + viewW + 160) return;
        const hop = Math.abs(Math.sin(w.hopPhase)) * 22;
        const sqX = hop < 4 ? 1.1 : 0.96;
        const sqY = hop < 4 ? 0.9 : 1.04;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(w.x, w.baseY - 2, 36 * (1 - hop / 120), 9, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(15,23,42,0.28)'; ctx.fill();
        ctx.restore();
        this.drawFit(ctx, this.sprites['poke_' + w.id], w.x, w.baseY - hop, 126, 126, 0, w.facing * sqX, sqY, true);

        if (Math.hypot(game.player.x - w.x, game.player.y - w.baseY) < 380) {
          const lbl = `${w.name} • Клікни, щоб зловити!`;
          ctx.save(); ctx.font = '800 15px "Nunito", sans-serif';
          const tw = ctx.measureText(lbl).width + 22;
          ctx.fillStyle = 'rgba(15,23,42,0.85)';
          ctx.beginPath(); ctx.roundRect(w.x - tw / 2, w.baseY - 162, tw, 27, 9); ctx.fill();
          ctx.strokeStyle = w.color; ctx.lineWidth = 1.6; ctx.stroke();
          ctx.fillStyle = '#fef9c3'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(lbl, w.x, w.baseY - 148);
          ctx.restore();
        }
      });

      // 8. БОС ПОКЕ-АРЕНИ: МЕГА-ВОГНЕКРИЛ!
      if (this.boss && this.boss.x > camX - 280 && this.boss.x < camX + viewW + 280) {
        const b = this.boss;
        const faceDir = game.player.x < b.x ? -1 : 1;
        const shakeX = b.hurtTimer > 0 ? Math.sin(t * 48) * 10 : 0;
        ctx.save();
        ctx.beginPath(); ctx.ellipse(b.x, 1134, 82, 15, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(15,23,42,0.32)'; ctx.fill();
        if (b.state === 'active') {
          const sh = ctx.createRadialGradient(b.x, b.y, 50, b.x, b.y, 128);
          sh.addColorStop(0, 'rgba(251,146,60,0)'); sh.addColorStop(1, 'rgba(251,146,60,0.45)');
          ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(b.x, b.y, 128 + Math.sin(t * 4) * 5, 0, Math.PI * 2); ctx.fill();
        }
        const img = b.state === 'friendly' ? this.sprites.boss_happy : this.sprites.boss_battle;
        this.drawFit(ctx, img, b.x + shakeX, b.y, 260, 260, b.hurtTimer > 0 ? -0.15 * faceDir : Math.sin(t * 1.4) * 0.04, faceDir, 1, false);

        const tag = b.state === 'friendly' ? 'Друг Мега-Вогнекрил (Клік — Реванш)' : (b.state === 'idle' ? 'БОС АРЕНИ: Мега-Вогнекрил (Клік — Бій!)' : 'БОС: МЕГА-ВОГНЕКРИЛ');
        ctx.font = '800 16px "Nunito", sans-serif';
        const tw = ctx.measureText(tag).width + 24;
        ctx.fillStyle = 'rgba(15,23,42,0.86)';
        ctx.beginPath(); ctx.roundRect(b.x - tw / 2, b.y - 162, tw, 28, 10); ctx.fill();
        ctx.strokeStyle = b.state === 'friendly' ? '#4ade80' : '#fb923c'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = '#fef9c3'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(tag, b.x, b.y - 148);
        if (b.speechTimer > 0 && b.speech) game.drawSpeechBubble(ctx, b.x, b.y - 188, b.speech);
        ctx.restore();
      }

      // Вогняні кульки Боса + Золота Зірка + Промінь атаки
      this.bossFireballs.forEach(o => {
        ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.sx, o.sy);
        const og = ctx.createRadialGradient(-5, -5, 3, 0, 0, 22);
        og.addColorStop(0, '#fef08a'); og.addColorStop(0.5, '#f97316'); og.addColorStop(1, '#9a3412');
        ctx.fillStyle = og; ctx.strokeStyle = '#fed7aa'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      });
      if (this.bossStar) {
        const sy = this.bossStar.y + Math.sin(t * 4) * 9;
        this.drawFit(ctx, arcSp.star, this.bossStar.x, sy, 86, 86, Math.sin(t * 2) * 0.2, 1.05, 1.05, false);
        ctx.save(); ctx.font = '900 15px "Nunito", sans-serif'; ctx.fillStyle = '#fef9c3'; ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(15,23,42,0.85)'; ctx.lineWidth = 3.5;
        ctx.strokeText('ЛОВИ ЗІРКУ!', this.bossStar.x, sy - 48);
        ctx.fillText('ЛОВИ ЗІРКУ!', this.bossStar.x, sy - 48); ctx.restore();
      }
      if (this.bossBeamTimer > 0 && this.boss) {
        const k = this.bossBeamTimer / 0.65;
        ctx.save(); ctx.strokeStyle = `rgba(253,224,71,${k.toFixed(2)})`; ctx.lineWidth = 14 * k; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(game.player.x, game.player.y - 120); ctx.lineTo(this.boss.x, this.boss.y); ctx.stroke();
        ctx.restore();
      }
    }
  }

  window.SPIRIT_POKEMON = new SpiritPokemonController();
})();
