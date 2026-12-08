// ============================================================================
// SPIRITFARER MEGA WORLDS PACK (v20261206_1)
// 1) Мальований рушій інтерактивних предметів (м'ячики, дзвоники, кульки,
//    зіркові подарунки, автомати сюрпризів, кришталеві фонтани) для ВСІХ локацій
// 2) Плавні безшовні переходи між зонами (арки, колони, м'яке світло — 0 різких стиків!)
// 3) 4 НОВІ ВЕЛИЧЕЗНІ НАСИЧЕНІ МЕГА-ЛОКАЦІЇ (по 4 зони = 9,600px кожна!):
//    - Мега-Школа Colegio Abecé (4 нові мальовані зони)
//    - Мега-Чачі Пірулі — Країна Розваг (4 зони, 2 нові мальовані + атракціони)
//    - Мега-Пляж Гандії та Причал Яхт (4 зони, маяк, аквапарк, яхта)
//    - Мега-ТЦ Ла Віталь та Валенсія (4 зони, атріум, іграшки, басейн, кришталеве горище)
// ============================================================================

(function () {
  const ZONE_W = 2400;
  const VER = '20261208_3';

  // --------------------------------------------------------------------------
  // 1. СПІЛЬНИЙ РУШІЙ МАЛЬОВАНИХ ІНТЕРАКТИВНИХ ПРЕДМЕТІВ ТА ПЛАВНИХ СТИКІВ
  // --------------------------------------------------------------------------
  const propSprites = {};
  let propsLoaded = false;

  function cutWhiteBg(img, nx, ny, nw, nh) {
    const sx = Math.round(nx * img.width), sy = Math.round(ny * img.height);
    const sw = Math.round(nw * img.width), sh = Math.round(nh * img.height);
    const c = document.createElement('canvas'); c.width = sw; c.height = sh;
    const ctx = c.getContext('2d'); ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    const id = ctx.getImageData(0, 0, sw, sh), d = id.data;
    const w = sw, h = sh, vis = new Uint8Array(w * h), q = new Int32Array(w * h);
    let hd = 0, tl = 0;
    const isW = (i) => { const p = i * 4; return d[p] >= 235 && d[p + 1] >= 235 && d[p + 2] >= 235; };
    const push = (x, y) => { if (x < 0 || x >= w || y < 0 || y >= h) return; const i = y * w + x; if (!vis[i] && isW(i)) { vis[i] = 1; q[tl++] = i; } };
    for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
    for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
    while (hd < tl) {
      const cur = q[hd++], cx = cur % w, cy = (cur / w) | 0;
      d[cur * 4 + 3] = 0;
      if (cx > 0) push(cx - 1, cy); if (cx < w - 1) push(cx + 1, cy);
      if (cy > 0) push(cx, cy - 1); if (cy < h - 1) push(cx, cy + 1);
    }
    let minX = w, minY = h, maxX = 0, maxY = 0;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (!vis[i]) {
          const p = i * 4;
          if (vis[i - 1] || vis[i + 1] || vis[i - w] || vis[i + w]) {
            const lum = (d[p] + d[p + 1] + d[p + 2]) / 3;
            if (lum > 220) d[p + 3] = Math.max(0, Math.min(255, (255 - lum) * 7));
          }
          if (d[p + 3] > 25) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
        }
      }
    }
    ctx.putImageData(id, 0, 0);
    const pad = 4; minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
    maxX = Math.min(w - 1, maxX + pad); maxY = Math.min(h - 1, maxY + pad);
    const cw = Math.max(16, maxX - minX + 1), ch = Math.max(16, maxY - minY + 1);
    const out = document.createElement('canvas'); out.width = cw; out.height = ch;
    out.getContext('2d').drawImage(c, minX, minY, cw, ch, 0, 0, cw, ch);
    return out;
  }

  function ensureSharedProps() {
    if (propsLoaded) return;
    propsLoaded = true;
    const sheet = new Image();
    sheet.crossOrigin = 'anonymous';
    sheet.src = 'assets/characters/pixar/world_interactive_props_sheet.jpg?v=' + VER;
    sheet.onload = () => {
      const keys = ['ball', 'bell', 'balloons', 'stargift', 'vending', 'fountain'];
      keys.forEach((k, idx) => {
        propSprites[k] = cutWhiteBg(sheet, (idx % 3) / 3, Math.floor(idx / 3) / 2, 1 / 3, 0.5);
      });
    };
    const pSheet = new Image();
    pSheet.crossOrigin = 'anonymous';
    pSheet.src = 'assets/characters/pixar/park_traps_sheet.jpg?v=' + VER;
    pSheet.onload = () => {
      const keys = ['poop', 'trash', 'mushroom', 'thorns', 'lever', 'chest'];
      keys.forEach((k, idx) => {
        propSprites[k] = cutWhiteBg(pSheet, (idx % 3) / 3, Math.floor(idx / 3) / 2, 1 / 3, 0.5);
      });
    };
    const mSheet = new Image();
    mSheet.crossOrigin = 'anonymous';
    mSheet.src = 'assets/characters/pixar/merc_traps_sheet.jpg?v=' + VER;
    mSheet.onload = () => {
      const keys = ['juice', 'oranges', 'cushion', 'boxes', 'mlever', 'basket'];
      keys.forEach((k, idx) => {
        propSprites[k] = cutWhiteBg(mSheet, (idx % 3) / 3, Math.floor(idx / 3) / 2, 1 / 3, 0.5);
      });
    };
    const pzSheet = new Image();
    pzSheet.crossOrigin = 'anonymous';
    pzSheet.src = 'assets/characters/pixar/puzzle_artifacts_sheet.jpg?v=' + VER;
    pzSheet.onload = () => {
      const keys = ['pz_safe', 'pz_board', 'pz_alchemy', 'pz_clock', 'pz_lectern', 'pz_vault'];
      keys.forEach((k, idx) => {
        propSprites[k] = cutWhiteBg(pzSheet, (idx % 3) / 3, Math.floor(idx / 3) / 2, 1 / 3, 0.5);
      });
    };
  }

  function getPuzzleSprite(kind) {
    ensureSharedProps();
    if (kind === 'safe_dial') return propSprites.pz_safe;
    if (kind === 'word_builder') return propSprites.pz_board;
    if (kind === 'science_mix') return propSprites.pz_alchemy;
    if (kind === 'clock_set') return propSprites.pz_clock;
    return propSprites.pz_lectern;
  }

  // Суцільна безшовна доріжка/підлога Spiritfarer по всій довжині світу —
  // гарантує, що ніжки Даніки й лапки Бруно ЗАВЖДИ стоять твердо на землі й НІКОЛИ не зависають у повітрі!
  function drawContinuousWalkway(ctx, camX, viewW, worldH, groundY, theme = 'indoor') {
    const startX = Math.max(0, Math.floor((camX - 180) / 160) * 160);
    const endX = camX + viewW + 220;
    const topY = groundY - 46;
    const roadH = worldH - topY;

    ctx.save();
    // 1. М'який верхній перехід від фону кімнати до суцільної доріжки
    const grad = ctx.createLinearGradient(0, topY - 22, 0, worldH);
    if (theme === 'outdoor' || theme === 'beach') {
      grad.addColorStop(0, 'rgba(245, 222, 179, 0)');
      grad.addColorStop(0.14, 'rgba(232, 198, 146, 0.78)');
      grad.addColorStop(0.55, 'rgba(206, 166, 114, 0.94)');
      grad.addColorStop(1, 'rgba(138, 98, 58, 0.98)');
    } else if (theme === 'park') {
      grad.addColorStop(0, 'rgba(217, 194, 150, 0)');
      grad.addColorStop(0.14, 'rgba(210, 182, 132, 0.78)');
      grad.addColorStop(0.55, 'rgba(176, 142, 92, 0.94)');
      grad.addColorStop(1, 'rgba(104, 82, 52, 0.98)');
    } else {
      grad.addColorStop(0, 'rgba(196, 154, 108, 0)');
      grad.addColorStop(0.14, 'rgba(184, 138, 92, 0.80)');
      grad.addColorStop(0.55, 'rgba(148, 104, 66, 0.95)');
      grad.addColorStop(1, 'rgba(92, 60, 36, 0.98)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(startX, topY - 22, endX - startX, roadH + 22);

    // 2. Тонкий освітлений бордюр уздовж заднього краю підлоги (дає чітке відчуття твердої землі!)
    ctx.fillStyle = theme === 'indoor' ? 'rgba(254, 243, 199, 0.34)' : 'rgba(255, 251, 235, 0.44)';
    ctx.fillRect(startX, topY + 2, endX - startX, 4);
    ctx.fillStyle = 'rgba(42, 26, 14, 0.24)';
    ctx.fillRect(startX, topY + 6, endX - startX, 3);

    // 3. Перспективні шви дощок / кам'яної бруківки для плавного відчуття руху
    ctx.strokeStyle = theme === 'indoor' ? 'rgba(72, 42, 22, 0.22)' : 'rgba(92, 64, 38, 0.20)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = startX; x <= endX; x += 160) {
      ctx.moveTo(x, topY + 8);
      ctx.lineTo(x - 36, worldH);
    }
    ctx.moveTo(startX, groundY + 22);
    ctx.lineTo(endX, groundY + 22);
    ctx.stroke();

    // 4. Легка лінія контакту прямо на рівні groundY
    ctx.fillStyle = 'rgba(255, 248, 220, 0.16)';
    ctx.fillRect(startX, groundY - 2, endX - startX, 3);
    ctx.restore();
  }

  // Повнорозмірна арка-перехід Spiritfarer від стелі до самої підлоги (0 різких стиків!)
  function drawSmoothZoneSeam(ctx, seamX, worldH, theme = 'warm', groundY = 1140) {
    ctx.save();
    // 1. Широка м'яка атмосферна вуаль, яка згладжує кольори двох сусідніх зон
    const fog = ctx.createLinearGradient(seamX - 180, 0, seamX + 180, 0);
    if (theme === 'outdoor' || theme === 'park' || theme === 'beach') {
      fog.addColorStop(0, 'rgba(254, 249, 195, 0)');
      fog.addColorStop(0.5, 'rgba(254, 243, 199, 0.56)');
      fog.addColorStop(1, 'rgba(254, 249, 195, 0)');
    } else {
      fog.addColorStop(0, 'rgba(30, 22, 18, 0)');
      fog.addColorStop(0.42, 'rgba(42, 28, 18, 0.65)');
      fog.addColorStop(0.58, 'rgba(42, 28, 18, 0.65)');
      fog.addColorStop(1, 'rgba(30, 22, 18, 0)');
    }
    ctx.fillStyle = fog;
    ctx.fillRect(seamX - 180, 0, 360, groundY + 20);

    // 2. Справжня арка-портал Spiritfarer, крізь яку проходить Даніка (колони стоять НА ПІДЛОЗІ!)
    const isOutdoor = (theme === 'outdoor' || theme === 'park' || theme === 'beach');
    const colW = 38;
    const archTopY = groundY - 375; // Прохід заввишки 375px — Даніка та Бруно вільно йдуть під аркою!
    const colBaseY = groundY - 28;  // Колони впираються прямо в задній край доріжки!

    const colGrad = ctx.createLinearGradient(seamX - colW, 0, seamX + colW, 0);
    if (isOutdoor) {
      colGrad.addColorStop(0, '#9a6b3e');
      colGrad.addColorStop(0.5, '#d4a36a');
      colGrad.addColorStop(1, '#7c512a');
    } else {
      colGrad.addColorStop(0, '#5c3d28');
      colGrad.addColorStop(0.5, '#8c5e3c');
      colGrad.addColorStop(1, '#472d1c');
    }

    // Верхня перемичка арки (закриває шов у верхній частині екрана!)
    ctx.fillStyle = colGrad;
    ctx.fillRect(seamX - 48, 0, 96, archTopY + 26);

    // Тонка центральна напівпрозора тінь-вуаль у проході, щоб не було жорсткого стику фону за спиною Даніки
    const innerSoft = ctx.createLinearGradient(seamX - 65, 0, seamX + 65, 0);
    innerSoft.addColorStop(0, 'rgba(255, 245, 220, 0)');
    innerSoft.addColorStop(0.5, isOutdoor ? 'rgba(254, 243, 199, 0.42)' : 'rgba(36, 24, 16, 0.32)');
    innerSoft.addColorStop(1, 'rgba(255, 245, 220, 0)');
    ctx.fillStyle = innerSoft;
    ctx.fillRect(seamX - 65, archTopY, 130, colBaseY - archTopY + 12);

    // Декоративний карниз над проходом + різьблена арка
    ctx.fillStyle = isOutdoor ? '#b47d48' : '#6e472b';
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(seamX - 66, archTopY - 12, 132, 30, 8);
    ctx.fill(); ctx.stroke();

    // Дві акуратні бічні колони-опори арки, які йдуть до самої підлоги!
    ctx.fillStyle = colGrad;
    ctx.beginPath(); ctx.roundRect(seamX - 54, archTopY + 14, 18, colBaseY - archTopY - 14, 4); ctx.fill();
    ctx.beginPath(); ctx.roundRect(seamX + 36, archTopY + 14, 18, colBaseY - archTopY - 14, 4); ctx.fill();
    // Кам'яні бази колон на підлозі
    ctx.fillStyle = isOutdoor ? '#e2c799' : '#a88462';
    ctx.fillRect(seamX - 58, colBaseY - 14, 26, 16);
    ctx.fillRect(seamX + 32, colBaseY - 14, 26, 16);

    // Теплий ліхтарик Spiritfarer під склепінням арки
    const ly = archTopY + 42;
    const glow = ctx.createRadialGradient(seamX, ly, 4, seamX, ly, 46);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
    glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(seamX, ly, 46, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = '#472d1c'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(seamX, archTopY + 16); ctx.lineTo(seamX, ly - 10); ctx.stroke();
    ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(seamX - 8, ly - 10, 16, 20, 5); ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  function drawWorldProp(ctx, sprite, cx, bottomY, maxW, maxH, rot = 0, scaleY = 1, shadowY = null) {
    if (!sprite) return;
    const asp = sprite.width / sprite.height;
    let dw = maxW, dh = maxW / asp;
    if (dh > maxH) { dh = maxH; dw = dh * asp; }
    ctx.save();
    if (shadowY !== false) {
      const sy = typeof shadowY === 'number' ? shadowY : bottomY;
      const hDiff = Math.max(0, sy - bottomY);
      const sScale = Math.max(0.35, 1 - hDiff / 750);
      ctx.beginPath();
      ctx.ellipse(cx, sy - 2, dw * 0.34 * sScale, 8 * sScale, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(15, 23, 42, ${(0.24 * sScale).toFixed(2)})`;
      ctx.fill();
    }
    ctx.translate(cx, bottomY - dh * 0.5 * scaleY);
    if (rot) ctx.rotate(rot);
    ctx.scale(1, scaleY);
    ctx.drawImage(sprite, -dw * 0.5, -dh * 0.5, dw, dh);
    ctx.restore();
  }

  // Малювання масиву інтерактивних предметів на будь-якій локації
  function renderInteractiveProps(ctx, props, camX, viewW) {
    ensureSharedProps();
    const t = performance.now() * 0.004;
    (props || []).forEach(pr => {
      if (pr.popped || pr.heldByDanika) return;
      if (pr.x < camX - 180 || pr.x > camX + viewW + 180) return;
      const sp = propSprites[pr.type];
      if (!sp) return;
      let rot = 0, dy = 0, scY = 1;
      if (pr.animTimer > 0) {
        if (pr.type === 'bell') rot = Math.sin(pr.animTimer * 24) * 0.35;
        else if (pr.type === 'stargift' || pr.type === 'vending') scY = 1 + Math.sin(pr.animTimer * 18) * 0.14;
        else if (pr.type === 'ball') rot = pr.rollAngle || 0;
      } else if (pr.type === 'ball') {
        rot = pr.rollAngle || 0;
      }
      if (pr.type === 'balloons') dy = Math.sin(t + pr.x * 0.01) * 14 - (pr.floatUp || 0);
      if (pr.type === 'bell') dy = Math.sin(t * 0.8 + pr.x) * 4;
      const sz = pr.type === 'vending' ? 165 : (pr.type === 'fountain' ? 145 : (pr.type === 'balloons' ? 150 : (pr.type === 'ball' ? 84 : 112)));
      const shadowY = pr.type === 'ball' ? (pr.baseY || pr.y) : (pr.type === 'bell' || pr.type === 'balloons' ? false : null);
      drawWorldProp(ctx, sp, pr.x, pr.y + dy, sz, sz, rot, scY, shadowY);
    });
  }

  window.SPIRIT_WORLD_PROPS = {
    ensureSharedProps,
    propSprites,
    getPuzzleSprite,
    drawContinuousWalkway,
    drawSmoothZoneSeam,
    drawWorldProp,
    renderInteractiveProps
  };

  // Фабрика рендерера для будь-якої багатозонної мега-локації
  function makeMegaRenderer(zoneSrcs, seamTheme, platforms, hazards, stations, groundY = 1140) {
    const imgs = [];
    let started = false;
    return function (ctx, camX, viewW, worldH, state, interactProps) {
      ensureSharedProps();
      if (!started) {
        started = true;
        zoneSrcs.forEach((src, i) => {
          const im = new Image();
          im.src = src + '?v=' + VER;
          im.onload = () => { imgs[i] = im; };
        });
      }

      for (let i = 0; i < zoneSrcs.length; i++) {
        const zx = i * ZONE_W;
        if (zx + ZONE_W < camX - 160 || zx > camX + viewW + 160) continue;
        if (imgs[i]) {
          // Автоматично обрізаємо темні зовнішні стінки cutaway-будиночків (готель/бутік),
          // щоб між зонами НЕ було темних вертикальних смуг!
          const isCutaway = /spirit_room4_hotel|spirit_room6_boutique/.test(zoneSrcs[i]);
          if (isCutaway) {
            const im = imgs[i];
            ctx.drawImage(im, im.width * 0.06, im.height * 0.015, im.width * 0.88, im.height * 0.90, zx, 0, ZONE_W, worldH);
          } else {
            ctx.drawImage(imgs[i], zx, 0, ZONE_W, worldH);
          }
        } else {
          ctx.fillStyle = '#1e293b'; ctx.fillRect(zx, 0, ZONE_W, worldH);
        }
      }

      // Суцільна тверда підлога/доріжка по всій довжині (Даніка НІКОЛИ не ходить у повітрі!)
      drawContinuousWalkway(ctx, camX, viewW, worldH, groundY, seamTheme);

      // Повнорозмірні арки-переходи між зонами (від стелі до самої підлоги!)
      for (let i = 1; i < zoneSrcs.length; i++) {
        const seamX = i * ZONE_W;
        if (seamX > camX - 240 && seamX < camX + viewW + 240) {
          drawSmoothZoneSeam(ctx, seamX, worldH, seamTheme, groundY);
        }
      }

      // Батути
      (platforms || []).forEach(p => {
        if (!p.isTrampoline) return;
        if (p.x2 < camX - 120 || p.x1 > camX + viewW + 120) return;
        const sp = p.style === 'cushion' ? propSprites.cushion : propSprites.mushroom;
        drawWorldProp(ctx, sp, (p.x1 + p.x2) * 0.5, p.y + 72, 128, 102);
      });

      // Пастки
      (hazards || []).forEach(hz => {
        if (hz.x + hz.w < camX - 150 || hz.x - hz.w > camX + viewW + 150) return;
        if (state.clearedHazards && state.clearedHazards[hz.id]) return;
        const sp = propSprites[hz.type] || propSprites.trash;
        drawWorldProp(ctx, sp, hz.x, hz.y + 6, 118, 98);
      });

      // Фінальне Золоте Сховище Рівня (мальована 4-діамантова скриня!)
      (stations || []).forEach(st => {
        if (!st.chestId) return;
        if (st.x < camX - 150 || st.x > camX + viewW + 150) return;
        drawWorldProp(ctx, propSprites.pz_vault || propSprites.chest || propSprites.basket, st.x, st.y + 8, 152, 134);
      });

      // Багаті інтерактивні предмети (м'ячики, дзвоники, кульки, подарунки, автомати, фонтани!)
      renderInteractiveProps(ctx, interactProps, camX, viewW);
    };
  }

  // ==========================================================================
  // ЛОКАЦІЯ №1: МЕГА-ШКОЛА COLEGIO ABECÉ (8 НОВИХ МАЛЬОВАНИХ ЗАЛІВ = 19,200px!)
  // ==========================================================================
  const SCHOOL_ZONES = [
    'assets/characters/pixar/school_z1_yard.jpg',
    'assets/characters/pixar/school_z2_class.jpg',
    'assets/characters/pixar/school_z3_science.jpg',
    'assets/characters/pixar/school_z4_stage.jpg',
    'assets/characters/pixar/school_z5_literature.jpg',
    'assets/characters/pixar/school_z6_gym.jpg',
    'assets/characters/pixar/school_z7_math.jpg',
    'assets/characters/pixar/school_z8_biology.jpg'
  ];
  const SCHOOL_BIOMES = [
    { x1: 0,     x2: 2400,  name: '1/8 • Шкільний Двір Colegio Abecé' },
    { x1: 2400,  x2: 4800,  name: '2/8 • Клас (Дошка) та Бібліотека 2-го поверху' },
    { x1: 4800,  x2: 7200,  name: '3/8 • Лабораторія Науки та Глобус' },
    { x1: 7200,  x2: 9600,  name: '4/8 • Їдальня та Театральна Сцена (Партитура)' },
    { x1: 9600,  x2: 12000, name: '5/8 • Клас Літератури, Поетів та Казок' },
    { x1: 12000, x2: 14400, name: '6/8 • Шкільний Спортзал та Баскетбол' },
    { x1: 14400, x2: 16800, name: '7/8 • Сучасний Клас Математики та Логіки' },
    { x1: 16800, x2: 19200, name: '8/8 • Клас Біології та Урок Метеликів' }
  ];
  const SCHOOL_PLATFORMS = [
    // 2-й поверх бібліотечного балкона у school_z2_class.jpg!
    { x1: 2400 + 60, x2: 2400 + 1480, y: 540, invisible: true },
    // Батути та спортивні снаряди (гімнастичний кінь + батути-подушки!)
    { x1: 1480,  x2: 1600,  y: 1065, isTrampoline: true, style: 'cushion' },
    { x1: 5980,  x2: 6100,  y: 1065, isTrampoline: true, style: 'cushion' },
    { x1: 12460, x2: 12620, y: 1065, isTrampoline: true, style: 'cushion' },
    { x1: 12910, x2: 13130, y: 970,  invisible: true },
    { x1: 15280, x2: 15410, y: 1065, isTrampoline: true, style: 'cushion' }
  ];
  const SCHOOL_STAIRS = [
    // Точні прямі діагональні сходи вгору-вліво у school_z2_class.jpg — вершина всередині платформи!
    { id: 'sch_st_lib', points: [{ x: 2400 + 2210, y: 1135 }, { x: 2400 + 1390, y: 540 }] }
  ];
  const SCHOOL_HAZARDS = [
    { id: 'shz_1',     type: 'boxes', x: 1120,  y: 1135, w: 105, cleanable: true, label: 'Прибрати забуті коробки зі спорту (+10 монет)' },
    { id: 'shz_2',     type: 'juice', x: 5420,  y: 1135, w: 96,  cleanable: true, label: 'Витерти розлиту колбу в лабораторії (+10 монет)' },
    { id: 'shz_3',     type: 'trash', x: 7860,  y: 1135, w: 94,  cleanable: true, label: 'Прибрати папірці в їдальні (+10 монет)' },
    { id: 'shz_lit_1', type: 'boxes', x: 10180, y: 1135, w: 98,  cleanable: true, label: 'Прибрати стос коробок із книжками (+10 монет)' },
    { id: 'shz_gym_1', type: 'boxes', x: 12860, y: 1135, w: 102, cleanable: true, label: 'Перестрибнути або прибрати спорт-бар’єр (+10 монет)' },
    { id: 'shz_mth_1', type: 'juice', x: 16180, y: 1135, w: 94,  cleanable: true, label: 'Витерти пролиту калюжку біля комп’ютера (+10 монет)' },
    { id: 'shz_bio_1', type: 'trash', x: 17960, y: 1135, w: 94,  cleanable: true, label: 'Прибрати сухе листя в теплиці (+10 монет)' }
  ];
  const SCHOOL_PROPS = [
    { id: 'sp_ball_1',     type: 'ball',     x: 780,  y: 1135, label: 'Взяти шкільний м’яч (кинь у кільце!)' },
    { id: 'sp_ball_court', type: 'ball',     x: 1680, y: 1135, label: 'Взяти баскетбольний м’яч (кинь у кільце!)' },
    { id: 'sp_bell_1',     type: 'bell',     x: 1080, y: 890,  label: 'Шкільний дзвінок на урок!' },
    { id: 'sp_gift_1',     type: 'stargift', x: 2400 + 420, y: 540, label: 'Сюрприз у бібліотеці 2-го поверху' },
    { id: 'sp_vend_1',     type: 'vending',  x: 3420, y: 1135, label: 'Автомат шкільних наліпок' },
    { id: 'sp_fnt_1',      type: 'fountain', x: 5060, y: 1135, label: 'Кришталевий фонтан науки' },
    { id: 'sp_ball_2',     type: 'ball',     x: 6620, y: 1135, label: 'Космічний м’яч-планета' },
    { id: 'sp_bln_1',      type: 'balloons', x: 8320, y: 950,  label: 'Святкові кульки біля сцени' },
    // Зона 5: Література / Бібліотека
    { id: 'sp_bell_lit',   type: 'bell',     x: 10310, y: 910, label: 'Дзвіночок тиші в бібліотеці' },
    { id: 'sp_gift_lit',   type: 'stargift', x: 11760, y: 1135, label: 'Казковий подарунок читачки' },
    // Зона 6: Спортзал
    { id: 'sp_bln_gym',    type: 'balloons', x: 12360, y: 920, label: 'Спортивні кульки чемпіонату' },
    { id: 'sp_ball_gym',   type: 'ball',     x: 13320, y: 1135, label: 'Баскетбольний м’яч спортзалу (кинь у кільце!)' },
    { id: 'sp_ball_gym2',  type: 'ball',     x: 13560, y: 1135, label: 'Запасний м’яч для кидків' },
    { id: 'sp_gift_gym',   type: 'stargift', x: 14120, y: 1135, label: 'Приз Спортзалу' },
    // Зона 7: Сучасний Клас Математики та Логіки
    { id: 'sp_bln_math',   type: 'balloons', x: 15060, y: 900, label: 'Кульки Клубу Логіки' },
    { id: 'sp_vend_math',  type: 'vending',  x: 16560, y: 1135, label: 'Автомат призів розумниці' },
    // Зона 8: Клас Біології
    { id: 'sp_gift_bio',   type: 'stargift', x: 17320, y: 1135, label: 'Ботанічний сюрприз біології' },
    { id: 'sp_bln_bio',    type: 'balloons', x: 18240, y: 910, label: 'Кульки юної біологині' },
    { id: 'sp_fnt_bio',    type: 'fountain', x: 18820, y: 1135, label: 'Фонтан оранжереї' }
  ];
  const SCHOOL_NPCS = [
    {
      id: 'sch_npc_1', name: 'Софія', role: 'Подружка у дворі',
      sprite: 'assets/characters/char_park_sofia.png',
      x: 560, y: 1135, patrolMin: 360, patrolMax: 740, speed: 68, facing: 1,
      questId: 'q_mschool_1', isPuzzle: true, enSpeak: 'School Playground',
      puzzle: { q: 'Шкільна Англійська: Як англійською перекладається «Шкільний двір / Майданчик»?', options: ['School Playground', 'Kitchen Table', 'Beach Lighthouse'], correct: 0 },
      rewardCoins: 40, rewardXp: 50,
      dialogBefore: 'Привіт, Даніко! Поглянь, яка величезна наша школа Colegio Abecé! Тут можна грати в м’яч, дзвонити у дзвіночки та підніматися в бібліотеку на 2-й поверх! Готова до першої загадки?',
      dialogAfter: 'Супер! Заходь у клас праворуч і піднімайся сходами в бібліотеку!'
    },
    {
      id: 'sch_npc_2', name: 'Вчитель Матео', role: 'Математика та Читання',
      sprite: 'assets/characters/char_school_mateo.png',
      x: 2400 + 860, y: 540, patrolMin: 2400 + 520, patrolMax: 2400 + 1240, speed: 60, facing: 1,
      questId: 'q_mschool_2', needItem: 'magic_lens', rewardItem: 'key_school_secret',
      rewardCoins: 45, rewardXp: 60,
      dialogBefore: 'Вітаю в бібліотеці! Я забув свою Чарівну Лупу Біолога у Класі Біології (Зона 8, біля рослин праворуч). Знайди її для мене — і я дам тобі Золотий Ключ Знань від таємних дверей бібліотеки в Академію!',
      dialogReady: 'Ура, ти знайшла мою Чарівну Лупу Біолога! Тримай Золотий Ключ Знань — він вже у твоєму Рюкзачку! Тепер відмикай таємні двері ліворуч на балконі!',
      dialogAfter: 'Молодець, досліднице! Таємні двері бібліотеки ведуть просто в Чарівну Академію!'
    },
    {
      id: 'sch_npc_3', name: 'Лукас', role: 'Юний Астроном',
      sprite: 'assets/characters/char_beach_lucas.png',
      x: 5860, y: 1135, patrolMin: 5600, patrolMax: 6180, speed: 66, facing: -1,
      questId: 'q_mschool_3', isPuzzle: true, enSpeak: 'Planet Earth and Moon',
      puzzle: { q: 'Загадка Космосу: Яка планета в нашій Сонячній системі відома своїми великими кільцями?', options: ['Сатурн (Saturn)', 'Марс (Mars)', 'Меркурій'], correct: 0 },
      rewardCoins: 50, rewardXp: 65,
      dialogBefore: 'Вау, подивись на планети під стелею! Знаєш, яка планета має великі красиві кільця?',
      dialogAfter: 'Блискуче! Попереду Шкільна Сцена, Бібліотека, Спортзал, Логіка та Метелики!'
    },
    {
      id: 'sch_npc_4', name: 'Хлоя', role: 'Режисерка Вистави',
      sprite: 'assets/characters/char_mall_chloe.png',
      x: 8540, y: 1135, patrolMin: 8220, patrolMax: 8860, speed: 62, facing: -1,
      questId: 'q_mschool_4', isPuzzle: true, enSpeak: 'Music and Piano',
      puzzle: { q: 'Музична Англійська: Як англійською називається інструмент «Піаніно / Рояль» та «Музика»?', options: ['Piano and Music', 'Chair and Door', 'Apple and Milk'], correct: 0 },
      rewardCoins: 60, rewardXp: 80,
      dialogBefore: 'Ура, ти дійшла до нашої Театральної Сцени! Натискай на партитуру й рояль або розгадай музичну англійську загадку!',
      dialogAfter: 'Браво! Далі праворуч — Клас Літератури з 5 таємними книжками!'
    },
    // --- НОВІ ЖИВІ ПЕРСОНАЖІ В ЗОНАХ 5–8 ---
    {
      id: 'sch_npc_lib', name: 'Пані Ірина', role: 'Бібліотекарка',
      sprite: 'assets/characters/char_mall_chloe.png',
      x: 10940, y: 1135, patrolMin: 10680, patrolMax: 11140, speed: 52, facing: -1,
      questId: 'q_mschool_lib', isPuzzle: false,
      dialogBefore: 'Ласкаво прошу в наш Клас Літератури! Серед книжкових полиць і на столі заховані 5 чарівних активних книжок: у 3 книжках — гарні українські віршики, а у 2 — по 5 нових англійських слів! Натискай прямо по книгах на полицях та столі!',
      dialogAfter: 'Ти справжня любителька книжок! Знайди всі 5 таємних книжок на полицях!'
    },
    {
      id: 'sch_npc_coach', name: 'Фізрук Олександр', role: 'Вчитель фізкультури',
      sprite: 'assets/characters/char_beach_lucas.png',
      x: 13180, y: 1135, patrolMin: 13040, patrolMax: 13360, speed: 56, facing: -1,
      openCoach: true,
      questId: 'q_mschool_coach',
      dialogBefore: 'Фізкульт-привіт, Даніко! Я підготував для тебе круті завдання у реальному житті: присідання, розтяжку та допомогу вдома!',
      dialogAfter: 'Молодець, чемпіонко! Завжди можеш підійти за новим реальним завданням!'
    },
    {
      id: 'sch_npc_mia', name: 'Мія', role: 'Подружка-баскетболістка',
      sprite: 'assets/characters/friends/friend_07.png',
      x: 12660, y: 1135, patrolMin: 12460, patrolMax: 12800, speed: 64, facing: 1,
      questId: 'q_mschool_mia', isPuzzle: true, enSpeak: 'Jump and Run',
      puzzle: { q: 'Спортивна Англійська: Що означають слова «Jump and Run»?', options: ['Стрибай і біжи', 'Спи і читай', 'Малюй і співай'], correct: 0 },
      rewardCoins: 35, rewardXp: 45,
      dialogBefore: 'Привіт, Даніко! Пострибай на батуті, перестрибни бар’єр і закинь м’яч у баскетбольне кільце! Готова до спортивної загадки?',
      dialogAfter: 'Супер! Далі праворуч — сучасний Клас Математики з комп’ютерами й логічними задачками!'
    },
    {
      id: 'sch_npc_max', name: 'Макс', role: 'Капітан Клубу Логіки',
      sprite: 'assets/characters/friends/friend_03.png',
      x: 15680, y: 1135, patrolMin: 15460, patrolMax: 15980, speed: 58, facing: -1,
      openLogic: true,
      questId: 'q_mschool_logic',
      dialogBefore: 'Привіт у сучасному Класі Математики! Натискай на інтерактивну дошку, комп’ютери або ноутбук — я зібрав 10 крутих логічних задачок у картинках!',
      dialogAfter: 'Круто розв’язуєш логіку! Приходь ще за новими задачками!'
    },
    {
      id: 'sch_npc_bio', name: 'Вчителька Софія', role: 'Вчителька Біології',
      sprite: 'assets/characters/char_park_sofia.png',
      x: 17620, y: 1135, patrolMin: 17420, patrolMax: 17840, speed: 52, facing: 1,
      openButterflies: true,
      questId: 'q_mschool_bio',
      dialogBefore: 'Вітаю в оранжереї Біології! На стіні праворуч висить наша колекція метеликів — натисни на неї або поговори зі мною, щоб вивчити 10 найкрасивіших метеликів світу!',
      dialogAfter: 'Ти вже справжня знавчиня метеликів! Пройди вікторину ще раз у будь-який час!'
    }
  ];
  const SCHOOL_STATIONS = [
    { id: 'sch_grand_chest', x: 18660, y: 1135, title: 'Золота Скриня Відмінниці', prompt: 'Відкрити Скарб Школи (+120 монет)', chestId: 'ch_megaschool', bonus: 120 }
  ];
  const SCHOOL_SECRETS = [
    { id: 'ms_h1', x: 340,         y: 860, invisible: true, enWord: 'School Arch',   label: 'Шкільна арка (School Arch)',     coins: 30, xp: 25 },
    { id: 'ms_h3', x: 2400 + 1120, y: 460, invisible: true, enWord: 'Fairy Lights',  label: 'Гірлянда бібліотеки (Lights)',   coins: 35, xp: 30 },
    { id: 'ms_h4', x: 4800 + 1150, y: 460, invisible: true, enWord: 'Solar System',  label: 'Сонячна система (Solar System)', coins: 40, xp: 35 },
    { id: 'ms_lens', x: 17420,     y: 960, giveItem: 'magic_lens', label: 'Чарівна Лупа Біолога (для Матео!)', coins: 25, xp: 25 }
  ];
  const SCHOOL_DOORS = [
    { id: 'sch_d_left',   x: 150,        y: 1135, label: 'Далі ліворуч: ТЦ Ла Віталь і Валенсія', targetRoom: 'mega_valencia',  targetX: 9120, targetY: 1145, needKey: null },
    { id: 'sch_d_secret', x: 2400 + 220, y: 540,  label: 'Таємні двері Бібліотеки (в Академію)',  targetRoom: 'academy',        targetX: 380,  targetY: 1145, needKey: 'key_school_secret' },
    { id: 'sch_d_right',  x: 19040,      y: 1135, label: 'Далі праворуч: Музей України',          targetRoom: 'museum_ukraine', targetX: 340,  targetY: 1135, needKey: null }
  ];

  // ==========================================================================
  // НОВА ЛОКАЦІЯ №2: МЕГА-ЧАЧІ ПІРУЛІ — КРАЇНА РОЗВАГ (4 ЗОНИ = 9,600px)
  // ==========================================================================
  const CHACHI_ZONES = [
    'assets/characters/pixar/chachi_z1_ballpit.jpg',
    'assets/characters/pixar/chachi_z2_castle.jpg',
    'assets/characters/pixar/chachi_z3_arcade.jpg',
    'assets/characters/pixar/chachi_z4_stage.jpg'
  ];
  const CHACHI_BIOMES = [
    { x1: 0,    x2: 2400, name: '1/4 • Веселковий Вхід та Басейн Кульок' },
    { x1: 2400, x2: 4800, name: '2/4 • Батут-Замок та 2-й Поверх Форту' },
    { x1: 4800, x2: 7200, name: '3/4 • Зала Ігрових Автоматів і Призів' },
    { x1: 7200, x2: 9600, name: '4/4 • Святкова Сцена та Королівський Приз' }
  ];
  const CHACHI_PLATFORMS = [
    // 2-й поверх з подушками та гірляндами у chachi_z2_castle.jpg!
    { x1: 2400 + 160, x2: 2400 + 1390, y: 575, invisible: true },
    // Сам батут-замок працює як гігантський батут!
    { x1: 2400 + 360, x2: 2400 + 760,  y: 1060, isTrampoline: true, style: 'cushion' },
    { x1: 5620,       x2: 5740,        y: 1065, isTrampoline: true, style: 'cushion' }
  ];
  const CHACHI_STAIRS = [
    // Прямі діагональні сходи у chachi_z2_castle.jpg — вершина надійно всередині 2-го поверху!
    { id: 'ch_st_fort', points: [{ x: 2400 + 1930, y: 1135 }, { x: 2400 + 1290, y: 575 }] }
  ];
  const CHACHI_HAZARDS = [
    { id: 'chhz_1', type: 'juice', x: 1020, y: 1135, w: 96, cleanable: true, label: 'Витерти розлитий лимонад (+10 монет)' },
    { id: 'chhz_2', type: 'trash', x: 6180, y: 1135, w: 94, cleanable: true, label: 'Прибрати святкові стаканчики (+10 монет)' }
  ];
  const CHACHI_PROPS = [
    { id: 'cp_bln_1',  type: 'balloons', x: 620,  y: 940,  label: 'Веселкові кульки (лопнути за конфеті!)' },
    { id: 'cp_ball_1', type: 'ball',     x: 1380, y: 1135, label: 'Стрибучий м’ячик басейну' },
    { id: 'cp_gift_1', type: 'stargift', x: 2400 + 520, y: 575, label: 'Зірковий подарунок на 2-му поверсі' },
    { id: 'cp_bln_2',  type: 'balloons', x: 2400 + 1140, y: 480, label: 'Кульки біля форту' },
    { id: 'cp_vend_1', type: 'vending',  x: 5280, y: 1135, label: 'Автомат плюшевих призів!' },
    { id: 'cp_bell_1', type: 'bell',     x: 6580, y: 920,  label: 'Дзвінок джекпоту!' },
    { id: 'cp_fnt_1',  type: 'fountain', x: 7860, y: 1135, label: 'Фонтан мильних бульбашок' },
    { id: 'cp_ball_2', type: 'ball',     x: 8520, y: 1135, label: 'Великий ігровий м’яч' }
  ];
  const CHACHI_NPCS = [
    {
      id: 'ch_npc_1', name: 'Ніколь', role: 'Аніматорка Чачі Пірулі',
      sprite: 'assets/characters/char_pet_nicole.png',
      x: 540, y: 1135, patrolMin: 340, patrolMax: 780, speed: 70, facing: 1,
      questId: 'q_mchachi_1', needItem: 'rainbow_token', rewardItem: 'key_chachi_vip',
      rewardCoins: 45, rewardXp: 55,
      dialogBefore: 'Привіт у Чачі Пірулі! Я загубила свій Веселковий Жетон біля ігрових автоматів у Залі 3. Знайди його — і я подарую тобі VIP-Ключ від Святкової Ложі Сюрпризів!',
      dialogReady: 'Ура! Веселковий Жетон у тебе в Рюкзачку! Забирай VIP-Ключ Святкової Сцени і відмикай таємні двері на сцені в Залі 4!',
      dialogAfter: 'Супер! Тепер Святкова Ложа відкрита для тебе і Бруно!'
    },
    {
      id: 'ch_npc_2', name: 'Лео', role: 'Капітан Ігрового Форту',
      sprite: 'assets/characters/char_hotel_leo.png',
      x: 2400 + 820, y: 575, patrolMin: 2400 + 420, patrolMax: 2400 + 1220, speed: 62, facing: 1,
      questId: 'q_mchachi_2', isPuzzle: true, enSpeak: 'Bouncy Castle',
      puzzle: { q: 'Загадка Форту: На святі було 7 рожевих кульок і 8 блакитних. Скільки всього кульок?', options: ['15 кульок', '14 кульок', '16 кульок'], correct: 0 },
      rewardCoins: 50, rewardXp: 60,
      dialogBefore: 'Круто, ти на 2-му поверсі дерев’яного форту! Порахуй наші святкові кульки!',
      dialogAfter: 'Молодець! Попереду Зала Автоматів і Головний Приз!'
    },
    {
      id: 'ch_npc_3', name: 'Ніко', role: 'Майстер Солодкої Вати',
      sprite: 'assets/characters/char_cafe_nico.png',
      x: 8240, y: 1135, patrolMin: 7940, patrolMax: 8560, speed: 64, facing: -1,
      questId: 'q_mchachi_3', isPuzzle: true, enSpeak: 'Happy Birthday Party',
      puzzle: { q: 'Англійська Вечірка: Що означає веселий вигук «Happy Party»?', options: ['Весела Вечірка', 'Сумний дощ', 'Тихій ранок'], correct: 0 },
      rewardCoins: 75, rewardXp: 90,
      dialogBefore: 'Ти пройшла всі атракціони Чачі Пірулі! Розгадай фінальну загадку вечірки!',
      dialogAfter: 'Забирай супер-скарб із Золотої Скрині поруч!'
    }
  ];
  const CHACHI_STATIONS = [
    { id: 'ch_grand_chest', x: 9120, y: 1135, title: 'Золота Скриня Чачі Пірулі', prompt: 'Відкрити Святковий Скарб (+110 монет)', chestId: 'ch_megachachi', bonus: 110 }
  ];
  const CHACHI_SECRETS = [
    { id: 'mcch_1', x: 540,         y: 660, invisible: true, enWord: 'Rainbow Arch',  label: 'Веселкова арка (Rainbow Arch)',  coins: 30, xp: 25 },
    { id: 'mcch_2', x: 1620,        y: 880, invisible: true, enWord: 'Ball Pit Slide',label: 'Гірка у кульки (Slide)',         coins: 35, xp: 25 },
    { id: 'mcch_3', x: 2400 + 520,  y: 820, invisible: true, enWord: 'Bouncy Castle', label: 'Замок-батут (Bouncy Castle)',    coins: 40, xp: 30 },
    { id: 'mcch_tok', x: 5860,      y: 940, giveItem: 'rainbow_token', label: 'Веселковий Жетон (для Ніколь!)', coins: 30, xp: 25 }
  ];
  const CHACHI_DOORS = [
    { id: 'ch_d_left',   x: 150,  y: 1135, label: 'Далі ліворуч: Мега-Меркадона',           targetRoom: 'mercadona',  targetX: 16260, targetY: 1135, needKey: null },
    { id: 'ch_d_secret', x: 8880, y: 1135, label: 'VIP-Ложа Сюрпризів (у Бутік Скарбів)',   targetRoom: 'boutique',   targetX: 380,   targetY: 1250, needKey: 'key_chachi_vip', unlockRoomOnOpen: 'boutique' },
    { id: 'ch_d_right',  x: 9440, y: 1135, label: 'Далі праворуч: Мега-Пляж Гандії',        targetRoom: 'mega_beach', targetX: 340,   targetY: 1145, needKey: null }
  ];

  // ==========================================================================
  // НОВА ЛОКАЦІЯ №3: МЕГА-ПЛЯЖ ГАНДІЇ ТА БУХТА ПІРАТІВ (4 НОВІ МАЛЬОВАНІ ЗОНИ = 9,600px)
  // ==========================================================================
  const BEACH_ZONES = [
    'assets/characters/pixar/beach_z1_boardwalk.jpg',
    'assets/characters/pixar/beach_z2_lighthouse.jpg',
    'assets/characters/pixar/beach_z3_aquapark.jpg',
    'assets/characters/pixar/beach_z4_pirate_cove.jpg'
  ];
  const BEACH_BIOMES = [
    { x1: 0,    x2: 2400, name: '1/4 • Сонячна Набережна та Кіоск Морозива' },
    { x1: 2400, x2: 4800, name: '2/4 • Маяк Гандії та 2-й Поверх Оглядового Пірсу' },
    { x1: 4800, x2: 7200, name: '3/4 • Середземноморський Аквапарк і Гірки' },
    { x1: 7200, x2: 9600, name: '4/4 • Бухта Піратів, Корабель і Печера Скарбів' }
  ];
  const BEACH_PLATFORMS = [
    // 2-й поверх оглядового балкона Маяка у beach_z2_lighthouse.jpg (Зона 2)!
    { x1: 2400 + 165, x2: 2400 + 1195, y: 547, invisible: true },
    { x1: 3120, x2: 3240, y: 1070, isTrampoline: true, style: 'mushroom' },
    { x1: 5820, x2: 5940, y: 1070, isTrampoline: true, style: 'cushion' }
  ];
  const BEACH_STAIRS = [
    // Точні прямі діагональні сходи вгору-вліво у beach_z2_lighthouse.jpg — вершина всередині оглядового балкона!
    { id: 'mb_st_lh', points: [{ x: 2400 + 1895, y: 1145 }, { x: 2400 + 1110, y: 547 }] }
  ];
  const BEACH_HAZARDS = [
    { id: 'bhz_1', type: 'trash',   x: 2920, y: 1145, w: 94,  cleanable: true, label: 'Прибрати пляж від пластику (+10 монет)' },
    { id: 'bhz_2', type: 'oranges', x: 5280, y: 1145, w: 105, cleanable: true, label: 'Зібрати розсипані фрукти біля басейну (+10 монет)' },
    { id: 'bhz_3', type: 'juice',   x: 7940, y: 1145, w: 96,  cleanable: true, label: 'Витерти коктейль на причалі (+10 монет)' }
  ];
  const BEACH_PROPS = [
    { id: 'bp_ball_1', type: 'ball',     x: 1080, y: 1145, label: 'Пляжний м’яч!' },
    { id: 'bp_bell_1', type: 'bell',     x: 2400 + 480, y: 410, label: 'Дзвін Маяка Гандії!' },
    { id: 'bp_fnt_1',  type: 'fountain', x: 3560, y: 1145, label: 'Освіжаючий пляжний фонтан' },
    { id: 'bp_vend_1', type: 'vending',  x: 4220, y: 1145, label: 'Автомат літніх сюрпризів' },
    { id: 'bp_bln_1',  type: 'balloons', x: 6320, y: 950,  label: 'Повітряні кульки аквапарку' },
    { id: 'bp_gift_1', type: 'stargift', x: 8420, y: 1145, label: 'Морська зірка-подарунок' }
  ];
  const BEACH_NPCS = [
    {
      id: 'mb_npc_1', name: 'Лукас', role: 'Доглядач Маяка',
      sprite: 'assets/characters/char_beach_lucas.png',
      x: 840, y: 1145, patrolMin: 620, patrolMax: 1080, speed: 66, facing: 1,
      questId: 'q_mbeach_1', isPuzzle: true, enSpeak: 'Sunny Beach and Sea',
      puzzle: { q: 'Морська Англійська: Як перекладається «Sunny Beach and Blue Sea»?', options: ['Сонячний Пляж і Блакитне Море', 'Темний Ліс і Гори', 'Зимовий Сніг і Лід'], correct: 0 },
      rewardCoins: 45, rewardXp: 55,
      dialogBefore: 'Привіт на Мега-Пляжі Гандії! Піднімися на Маяк, пограй у пляжний м’яч із Бруно і прогуляйся аж до причалу яхт! Готова до морської загадки?',
      dialogAfter: 'Супер! Йди далі вздовж узбережжя до Пляжного Кафе та Аквапарку!'
    },
    {
      id: 'mb_npc_2', name: 'Пекар Пепе', role: 'Капітан Яхти',
      sprite: 'assets/characters/char_market_pepe.png',
      x: 8680, y: 1145, patrolMin: 8380, patrolMax: 8960, speed: 60, facing: -1,
      questId: 'q_mbeach_2', isPuzzle: true, enSpeak: 'White Yacht and Dolphins',
      puzzle: { q: 'Іспанська на Яхті: Як іспанською називається «Море»?', options: ['El Mar (Ель Мар)', 'La Casa', 'El Gato'], correct: 0 },
      rewardCoins: 80, rewardXp: 95,
      dialogBefore: 'Вітаю на причалі Білосніжної Яхти! Відгадай іспанське слово за Скарб Піратів!',
      dialogAfter: 'Молодець, капітане Даніко! Відкривай Піратську Скриню поруч!'
    }
  ];
  const BEACH_STATIONS = [
    { id: 'mb_grand_chest', x: 9180, y: 1145, title: 'Піратська Скриня Яхти', prompt: 'Відкрити Морський Скарб (+110 монет)', chestId: 'ch_megabeach', bonus: 110 }
  ];
  const BEACH_SECRETS = [
    { id: 'mb_h1', x: 2040, y: 1020, invisible: true, enWord: 'Palm Treasure', label: 'Скарб під пальмою',   coins: 35, xp: 25 },
    { id: 'mb_h2', x: 3820, y: 880,  invisible: true, enWord: 'Ice Cream',     label: 'Морозиво в кафе',     coins: 35, xp: 30 },
    { id: 'mb_h3', x: 6140, y: 860,  invisible: true, enWord: 'Water Slide',   label: 'Водна гірка (Slide)', coins: 40, xp: 35 },
    { id: 'mb_h4', x: 8120, y: 880,  invisible: true, enWord: 'Captain Hat',   label: 'Капітанська шапка',   coins: 45, xp: 35 }
  ];
  const BEACH_DOORS = [
    { id: 'mb_d_left',  x: 150,  y: 1145, label: 'Повернутися в Чачі Пірулі', targetRoom: 'mega_chachi',   targetX: 9000, targetY: 1135, needKey: null },
    { id: 'mb_d_right', x: 9440, y: 1145, label: 'Вирушити в Ла Віталь / Валенсію', targetRoom: 'mega_valencia', targetX: 320, targetY: 1145, needKey: null }
  ];

  // ==========================================================================
  // НОВА ЛОКАЦІЯ №4: МЕГА-ТЦ ЛА ВІТАЛЬ ТА ВАЛЕНСІЯ (4 ЗОНИ = 9,600px)
  // ==========================================================================
  const VAL_ZONES = [
    'assets/characters/pixar/valencia_z1_mall.jpg',
    'assets/characters/pixar/valencia_z2_art_plaza.jpg',
    'assets/characters/pixar/spirit_room4_hotel.jpg',
    'assets/characters/pixar/spirit_room6_boutique.jpg'
  ];
  const VAL_BIOMES = [
    { x1: 0,    x2: 2400, name: '1/4 • Скляний Атріум ТЦ Ла Віталь' },
    { x1: 2400, x2: 4800, name: '2/4 • Місто Мистецтв і Наук Валенсії' },
    { x1: 4800, x2: 7200, name: '3/4 • Гранд-Готель Валенсії з Басейном' },
    { x1: 7200, x2: 9600, name: '4/4 • Модний Палац та Кришталеве Горище' }
  ];
  const VAL_PLATFORMS = [
    // 2-й поверх басейну у spirit_room4_hotel.jpg (Зона 3)
    { x1: 4800 + 100, x2: 4800 + 2320, y: 555, invisible: true },
    // 2-й поверх кришталевого горища у spirit_room6_boutique.jpg (Зона 4)
    { x1: 7200 + 110, x2: 7200 + 2290, y: 690, invisible: true },
    { x1: 1580, x2: 1700, y: 1070, isTrampoline: true, style: 'cushion' }
  ];
  const VAL_STAIRS = [
    { id: 'mv_st_hot', points: [{ x: 4800 + 1745, y: 1145 }, { x: 4800 + 1065, y: 555 }] },
    { id: 'mv_st_btq', points: [{ x: 7200 + 985,  y: 1145 }, { x: 7200 + 1470, y: 690 }] }
  ];
  const VAL_HAZARDS = [
    { id: 'vhz_1', type: 'boxes', x: 3120, y: 1145, w: 110, cleanable: true, label: 'Скласти коробки іграшок (+10 монет)' },
    { id: 'vhz_2', type: 'juice', x: 5640, y: 1145, w: 96,  cleanable: true, label: 'Витерти смузі в готелі (+10 монет)' }
  ];
  const VAL_PROPS = [
    { id: 'vp_fnt_1',  type: 'fountain', x: 1180, y: 1145, label: 'Центральний фонтан Ла Віталь' },
    { id: 'vp_bln_1',  type: 'balloons', x: 2040, y: 940,  label: 'Святкові кульки атріуму' },
    { id: 'vp_vend_1', type: 'vending',  x: 3680, y: 1145, label: 'Автомат іграшок-сюрпризів!' },
    { id: 'vp_ball_1', type: 'ball',     x: 4220, y: 1145, label: 'Стрибучий м’яч магазину іграшок' },
    { id: 'vp_gift_1', type: 'stargift', x: 4800 + 1960, y: 555, label: 'VIP-подарунок біля басейну на даху' },
    { id: 'vp_bell_1', type: 'bell',     x: 7200 + 620,  y: 920, label: 'Дзвіночок Бутіка Валенсії' },
    { id: 'vp_fnt_2',  type: 'fountain', x: 7200 + 2020, y: 690, label: 'Кришталеве джерело горища' }
  ];
  const VAL_NPCS = [
    {
      id: 'mv_npc_1', name: 'Хлоя', role: 'Гід ТЦ Ла Віталь',
      sprite: 'assets/characters/char_mall_chloe.png',
      x: 640, y: 1145, patrolMin: 420, patrolMax: 880, speed: 65, facing: 1,
      questId: 'q_mval_1', isPuzzle: true, enSpeak: 'Shopping Mall and Toys',
      puzzle: { q: 'English Shopping: Як англійською перекладається «Магазин Іграшок»?', options: ['Toy Store (Той Стор)', 'Green Park', 'Blue Ocean'], correct: 0 },
      rewardCoins: 50, rewardXp: 65,
      dialogBefore: 'Ласкаво просимо у величезний ТЦ Ла Віталь та Валенсію! Тут є фонтан, Королівство Іграшок, готель із басейном на даху і Зоряне Горище! Готова до загадки?',
      dialogAfter: 'Супер! Заходь у Королівство Іграшок праворуч!'
    },
    {
      id: 'mv_npc_2', name: 'Бармен Ніко', role: 'Готель Валенсії',
      sprite: 'assets/characters/char_cafe_nico.png',
      x: 4800 + 1120, y: 1145, patrolMin: 4800 + 820, patrolMax: 4800 + 1380, speed: 62, facing: -1,
      questId: 'q_mval_2', isPuzzle: true, enSpeak: 'Swimming Pool',
      puzzle: { q: 'Англійська на Відпочинку: Як англійською називається «Басейн» на даху готелю?', options: ['Swimming Pool', 'School Desk', 'Red Bus'], correct: 0 },
      rewardCoins: 60, rewardXp: 75,
      dialogBefore: 'Піднімайся парадними сходами на дах до басейну! А спочатку відгадай, як буде «Басейн» англійською!',
      dialogAfter: 'Клас! Далі праворуч — Королівський Бутік і Кришталеве Горище Скарбів!'
    }
  ];
  const VAL_STATIONS = [
    { id: 'mv_wardrobe',    x: 7200 + 1350, y: 1145, title: 'Примірочна Валенсії', prompt: 'Відкрити весь Гардероб (56 образів)', action: 'wardrobe' },
    { id: 'mv_grand_chest', x: 9060,        y: 1145, title: 'Королівський Скарб Валенсії', prompt: 'Відкрити Гранд-Скарб (+150 монет)', chestId: 'ch_megavalencia', bonus: 150 }
  ];
  const VAL_SECRETS = [
    { id: 'mv_h1', x: 1180,        y: 860, invisible: true, enWord: 'Fountain Wish', label: 'Монетка в атріумі',        coins: 35, xp: 30 },
    { id: 'mv_h2', x: 3420,        y: 840, invisible: true, enWord: 'Teddy Bear',    label: 'Плюшевий ведмедик',        coins: 40, xp: 35 },
    { id: 'mv_h3', x: 4800 + 760,  y: 440, invisible: true, enWord: 'Water Slide',   label: 'Гірка басейну на даху',    coins: 45, xp: 35 },
    { id: 'mv_h4', x: 7200 + 2020, y: 560, invisible: true, enWord: 'Magic Mirror',  label: 'Чарівне дзеркало горища',  coins: 55, xp: 45 }
  ];
  const VAL_DOORS = [
    { id: 'mv_d_left',  x: 150,  y: 1145, label: 'Далі ліворуч: Мега-Пляж Гандії', targetRoom: 'mega_beach',  targetX: 9080, targetY: 1145, needKey: null },
    { id: 'mv_d_right', x: 9440, y: 1145, label: 'Далі праворуч: Мега-Школа',      targetRoom: 'mega_school', targetX: 340,  targetY: 1135, needKey: null }
  ];

  // ==========================================================================
  // НОВА ЛОКАЦІЯ №5: МУЗЕЙ УКРАЇНИ (3 ВЕЛИЧНІ МАЛЬОВАНІ ЗАЛИ = 7,200px!)
  // Традиції, символи, вишиванка, писанки, бандура, Тарас Шевченко, Леся Українка,
  // козацька чайка й булава, Котигорошко, Мавка, Карпати та Петриківка!
  // ==========================================================================
  const UA_ZONES = [
    'assets/characters/pixar/ukraine_z1_traditions.jpg',
    'assets/characters/pixar/ukraine_z2_heroes.jpg',
    'assets/characters/pixar/ukraine_z3_carpathians.jpg'
  ];
  const UA_BIOMES = [
    { x1: 0,    x2: 2400, name: '1/3 • Музей України: Зала Традицій та Символів' },
    { x1: 2400, x2: 4800, name: '2/3 • Музей України: Герої, Козаки та Казки' },
    { x1: 4800, x2: 7200, name: '3/3 • Музей України: Карпати та Петриківка' }
  ];
  const UA_NPCS = [
    {
      id: 'ua_npc_1', name: 'Пані Олена', role: 'Екскурсовод Музею України',
      sprite: 'assets/characters/char_park_sofia.png',
      x: 560, y: 1135, patrolMin: 380, patrolMax: 740, speed: 58, facing: 1,
      questId: 'q_mua_1', needItem: 'golden_wheat', rewardItem: 'key_ukraine_vault',
      rewardCoins: 50, rewardXp: 60,
      dialogBefore: 'Вітаю у Музеї України, Даніко! У Залі Карпат (Зала 3, біля Петриківської печі) захований Золотий Колосок Пшениці. Знайди його для нашої вітрини — і я вручу тобі Ключ Скарбниці України від таємного порталу Карпат!',
      dialogReady: 'Яка ти молодець! Золотий Колосок сяє у твоєму Рюкзачку! Тримай Ключ Скарбниці України — тепер відмикай таємний портал у Залі Карпат!',
      dialogAfter: 'Славна робота! Обов’язково натисни на Тризуб, Бандуру, Шевченка, Мавку та Карпатську Трембіту!'
    },
    {
      id: 'ua_npc_2', name: 'Козак Матео', role: 'Хранитель Історії',
      sprite: 'assets/characters/char_school_mateo.png',
      x: 3320, y: 1135, patrolMin: 3060, patrolMax: 3580, speed: 56, facing: -1,
      questId: 'q_mua_2', isPuzzle: true, enSpeak: 'Cossacks and Kyiv',
      puzzle: { q: 'Історія Козаків: Як називався швидкий дерев’яний човен запорізьких козаків у вітрині поруч?', options: ['Чайка', 'Гондола', 'Фрегат'], correct: 0 },
      rewardCoins: 55, rewardXp: 70,
      dialogBefore: 'Здоровенькі були! У цій залі зібрані портрети видатних українців і герої народних казок. Знаєш, як звався знаменитий козацький човен?',
      dialogAfter: 'Славна відповідь! Далі праворуч — затишна Зала Карпат, Петриківської печі та Золотої Скрині!'
    },
    {
      id: 'ua_npc_3', name: 'Тарасик', role: 'Юний дослідник Карпат',
      sprite: 'assets/characters/friends/friend_11.png',
      x: 5620, y: 1135, patrolMin: 5380, patrolMax: 5920, speed: 60, facing: -1,
      questId: 'q_mua_3', isPuzzle: true, enSpeak: 'Carpathian Mountains',
      puzzle: { q: 'Карпатська загадка: Як називається найвища гора українських Карпат?', options: ['Говерла', 'Еверест', 'Олімп'], correct: 0 },
      rewardCoins: 45, rewardXp: 55,
      dialogBefore: 'Привіт у Карпатській залі! Поглянь на петриківську піч і трембіту! А ти знаєш назву найвищої гори України?',
      dialogAfter: 'Молодець! Говерла — справжня вершина України!'
    }
  ];
  const UA_PROPS = [
    { id: 'ua_bell_1', type: 'bell',     x: 1180, y: 900,  label: 'Музейний дзвіночок традицій' },
    { id: 'ua_bln_1',  type: 'balloons', x: 2740, y: 920,  label: 'Святкові кульки Зали Героїв' },
    { id: 'ua_gift_1', type: 'stargift', x: 4380, y: 1135, label: 'Козацький сюрприз-подарунок' },
    { id: 'ua_bln_2',  type: 'balloons', x: 6020, y: 910,  label: 'Карпатські кульки свята' }
  ];
  const UA_HAZARDS = [
    { id: 'uahz_1', type: 'boxes', x: 4060, y: 1135, w: 98, cleanable: true, label: 'Прибрати музейні ящики після виставки (+10 монет)' }
  ];
  const UA_STATIONS = [
    { id: 'ua_grand_chest', x: 6740, y: 1135, title: 'Золота Скриня України', prompt: 'Відкрити Скарб Музею України (+130 монет)', chestId: 'ch_museum_ua', bonus: 130 }
  ];
  const UA_SECRETS = [
    { id: 'ua_sec_wheat', x: 5260, y: 980, giveItem: 'golden_wheat', label: 'Золотий Колосок Пшениці (для Пані Олени!)', coins: 30, xp: 25 }
  ];
  const UA_DOORS = [
    { id: 'ua_d_left',   x: 150,  y: 1135, label: 'Далі ліворуч: Мега-Школа (8 класів)',         targetRoom: 'mega_school', targetX: 18680, targetY: 1135, needKey: null },
    { id: 'ua_d_secret', x: 6420, y: 1135, label: 'Таємний Портал Карпат (у Гранд-Готель)',       targetRoom: 'hotel',       targetX: 380,   targetY: 1230, needKey: 'key_ukraine_vault', unlockRoomOnOpen: 'hotel' },
    { id: 'ua_d_right',  x: 7040, y: 1135, label: 'Далі праворуч: Мега-Парк Гандії',             targetRoom: 'petpark',     targetX: 340,   targetY: 1120, needKey: null }
  ];

  // Експортуємо всі мега-локації!
  window.MEGA_SCHOOL_DATA = {
    WORLD_W: 19200, GROUND_Y: 1135, BIOMES: SCHOOL_BIOMES, PLATFORMS: SCHOOL_PLATFORMS,
    STAIR_PATHS: SCHOOL_STAIRS, HAZARDS: SCHOOL_HAZARDS, LEVERS: [], MOVING_NPCS: SCHOOL_NPCS,
    SECRETS: SCHOOL_SECRETS, STATIONS: SCHOOL_STATIONS, DOORS: SCHOOL_DOORS, INTERACT_PROPS: SCHOOL_PROPS,
    getBiomeAt: (x) => SCHOOL_BIOMES.find(b => x >= b.x1 && x < b.x2) || SCHOOL_BIOMES[SCHOOL_BIOMES.length - 1],
    renderWorld: makeMegaRenderer(SCHOOL_ZONES, 'indoor', SCHOOL_PLATFORMS, SCHOOL_HAZARDS, SCHOOL_STATIONS, 1135)
  };

  window.MUSEUM_UKRAINE_DATA = {
    WORLD_W: 7200, GROUND_Y: 1135, BIOMES: UA_BIOMES, PLATFORMS: [],
    STAIR_PATHS: [], HAZARDS: UA_HAZARDS, LEVERS: [], MOVING_NPCS: UA_NPCS,
    SECRETS: UA_SECRETS, STATIONS: UA_STATIONS, DOORS: UA_DOORS, INTERACT_PROPS: UA_PROPS,
    getBiomeAt: (x) => UA_BIOMES.find(b => x >= b.x1 && x < b.x2) || UA_BIOMES[UA_BIOMES.length - 1],
    renderWorld: makeMegaRenderer(UA_ZONES, 'indoor', [], UA_HAZARDS, UA_STATIONS, 1135)
  };

  window.MEGA_CHACHI_DATA = {
    WORLD_W: 9600, GROUND_Y: 1135, BIOMES: CHACHI_BIOMES, PLATFORMS: CHACHI_PLATFORMS,
    STAIR_PATHS: CHACHI_STAIRS, HAZARDS: CHACHI_HAZARDS, LEVERS: [], MOVING_NPCS: CHACHI_NPCS,
    SECRETS: CHACHI_SECRETS, STATIONS: CHACHI_STATIONS, DOORS: CHACHI_DOORS, INTERACT_PROPS: CHACHI_PROPS,
    getBiomeAt: (x) => CHACHI_BIOMES.find(b => x >= b.x1 && x < b.x2) || CHACHI_BIOMES[CHACHI_BIOMES.length - 1],
    renderWorld: makeMegaRenderer(CHACHI_ZONES, 'indoor', CHACHI_PLATFORMS, CHACHI_HAZARDS, CHACHI_STATIONS, 1135)
  };

  window.MEGA_BEACH_DATA = {
    WORLD_W: 9600, GROUND_Y: 1145, BIOMES: BEACH_BIOMES, PLATFORMS: BEACH_PLATFORMS,
    STAIR_PATHS: BEACH_STAIRS, HAZARDS: BEACH_HAZARDS, LEVERS: [], MOVING_NPCS: BEACH_NPCS,
    SECRETS: BEACH_SECRETS, STATIONS: BEACH_STATIONS, DOORS: BEACH_DOORS, INTERACT_PROPS: BEACH_PROPS,
    getBiomeAt: (x) => BEACH_BIOMES.find(b => x >= b.x1 && x < b.x2) || BEACH_BIOMES[BEACH_BIOMES.length - 1],
    renderWorld: makeMegaRenderer(BEACH_ZONES, 'beach', BEACH_PLATFORMS, BEACH_HAZARDS, BEACH_STATIONS, 1145)
  };

  window.MEGA_VALENCIA_DATA = {
    WORLD_W: 9600, GROUND_Y: 1145, BIOMES: VAL_BIOMES, PLATFORMS: VAL_PLATFORMS,
    STAIR_PATHS: VAL_STAIRS, HAZARDS: VAL_HAZARDS, LEVERS: [], MOVING_NPCS: VAL_NPCS,
    SECRETS: VAL_SECRETS, STATIONS: VAL_STATIONS, DOORS: VAL_DOORS, INTERACT_PROPS: VAL_PROPS,
    getBiomeAt: (x) => VAL_BIOMES.find(b => x >= b.x1 && x < b.x2) || VAL_BIOMES[VAL_BIOMES.length - 1],
    renderWorld: makeMegaRenderer(VAL_ZONES, 'indoor', VAL_PLATFORMS, VAL_HAZARDS, VAL_STATIONS, 1145)
  };
})();
