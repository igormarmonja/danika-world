// ============================================================================
// DANIKA & BRUNO: SPIRITFARER 2D ADVENTURE ENGINE (v20261120_5)
// Справжня багаторівнева 2D-гра: двоповерхові cutaway-світи, точні сходи,
// живі герої (NPC) з сюжетними діалогами, реальні двері та замки з ключами,
// інвентар знайдених предметів, невидимі схованки, 8-кадрова ходьба Даніки і Бруно,
// Canvas-карта з ходьбою по доріжках та легкий прозорий інтерфейс (0 емоджі).
// ============================================================================

(function () {
  const SAVE_KEY = 'danika_spirit_world_v10';
  const ASSET_VER = '20261217_1';
  const WORLD_H = 1350;

  class DanikaSpiritWorld2D {
    constructor() {
      this.isOpen = false;
      this.isInitialized = false;
      this.canvas = null;
      this.ctx = null;
      this.animFrameId = null;
      this.lastTime = 0;

      this.WORLD_W = 2400;
      this.WORLD_H = WORLD_H;

      this.locations = window.SPIRIT_LOCATIONS || {};
      this.itemsCatalog = window.SPIRIT_ITEMS || {};
      this.mapEdges = window.SPIRIT_MAP_EDGES || [];
      this.questDefs = window.getSpiritQuests ? window.getSpiritQuests() : [];
      this.wardrobeCatalog = window.getSpiritWardrobe ? window.getSpiritWardrobe() : { danika: [], bruno: [], pets: [] };

      this.progress = this.loadProgress();
      this.currentRoom = this.locations[this.progress.lastRoom] ? this.progress.lastRoom : 'villa';

      this.camera = { x: 0, y: 0, zoomMode: 'follow' };

      this.player = {
        x: 920, y: 1135, vx: 0, vy: 0, facing: 1, onGround: true,
        jumpsLeft: 2, coyoteTimer: 0,
        walkTimer: 0, actionTimer: 0,
        outfitId: this.progress.activeOutfit || 'gandia_polo',
        stairClimb: null, navTarget: null
      };
      this.shake = { mag: 0, timer: 0 };
      this.coinCombo = { count: 0, timer: 0 };

      this.bruno = {
        x: 780, y: 1135, facing: 1,
        skinId: this.progress.activeBrunoSkin || 'custom_bruno',
        walkTimer: 0, isMoving: false, flipTimer: 0,
        barkBubbleTimer: 0, barkText: 'Гав-гав!'
      };

      this.companionPets = [];
      this.droppedCoins = [];
      this.particles = [];
      this.floatingTexts = [];
      this.keys = {};
      this.joyVec = { x: 0, y: 0 };

      this.bgImages = {};
      this.npcSprites = {};
      this.sprites = {};
      this.dataUrls = {};
      this.danikaWalkFrames = [];
      this.brunoWalkFrames = [];

      this.nearestStation = null;
      this.nearStairInfo = null;
      this.nearSecret = null;
      this.nearNpc = null;
      this.nearDoor = null;
      this.nearHazard = null;
      this.nearLever = null;
      this.nearProp = null;
      this.nearPuzzle = null;
      this.activeProps = [];
      this.heldBall = null;
      this.hoopSwishTimer = 0;
      this.basketsScored = 0;
      this.hurtCooldown = 0;
      this.edgeTransitionCooldown = 0;
      this.dustTimer = 0;
      this.roomFade = { alpha: 0, phase: 'idle', title: '', onMid: null };

      this.atlasMode = false;
      this.atlasWalk = null;
      this.atlasSelectedLocked = null;
      this.atlasBgImg = null;
      this.activeDialogNpc = null;

      this.challenges = [
        { q: 'Рецепт Шефа: 6 полуничок + 4 вишеньки. Скільки всього ягідок?', options: ['10 ягідок', '9 ягідок', '11 ягідок'], correct: 0 },
        { q: 'Іспанська в Гандії: Як сказати «Море і Сонце»?', options: ['Mar y Sol', 'Perro y Gato', 'Casa Azul'], correct: 0 },
        { q: 'Лабораторія: Який колір вийде, якщо змішати Синій і Жовтий?', options: ['Червоний', 'Зелений', 'Фіолетовий'], correct: 1 },
        { q: 'У Бруно 4 лапки, і у Кошеняти 4 лапки. Скільки лапок разом?', options: ['6 лапок', '8 лапок', '10 лапок'], correct: 1 },
        { q: 'Англійська: Як перекладається «Lighthouse»?', options: ['Маяк', 'Корабель', 'Морозиво'], correct: 0 },
        { q: 'Швидка математика: Скільки буде 14 - 6?', options: ['7', '8', '9'], correct: 1 }
      ];
      this.challengeIdx = 0;

      (this.progress.rescuedPets || []).forEach((pid, idx) => {
        const spec = this.wardrobeCatalog.pets.find(p => p.id === pid);
        if (spec) this.companionPets.push({ id: spec.id, title: spec.title, x: 680 - idx * 90, y: 1135, facing: 1, hopPhase: idx });
      });
    }

    loadProgress() {
      const defaults = {
        coins: 0,
        xp: 0,
        level: 1,
        unlockedRooms: ['mega_school', 'museum_ukraine', 'villa', 'mega_pokemon'],
        unlockedOutfits: ['gandia_polo'],
        unlockedBrunoSkins: ['custom_bruno'],
        completedQuests: [],
        openedChests: {},
        openedDoors: {},
        foundSecrets: {},
        clearedHazards: {},
        pulledLevers: {},
        inventory: [],
        rescuedPets: [],
        activeOutfit: 'gandia_polo',
        activeBrunoSkin: 'custom_bruno',
        lastRoom: 'mega_school'
      };
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          const merged = Object.assign({}, defaults, parsed);
          defaults.unlockedRooms.forEach(r => { if (!merged.unlockedRooms.includes(r)) merged.unlockedRooms.push(r); });
          if (!Array.isArray(merged.inventory)) merged.inventory = [];
          if (!merged.openedDoors) merged.openedDoors = {};
          return merged;
        }
      } catch (e) {}
      return defaults;
    }

    saveProgress() {
      try {
        this.progress.lastRoom = this.currentRoom;
        this.progress.activeOutfit = this.player.outfitId;
        this.progress.activeBrunoSkin = this.bruno.skinId;
        localStorage.setItem(SAVE_KEY, JSON.stringify(this.progress));
      } catch (e) {}
    }

    getLevel() {
      return Math.floor((this.progress.xp || 0) / 100) + 1;
    }

    hasItem(itemId) {
      return Array.isArray(this.progress.inventory) && this.progress.inventory.includes(itemId);
    }

    addItem(itemId) {
      if (!itemId || this.hasItem(itemId)) return;
      this.progress.inventory.push(itemId);
      this.saveProgress();
      this.renderInventoryBar();
    }

    // ------------------------------------------------------------------------
    // ІНТЕРФЕЙС (ЛЕГКИЙ ПРОЗОРИЙ ГРАДІЄНТ, 100% SVG-ІКОНКИ, 0 ЕМОДЖІ!)
    // ------------------------------------------------------------------------
    icon(name, size = 16) {
      const svg = (window.SPIRIT_ICONS && window.SPIRIT_ICONS[name]) || '';
      return `<span class="sp-ico" style="width:${size}px;height:${size}px;">${svg}</span>`;
    }

    open() {
      if (this.isOpen) return;
      this.isOpen = true;
      this.createInterfaceDOM();
      if (!this.isInitialized) this.initCanvasWorld();
      this.syncHUD();
      this.renderInventoryBar();
      this.updateQuestBanner();
      this.onResize();
      this.startLoop();
    }

    close() {
      this.isOpen = false;
      if (this.animFrameId) { cancelAnimationFrame(this.animFrameId); this.animFrameId = null; }
      const el = document.getElementById('danika-world-stage');
      if (el) el.style.display = 'none';
      if (window.location.pathname.endsWith('3d.html')) window.location.href = 'index.html?v=' + ASSET_VER;
    }

    createInterfaceDOM() {
      let wrap = document.getElementById('danika-world-stage');
      if (wrap) { wrap.style.display = 'block'; return; }
      wrap = document.createElement('div');
      wrap.id = 'danika-world-stage';
      wrap.innerHTML = `
        <style>
          html, body {
            margin: 0; padding: 0; width: 100%; height: 100%;
            overflow: hidden; overscroll-behavior: none;
            touch-action: manipulation;
            -webkit-text-size-adjust: 100%;
            -webkit-touch-callout: none;
          }
          #danika-world-stage, #danika-world-stage * {
            -webkit-tap-highlight-color: transparent;
            -webkit-touch-callout: none;
            box-sizing: border-box;
            outline: none;
          }
          #danika-world-stage {
            position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; height: 100dvh;
            z-index: 99999; background: #0b1220;
            overflow: hidden; overscroll-behavior: none;
            touch-action: none;
            user-select: none; -webkit-user-select: none;
            font-family: 'Nunito', -apple-system, BlinkMacSystemFont, sans-serif;
          }
          #danika-world-stage button, #danika-world-stage a, #danika-world-stage input {
            touch-action: manipulation;
          }
          #spirit-2d-canvas { display: block; width: 100%; height: 100%; touch-action: none; cursor: default; -webkit-tap-highlight-color: transparent; }
          .sp-ico { display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
          .sp-ico svg { width: 100%; height: 100%; display: block; }

          .sp-top-stack {
            position: absolute; top: 0; left: 0; right: 0;
            padding: max(8px, env(safe-area-inset-top)) max(10px, env(safe-area-inset-right)) 10px max(10px, env(safe-area-inset-left));
            background: linear-gradient(180deg, rgba(11, 18, 32, 0.72) 0%, rgba(11, 18, 32, 0.18) 72%, rgba(11, 18, 32, 0) 100%);
            display: flex; flex-direction: column; gap: 6px;
            pointer-events: none; z-index: 20; touch-action: none;
          }
          .sp-hud-top {
            display: flex; justify-content: space-between; align-items: center; gap: 6px;
            width: 100%; max-width: 100%; overflow: hidden;
            pointer-events: none;
          }
          .sp-hud-row { display: flex; align-items: center; gap: 5px; flex-wrap: nowrap; pointer-events: auto; min-width: 0; }
          .sp-hud-left { flex: 1 1 auto; min-width: 0; overflow: hidden; }
          .sp-hud-actions { flex: 0 0 auto; flex-shrink: 0; }
          .sp-glass-pill {
            background: linear-gradient(90deg, rgba(15, 23, 42, 0.72) 0%, rgba(30, 41, 59, 0.56) 100%);
            backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.22); color: rgba(255, 255, 255, 0.96);
            padding: 6px 10px; border-radius: 13px; font-weight: 800; font-size: 0.79rem;
            display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0;
            text-shadow: 0 1px 3px rgba(0, 0, 0, 0.45);
            transition: background 0.16s, transform 0.12s;
            position: relative;
          }
          .sp-loc-pill { flex-shrink: 1; min-width: 0; overflow: hidden; }
          .sp-glass-btn { cursor: pointer; }
          .sp-glass-btn:hover { background: linear-gradient(90deg, rgba(56,189,248,0.28) 0%, rgba(30,41,59,0.72) 100%); }
          .sp-glass-btn:active { transform: scale(0.94); }
          .sp-glass-accent {
            background: linear-gradient(90deg, rgba(56, 189, 248, 0.34) 0%, rgba(14, 165, 233, 0.18) 100%);
            border-color: rgba(125, 211, 252, 0.45);
          }
          .sp-glass-gold {
            background: linear-gradient(135deg, rgba(202, 138, 4, 0.48), rgba(217, 119, 6, 0.24));
            border-color: rgba(250, 204, 21, 0.62);
          }
          #sp-room-title {
            max-width: 220px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; display: block; min-width: 0;
          }
          .sp-badge {
            min-width: 18px; height: 18px; padding: 0 5px; border-radius: 99px;
            background: #f59e0b; color: #0b1220; font-size: 0.68rem; font-weight: 900;
            display: inline-flex; align-items: center; justify-content: center;
          }
          .sp-badge.empty { background: rgba(255,255,255,0.2); color: #e2e8f0; }

          #sp-menu-drawer {
            position: absolute;
            top: calc(max(8px, env(safe-area-inset-top)) + 46px);
            right: max(10px, env(safe-area-inset-right));
            width: min(290px, calc(100% - 20px));
            max-height: calc(100% - max(8px, env(safe-area-inset-top)) - 60px);
            overflow-y: auto; -webkit-overflow-scrolling: touch;
            background: linear-gradient(165deg, rgba(15, 23, 42, 0.97), rgba(30, 41, 59, 0.95));
            backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
            border: 1.5px solid rgba(125, 211, 252, 0.42); border-radius: 18px;
            padding: 11px; z-index: 50; display: none; flex-direction: column; gap: 7px;
            box-shadow: 0 20px 50px rgba(0,0,0,0.65); pointer-events: auto;
            touch-action: pan-y;
          }
          .sp-menu-stats {
            display: flex; justify-content: space-between; align-items: center; gap: 6px;
            padding: 7px 10px; border-radius: 11px; background: rgba(255,255,255,0.06);
            font-size: 0.74rem; font-weight: 800; color: #cbd5e1;
          }
          .sp-menu-item {
            display: flex; align-items: center; gap: 10px; width: 100%;
            background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.14);
            color: #f8fafc; padding: 10px 12px; border-radius: 12px;
            font-weight: 800; font-size: 0.84rem; cursor: pointer; text-align: left;
            transition: background 0.14s, transform 0.12s;
          }
          .sp-menu-item:hover { background: rgba(56, 189, 248, 0.22); border-color: rgba(125, 211, 252, 0.5); }
          .sp-menu-item:active { transform: scale(0.97); }
          .sp-menu-item.accent { background: rgba(56, 189, 248, 0.2); border-color: rgba(125, 211, 252, 0.48); color: #e0f2fe; }
          .sp-menu-item.danger { background: rgba(244, 63, 94, 0.16); border-color: rgba(251, 113, 133, 0.4); color: #fecdd3; }

          #sp-objective-bar {
            align-self: flex-start; pointer-events: auto;
            background: linear-gradient(90deg, rgba(15, 23, 42, 0.68) 0%, rgba(15, 23, 42, 0.22) 86%, rgba(15, 23, 42, 0) 100%);
            backdrop-filter: blur(6px); border-left: 2.5px solid #38bdf8;
            padding: 4px 16px 4px 9px; border-radius: 0 10px 10px 0;
            color: rgba(248, 250, 252, 0.92); font-size: 0.74rem; font-weight: 700;
            display: flex; align-items: center; gap: 6px;
            max-width: min(460px, 72vw); cursor: pointer;
          }

          /* Замінено на візуальний Рюкзачок із SVG-іконками — нижня текстова смужка прихована */
          #sp-inventory-bar { display: none !important; }

          /* Контекстні кнопки праворуч над керуванням */
          .sp-context-stack {
            position: absolute; bottom: 92px; right: 18px;
            display: flex; flex-direction: column; align-items: flex-end; gap: 7px;
            z-index: 25; pointer-events: auto;
          }
          .sp-ctx-pill {
            background: linear-gradient(135deg, rgba(15, 23, 42, 0.82), rgba(30, 41, 59, 0.62));
            backdrop-filter: blur(10px); border: 1.5px solid rgba(250, 204, 21, 0.7);
            color: #fef9c3; padding: 8px 15px; border-radius: 14px;
            font-weight: 800; font-size: 0.82rem; cursor: pointer;
            display: none; align-items: center; gap: 7px;
            box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
          }
          .sp-ctx-pill.stair { border-color: rgba(56, 189, 248, 0.75); color: #e0f2fe; }
          .sp-ctx-pill.secret { border-color: rgba(244, 114, 182, 0.85); color: #fce7f3; }
          .sp-ctx-pill.door { border-color: rgba(74, 222, 128, 0.8); color: #dcfce7; }
          .sp-ctx-pill.npc { border-color: rgba(192, 132, 252, 0.85); color: #f3e8ff; }
          .sp-ctx-pill.puzzle {
            background: linear-gradient(135deg, rgba(180, 83, 9, 0.88), rgba(217, 119, 6, 0.72));
            border-color: rgba(253, 224, 71, 0.9); color: #fef9c3;
          }

          /* Сюжетне діалогове вікно NPC внизу екрана */
          #sp-dialog-box {
            position: absolute; bottom: 86px; left: 50%; transform: translateX(-50%);
            width: min(620px, 90vw);
            background: linear-gradient(160deg, rgba(17, 24, 39, 0.94), rgba(30, 41, 59, 0.88));
            backdrop-filter: blur(14px); border: 1.5px solid rgba(192, 132, 252, 0.55);
            border-radius: 18px; padding: 14px 18px; color: #f8fafc;
            z-index: 45; display: none; box-shadow: 0 18px 45px rgba(0,0,0,0.55);
          }

          #sp-joystick-zone {
            position: absolute; bottom: 18px; left: 18px; width: 108px; height: 108px;
            border-radius: 50%; background: rgba(15, 23, 42, 0.3);
            border: 1.5px solid rgba(255, 255, 255, 0.32); backdrop-filter: blur(4px);
            z-index: 25; touch-action: none;
          }
          #sp-joystick-knob {
            position: absolute; top: 50%; left: 50%; width: 44px; height: 44px;
            margin-left: -22px; margin-top: -22px; border-radius: 50%;
            background: radial-gradient(circle at 32% 32%, rgba(255,255,255,0.92), rgba(203,213,225,0.72));
            pointer-events: none;
          }
          .sp-right-controls {
            position: absolute; bottom: 18px; right: 18px;
            display: flex; align-items: flex-end; gap: 9px; z-index: 25;
          }
          .sp-ctrl-circle {
            width: 56px; height: 56px; border-radius: 50%;
            background: linear-gradient(145deg, rgba(255,255,255,0.22), rgba(15,23,42,0.48));
            backdrop-filter: blur(8px); border: 1.5px solid rgba(255,255,255,0.42);
            color: #fff; font-weight: 800; font-size: 0.64rem;
            display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
            cursor: pointer;
          }
          .sp-ctrl-circle:active { transform: scale(0.92); }

          #sp-toast {
            position: absolute; top: 84px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, rgba(15,23,42,0.88), rgba(30,41,59,0.78));
            backdrop-filter: blur(10px); color: #fef08a; border: 1px solid rgba(253, 224, 71, 0.45);
            padding: 7px 16px; border-radius: 12px; font-weight: 800; font-size: 0.82rem;
            z-index: 40; display: none; text-align: center; pointer-events: none;
          }

          .sp-sheet-wrap {
            position: absolute; inset: 0; background: rgba(7, 11, 22, 0.66);
            backdrop-filter: blur(8px); z-index: 60; display: none;
            align-items: center; justify-content: center; padding: 14px;
          }
          .sp-sheet-card {
            background: linear-gradient(165deg, rgba(24, 32, 54, 0.94), rgba(12, 18, 32, 0.92));
            border: 1px solid rgba(255, 255, 255, 0.22); border-radius: 20px;
            max-width: 760px; width: 100%; max-height: 88vh; overflow-y: auto;
            padding: 18px; color: #f8fafc; box-shadow: 0 24px 60px rgba(0,0,0,0.65);
          }
          .sp-sheet-head {
            display: flex; justify-content: space-between; align-items: center;
            padding-bottom: 10px; border-bottom: 1px solid rgba(255,255,255,0.12);
          }
          .sp-sheet-title { margin: 0; font-size: 1.06rem; font-weight: 900; display: flex; align-items: center; gap: 8px; }
          .sp-close-x {
            background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.2);
            color: #fff; width: 32px; height: 32px; border-radius: 10px;
            display: flex; align-items: center; justify-content: center; cursor: pointer;
          }
          .sp-wardrobe-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 9px; margin-top: 10px; }
          .sp-w-item {
            background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14);
            border-radius: 14px; padding: 8px; text-align: center; cursor: pointer;
          }
          .sp-w-item.active { border-color: #38bdf8; background: rgba(56, 189, 248, 0.2); }
          .sp-w-item.locked { opacity: 0.7; }
          .sp-qlog-row {
            display: flex; justify-content: space-between; align-items: center; gap: 10px;
            background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
            border-radius: 12px; padding: 9px 12px; margin-top: 7px;
          }
          .sp-qlog-row.done { background: rgba(16, 185, 129, 0.16); border-color: rgba(52, 211, 153, 0.4); }
          .sp-quest-opt {
            display: block; width: 100%; padding: 11px 14px; margin: 7px 0;
            border-radius: 12px; border: 1px solid rgba(255,255,255,0.2);
            background: rgba(255,255,255,0.08); color: #fff;
            font-weight: 800; font-size: 0.94rem; cursor: pointer; text-align: left;
          }
          .sp-quest-opt:hover { background: rgba(56, 189, 248, 0.25); border-color: #38bdf8; }

          #sp-atlas-bar {
            position: absolute; bottom: 18px; left: 50%; transform: translateX(-50%);
            background: linear-gradient(90deg, rgba(15,23,42,0.88), rgba(30,41,59,0.78));
            backdrop-filter: blur(12px); border: 1px solid rgba(125,211,252,0.45);
            border-radius: 16px; padding: 9px 16px; color: #f8fafc;
            display: none; align-items: center; gap: 12px; z-index: 30;
            max-width: 92vw; font-size: 0.82rem; font-weight: 700;
          }

          @media (max-width: 1024px) {
            .sp-hud-actions .sp-glass-btn { min-width: 36px; height: 36px; padding: 0 8px; justify-content: center; }
            .sp-btn-lbl { display: none; }
            #sp-room-title { max-width: 145px; }
          }
          @media (max-width: 860px) {
            .sp-top-stack { padding: max(6px, env(safe-area-inset-top)) max(8px, env(safe-area-inset-right)) 6px max(8px, env(safe-area-inset-left)); }
            .sp-glass-pill { padding: 5px 8px; font-size: 0.73rem; border-radius: 11px; gap: 4px; }
            .sp-hud-actions .sp-glass-btn { min-width: 34px; height: 34px; padding: 0 7px; justify-content: center; }
            #sp-room-title { max-width: 105px; }
            #sp-objective-bar { display: none !important; }
            #sp-joystick-zone { width: 84px; height: 84px; bottom: max(12px, env(safe-area-inset-bottom)); left: max(12px, env(safe-area-inset-left)); }
            #sp-joystick-knob { width: 36px; height: 36px; margin-left: -18px; margin-top: -18px; }
            .sp-right-controls { bottom: max(12px, env(safe-area-inset-bottom)); right: max(12px, env(safe-area-inset-right)); gap: 7px; }
            .sp-ctrl-circle { width: 48px; height: 48px; font-size: 0.59rem; }
            .sp-context-stack { bottom: calc(max(12px, env(safe-area-inset-bottom)) + 60px); right: max(12px, env(safe-area-inset-right)); }
            .sp-ctx-pill { padding: 7px 12px; font-size: 0.77rem; border-radius: 12px; }
            #sp-toast { top: calc(max(6px, env(safe-area-inset-top)) + 44px); font-size: 0.76rem; padding: 6px 12px; max-width: 90vw; }
            #sp-dialog-box { bottom: calc(max(12px, env(safe-area-inset-bottom)) + 58px); padding: 12px 14px; }
            .sp-menu-item { padding: 8px 10px; font-size: 0.8rem; }
          }
          @media (max-width: 480px) {
            .sp-loc-pill { max-width: 92px; }
            #sp-room-title { max-width: 66px; }
            .sp-hud-row { gap: 4px; }
            .sp-glass-pill { padding: 5px 6px; font-size: 0.71rem; }
            .sp-hud-actions .sp-glass-btn { min-width: 32px; height: 32px; padding: 0 6px; }
          }
        </style>

        <canvas id="spirit-2d-canvas"></canvas>

        <div class="sp-top-stack">
          <div class="sp-hud-top">
            <div class="sp-hud-row sp-hud-left">
              <div class="sp-glass-pill sp-glass-accent sp-loc-pill" title="Поточна локація">
                ${this.icon('pin', 14)}<span id="sp-room-title">Школа</span>
              </div>
              <div class="sp-glass-pill" title="Монети Даніки">
                ${this.icon('coin', 14)}<b id="sp-coins-val">0</b>
              </div>
              <button class="sp-glass-pill sp-glass-btn sp-glass-gold" onclick="window.SPIRIT_REWARDS && window.SPIRIT_REWARDS.open('gifts')" title="Зірки Знань для Реальних Подарунків">
                ${this.icon('star', 14)}<b id="sp-stars-val">0</b>
              </button>
            </div>

            <div class="sp-hud-row sp-hud-actions">
              <button class="sp-glass-pill sp-glass-btn sp-glass-accent" onclick="window.roblox3D.toggleQuickMenu(false); window.roblox3D.toggleAtlasMap()" title="Карта Гандії">
                ${this.icon('map', 16)}<span class="sp-btn-lbl">Карта</span>
              </button>
              <button id="sp-bag-btn" class="sp-glass-pill sp-glass-btn" onclick="window.roblox3D.toggleQuickMenu(false); window.SPIRIT_LEARNING_HUB && window.SPIRIT_LEARNING_HUB.openBag()" title="Рюкзачок предметів і ключів">
                ${this.icon('bag', 16)}<span class="sp-btn-lbl">Рюкзак</span><span class="sp-badge empty" id="sp-bag-count">0</span>
              </button>
              <button class="sp-glass-pill sp-glass-btn sp-glass-gold" onclick="window.roblox3D.toggleQuickMenu(false); window.SPIRIT_REWARDS && window.SPIRIT_REWARDS.open('gifts')" title="Реальні Подарунки">
                ${this.icon('trophy', 16)}<span class="sp-btn-lbl">Подарунки</span>
              </button>
              <button class="sp-glass-pill sp-glass-btn" onclick="window.roblox3D.toggleQuickMenu()" title="Меню">
                ${this.icon('menu', 16)}<span class="sp-btn-lbl">Меню</span>
              </button>
            </div>
          </div>

          <div id="sp-objective-bar" onclick="window.roblox3D.openQuestLog()">
            ${this.icon('scroll', 14)}<span id="sp-quest-text">Досліджуй локації та знаходь ключі!</span>
          </div>
        </div>

        <div id="sp-menu-drawer">
          <div class="sp-menu-stats">
            <span>Рівень <b id="sp-lvl-val" style="color:#fde047;">1</b> • <b id="sp-xp-val" style="color:#7dd3fc;">0</b> XP</span>
            <span>Карта: <b id="sp-shards-val" style="color:#4ade80;">0/16</b></span>
          </div>
          <button class="sp-menu-item accent" onclick="window.roblox3D.toggleQuickMenu(false); window.SPIRIT_LEARNING_HUB && window.SPIRIT_LEARNING_HUB.open('english')">
            ${this.icon('book', 18)}<span>Щоденник Знань (EN / Загадки / Вірші)</span>
          </button>
          <button class="sp-menu-item" onclick="window.roblox3D.toggleQuickMenu(false); window.roblox3D.openWardrobeModal()">
            ${this.icon('hanger', 18)}<span>Гардероб Даніки та Бруно</span>
          </button>
          <button class="sp-menu-item" onclick="window.roblox3D.toggleQuickMenu(false); window.SPIRIT_POKEMON && window.SPIRIT_POKEMON.openPokedex()">
            ${this.icon('sparkle', 18)}<span>Покедекс (Мої Покемони)</span>
          </button>
          <button class="sp-menu-item" onclick="window.roblox3D.toggleQuickMenu(false); window.roblox3D.openQuestLog()">
            ${this.icon('scroll', 18)}<span>Журнал Завдань (<span id="sp-quests-count">0</span>)</span>
          </button>
          <button class="sp-menu-item" onclick="window.roblox3D.toggleQuickMenu(false); window.roblox3D.toggleCameraZoom()">
            ${this.icon('camera', 18)}<span>Перемкнути Камеру</span>
          </button>
          <button class="sp-menu-item danger" onclick="window.roblox3D.toggleQuickMenu(false); window.roblox3D.close()">
            ${this.icon('close', 18)}<span>Вийти в головне меню</span>
          </button>
        </div>

        <div id="sp-toast"></div>
        <div id="sp-inventory-bar"></div>

        <!-- Діалог із живим NPC -->
        <div id="sp-dialog-box">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
            <div style="font-weight:900; color:#e9d5ff; font-size:0.95rem;" id="sp-dialog-speaker">Пекар Пепе</div>
            <div style="display:flex; align-items:center; gap:6px;">
              <button class="sp-glass-pill sp-glass-btn sp-glass-gold" style="padding:4px 9px; font-size:0.73rem;" onclick="window.roblox3D.speakCurrentDialog()" title="Послухати репліку (коштує 20 монет)">
                ${this.icon('speaker', 14)}<span>Озвучити (−20)</span>
              </button>
              <button class="sp-close-x" style="width:26px;height:26px;" onclick="window.roblox3D.closeDialog()">${this.icon('close', 13)}</button>
            </div>
          </div>
          <div id="sp-dialog-text" style="font-size:0.88rem; line-height:1.45; color:#f1f5f9;"></div>
          <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:10px;" id="sp-dialog-actions"></div>
        </div>

        <div class="sp-context-stack">
          <button id="sp-puzzle-btn" class="sp-ctx-pill puzzle" onclick="window.roblox3D.openNearPuzzle()">
            ${this.icon('key', 16)}<span id="sp-puzzle-label">Розгадати головоломку</span>
          </button>
          <button id="sp-prop-btn" class="sp-ctx-pill" onclick="window.roblox3D.interactWithProp()">
            ${this.icon('sparkle', 16)}<span id="sp-prop-label">Погратися з предметом</span>
          </button>
          <button id="sp-lever-btn" class="sp-ctx-pill door" onclick="window.roblox3D.pullNearLever()">
            ${this.icon('key', 16)}<span id="sp-lever-label">Потягнути важіль</span>
          </button>
          <button id="sp-hazard-btn" class="sp-ctx-pill secret" onclick="window.roblox3D.cleanNearHazard()">
            ${this.icon('sparkle', 16)}<span id="sp-hazard-label">Прибрати пастку</span>
          </button>
          <button id="sp-npc-btn" class="sp-ctx-pill npc" onclick="window.roblox3D.talkToNearNpc()">
            ${this.icon('talk', 16)}<span id="sp-npc-label">Поговорити</span>
          </button>
          <button id="sp-door-btn" class="sp-ctx-pill door" onclick="window.roblox3D.useNearDoor()">
            ${this.icon('door', 16)}<span id="sp-door-label">Увійти у двері</span>
          </button>
          <button id="sp-secret-btn" class="sp-ctx-pill secret" onclick="window.roblox3D.collectNearSecret()">
            ${this.icon('sparkle', 16)}<span id="sp-secret-label">Оглянути схованку</span>
          </button>
          <button id="sp-stair-btn" class="sp-ctx-pill stair" onclick="window.roblox3D.startAutoStairClimb()">
            ${this.icon('stairs', 16)}<span id="sp-stair-label">Піднятися сходами</span>
          </button>
          <button id="sp-interact-btn" class="sp-ctx-pill" onclick="window.roblox3D.triggerNearestStation()">
            ${this.icon('hand', 16)}<span id="sp-interact-label">Взаємодіяти</span>
          </button>
        </div>

        <div id="sp-atlas-bar">
          <span id="sp-atlas-msg">Натисни на локацію — Даніка та Бруно підуть туди по доріжках карти!</span>
          <button id="sp-atlas-unlock-btn" class="sp-glass-pill sp-glass-btn sp-glass-accent" style="display:none;" onclick="window.roblox3D.confirmUnlockSelectedLocation()">Відкрити</button>
          <button class="sp-glass-pill sp-glass-btn" onclick="window.roblox3D.toggleAtlasMap(false)">Назад у світ</button>
        </div>

        <div id="sp-joystick-zone"><div id="sp-joystick-knob"></div></div>

        <div class="sp-right-controls" id="sp-right-controls">
          <button class="sp-ctrl-circle" onclick="window.roblox3D.commandBrunoTrick()">${this.icon('paw', 20)}<span>Бруно</span></button>
          <button class="sp-ctrl-circle" onclick="window.roblox3D.useOrMagic()">${this.icon('hand', 20)}<span>Дія</span></button>
          <button class="sp-ctrl-circle" onclick="window.roblox3D.jump()">${this.icon('up', 20)}<span>Стрибок</span></button>
        </div>

        <div id="sp-qlog-sheet" class="sp-sheet-wrap">
          <div class="sp-sheet-card">
            <div class="sp-sheet-head">
              <h3 class="sp-sheet-title">${this.icon('scroll', 18)}<span>Журнал Завдань та Пригод</span></h3>
              <button class="sp-close-x" onclick="document.getElementById('sp-qlog-sheet').style.display='none'">${this.icon('close', 15)}</button>
            </div>
            <div id="sp-qlog-list" style="margin-top:8px;"></div>
          </div>
        </div>

        <div id="sp-wardrobe-sheet" class="sp-sheet-wrap">
          <div class="sp-sheet-card">
            <div class="sp-sheet-head">
              <h3 class="sp-sheet-title">${this.icon('hanger', 18)}<span>Гардероб Даніки та Бруно</span></h3>
              <button class="sp-close-x" onclick="document.getElementById('sp-wardrobe-sheet').style.display='none'">${this.icon('close', 15)}</button>
            </div>
            <div style="font-weight:900; color:#7dd3fc; margin-top:12px; font-size:0.86rem;">Образи Даніки (<span id="sp-d-outfit-cnt">0</span>)</div>
            <div class="sp-wardrobe-grid" id="sp-wardrobe-danika-grid"></div>
            <div style="font-weight:900; color:#fde68a; margin-top:16px; font-size:0.86rem;">Образи Бруно (<span id="sp-b-outfit-cnt">0</span>)</div>
            <div class="sp-wardrobe-grid" id="sp-wardrobe-bruno-grid"></div>
          </div>
        </div>

        <div id="sp-challenge-sheet" class="sp-sheet-wrap">
          <div class="sp-sheet-card" style="max-width:460px;">
            <div class="sp-sheet-head">
              <h3 class="sp-sheet-title">${this.icon('sparkle', 18)}<span>Завдання Даніки</span></h3>
              <button class="sp-close-x" onclick="document.getElementById('sp-challenge-sheet').style.display='none'">${this.icon('close', 15)}</button>
            </div>
            <div style="display:flex; justify-content:flex-end; margin-top:10px;">
              <button class="sp-glass-pill sp-glass-btn sp-glass-gold" style="padding:5px 11px; font-size:0.76rem;" onclick="window.roblox3D.speakCurrentChallenge()">
                ${this.icon('speaker', 15)}<span>Озвучити завдання (−20 монет)</span>
              </button>
            </div>
            <p id="sp-q-text" style="font-weight:800; font-size:0.98rem; margin:10px 0 14px; line-height:1.45;"></p>
            <div id="sp-q-options"></div>
          </div>
        </div>
      `;
      document.body.appendChild(wrap);
      this.bindControls();
    }

    toggleQuickMenu(forceState) {
      const dr = document.getElementById('sp-menu-drawer');
      if (!dr) return;
      const open = typeof forceState === 'boolean' ? forceState : (dr.style.display !== 'flex');
      dr.style.display = open ? 'flex' : 'none';
      if (open) this.syncHUD();
    }

    renderInventoryBar() {
      const inv = this.progress.inventory || [];
      const cntEl = document.getElementById('sp-bag-count');
      if (cntEl) {
        cntEl.textContent = inv.length;
        cntEl.classList.toggle('empty', inv.length === 0);
      }
    }

    // ------------------------------------------------------------------------
    // ЗАВАНТАЖЕННЯ СПРАЙТІВ, ФОНІВ ТА NPC
    // ------------------------------------------------------------------------
    initCanvasWorld() {
      this.canvas = document.getElementById('spirit-2d-canvas');
      this.ctx = this.canvas.getContext('2d');
      window.addEventListener('resize', () => this.onResize());

      const mapImg = new Image();
      mapImg.src = 'assets/characters/pixar/spirit_world_map_gandia.jpg?v=' + ASSET_VER;
      mapImg.onload = () => { this.atlasBgImg = mapImg; };

      Object.values(this.locations).forEach(loc => {
        const img = new Image();
        img.src = loc.bgSrc + '?v=' + ASSET_VER;
        img.onload = () => { this.bgImages[loc.id] = img; };
        (loc.npcs || []).forEach(npc => {
          if (!this.npcSprites[npc.sprite]) {
            const ni = new Image();
            ni.src = npc.sprite;
            ni.onload = () => { this.npcSprites[npc.sprite] = ni; };
          }
        });
      });

      const dWalkSrc = 'assets/characters/pixar/danika_walk_8frames.jpg';
      for (let i = 0; i < 8; i++) {
        this.extractTransparentSprite('d_walk_' + i, dWalkSrc, { x: (i % 4) * 0.25, y: Math.floor(i / 4) * 0.5, w: 0.25, h: 0.5 }, (c) => { this.danikaWalkFrames[i] = c; });
      }
      const bWalkSrc = 'assets/characters/pixar/bruno_walk_8frames.jpg';
      for (let i = 0; i < 8; i++) {
        this.extractTransparentSprite('b_walk_' + i, bWalkSrc, { x: (i % 4) * 0.25, y: Math.floor(i / 4) * 0.5, w: 0.25, h: 0.5 }, (c) => { this.brunoWalkFrames[i] = c; });
      }

      const actSrc = 'assets/characters/pixar/danika_pixar_actions.jpg';
      this.extractTransparentSprite('danika_jump', actSrc, { x: 0, y: 0.5, w: 0.5, h: 0.5 });
      this.extractTransparentSprite('danika_action', actSrc, { x: 0.5, y: 0.5, w: 0.5, h: 0.5 });

      this.ensureOutfitSpriteLoaded('gandia_polo');
      this.ensureOutfitSpriteLoaded(this.player.outfitId);
      this.ensureBrunoSpriteLoaded('custom_bruno');
      this.ensureBrunoSpriteLoaded(this.bruno.skinId);
      this.wardrobeCatalog.pets.forEach(p => this.extractTransparentSprite('pet_' + p.id, p.src, p.crop));

      this.switchRoom(this.currentRoom, 900, null, true);
      this.isInitialized = true;
    }

    ensureOutfitSpriteLoaded(outfitId) {
      const item = this.wardrobeCatalog.danika.find(d => d.id === outfitId);
      if (!item || this.sprites['outfit_' + item.id]) return;
      if (item.isPngSprite) {
        const img = new Image(); img.onload = () => { this.sprites['outfit_' + item.id] = img; }; img.src = item.src;
      } else {
        this.extractTransparentSprite('outfit_' + item.id, item.src, item.crop);
      }
    }

    ensureBrunoSpriteLoaded(skinId) {
      const item = this.wardrobeCatalog.bruno.find(b => b.id === skinId);
      if (!item || this.sprites['bruno_' + item.id]) return;
      if (item.isPngSprite) {
        const img = new Image(); img.onload = () => { this.sprites['bruno_' + item.id] = img; }; img.src = item.src;
      } else {
        this.extractTransparentSprite('bruno_' + item.id, item.src, item.crop);
      }
    }

    extractTransparentSprite(key, imgSrc, cropNorm, onReady) {
      if (this.sprites[key]) { if (onReady) onReady(this.sprites[key]); return; }
      this._rawCache = this._rawCache || {};
      const process = (img) => {
        const sx = Math.round(cropNorm.x * img.width), sy = Math.round(cropNorm.y * img.height);
        const sw = Math.round(cropNorm.w * img.width), sh = Math.round(cropNorm.h * img.height);
        const c = document.createElement('canvas'); c.width = sw; c.height = sh;
        const ctx = c.getContext('2d'); ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
        const imgData = ctx.getImageData(0, 0, sw, sh); const d = imgData.data;
        const w = sw, h = sh, visited = new Uint8Array(w * h), q = new Int32Array(w * h);
        let head = 0, tail = 0;
        const isBg = (idx) => { const p = idx * 4; return d[p + 3] < 20 || (d[p] >= 235 && d[p + 1] >= 235 && d[p + 2] >= 235); };
        const push = (x, y) => { if (x < 0 || x >= w || y < 0 || y >= h) return; const idx = y * w + x; if (!visited[idx] && isBg(idx)) { visited[idx] = 1; q[tail++] = idx; } };
        for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
        for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
        while (head < tail) {
          const curr = q[head++], cx = curr % w, cy = (curr / w) | 0;
          d[curr * 4 + 3] = 0;
          if (cx > 0) push(cx - 1, cy); if (cx < w - 1) push(cx + 1, cy);
          if (cy > 0) push(cx, cy - 1); if (cy < h - 1) push(cx, cy + 1);
        }
        let minX = w, minY = h, maxX = 0, maxY = 0;
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = y * w + x;
            if (!visited[idx]) {
              const p = idx * 4;
              if (visited[idx - 1] || visited[idx + 1] || visited[idx - w] || visited[idx + w]) {
                const lum = (d[p] + d[p + 1] + d[p + 2]) / 3;
                if (lum > 220) d[p + 3] = Math.max(0, Math.min(255, (255 - lum) * 7));
              }
              if (d[p + 3] > 25) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
            }
          }
        }
        ctx.putImageData(imgData, 0, 0);
        const pad = 4; minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
        maxX = Math.min(w - 1, maxX + pad); maxY = Math.min(h - 1, maxY + pad);
        const cw = Math.max(16, maxX - minX + 1), ch = Math.max(16, maxY - minY + 1);
        const outC = document.createElement('canvas'); outC.width = cw; outC.height = ch;
        outC.getContext('2d').drawImage(c, minX, minY, cw, ch, 0, 0, cw, ch);
        this.sprites[key] = outC; this.dataUrls[key] = outC.toDataURL('image/png');
        if (onReady) onReady(outC);
      };
      if (this._rawCache[imgSrc] && this._rawCache[imgSrc].complete) process(this._rawCache[imgSrc]);
      else { const img = new Image(); img.crossOrigin = 'anonymous'; img.onload = () => { this._rawCache[imgSrc] = img; process(img); }; img.src = imgSrc + '?v=' + ASSET_VER; }
    }

    // ------------------------------------------------------------------------
    // ПЕРЕМИКАННЯ ЛОКАЦІЙ, ЖИВІ NPC-ДІАЛОГИ ТА РЕАЛЬНІ ДВЕРІ З КЛЮЧАМИ
    // ------------------------------------------------------------------------
    switchRoom(roomKey, spawnX, spawnY, silent = false) {
      const cfg = this.locations[roomKey] || this.locations.mega_school || this.locations.petpark || this.locations.villa;
      const applyRoom = () => {
        this.currentRoom = cfg.id;
        this.WORLD_W = cfg.worldW || 2400;
        this.closeDialog();
        this.player.x = spawnX || (cfg.isMegaPark ? 320 : 900);
        this.player.y = spawnY || cfg.groundY;
        this.player.vx = 0; this.player.vy = 0;
        this.player.stairClimb = null; this.player.navTarget = null;
        this.bruno.x = Math.max(120, this.player.x - 125); this.bruno.y = this.player.y;
        this.companionPets.forEach((p, i) => { p.x = Math.max(100, this.player.x - 205 - i * 85); p.y = this.player.y; });

        // Ініціалізуємо живі інтерактивні предмети цієї локації
        this.activeProps = (cfg.interactProps || []).map(p => Object.assign({
          vx: 0, vy: 0, animTimer: 0, rollAngle: 0, floatUp: 0, popped: false, rewarded: false, heldByDanika: false, scoredThisShot: false, baseY: p.y
        }, p));
        this.nearProp = null;
        this.heldBall = null;
        this.hoopSwishTimer = 0;

        const titleEl = document.getElementById('sp-room-title');
        if (titleEl) titleEl.textContent = cfg.name;
        this.seedCoins(cfg);
        if (window.SPIRIT_ARCADE) window.SPIRIT_ARCADE.initForRoom(cfg.id);
        if (window.SPIRIT_POKEMON) window.SPIRIT_POKEMON.initForRoom(cfg.id);
        this.updateQuestBanner();
        this.saveProgress();
      };

      if (silent || !this.isInitialized) {
        applyRoom();
        return;
      }

      // Плавний кінематографічний перехід між локаціями (затемнення -> зміна -> проявлення!)
      if (window.soundFX && window.soundFX.playWhoosh) window.soundFX.playWhoosh();
      this.roomFade = { alpha: 0, phase: 'out', title: cfg.name, onMid: applyRoom };
    }

    getActiveBasketballHoop() {
      if (this.currentRoom === 'mega_school') {
        const yardHoop = { x: 1956,  y: 565, rimRadius: 56, netBottomY: 650 };
        const gymHoop  = { x: 13855, y: 610, rimRadius: 56, netBottomY: 695 };
        return Math.abs(this.player.x - gymHoop.x) < Math.abs(this.player.x - yardHoop.x) ? gymHoop : yardHoop;
      }
      return null;
    }

    computeShotVelocity(startX, startY, targetX, targetY) {
      const G = 1550;
      const peakY = Math.min(startY, targetY) - 215;
      const hUp = Math.max(40, startY - peakY);
      const hDown = Math.max(40, targetY - peakY);
      const vy = -Math.sqrt(2 * G * hUp);
      const totalT = (Math.abs(vy) / G) + Math.sqrt((2 * hDown) / G);
      const vx = (targetX - startX) / Math.max(0.25, totalT);
      return { vx, vy, totalT };
    }

    shootHeldBall(clickX, clickY) {
      const pr = this.heldBall;
      if (!pr) return;
      this.heldBall = null;
      pr.heldByDanika = false;
      pr.scoredThisShot = false;
      pr.animTimer = 1.6;
      this.player.actionTimer = 0.55;

      const hoop = this.getActiveBasketballHoop();
      const nearHoop = hoop && Math.abs(this.player.x - hoop.x) < 760;
      const aimAtHoop = hoop && (
        (typeof clickX !== 'number' && nearHoop) ||
        (typeof clickX === 'number' && Math.hypot(clickX - hoop.x, clickY - hoop.y) < 320)
      );

      if (aimAtHoop) {
        this.player.facing = hoop.x >= this.player.x ? 1 : -1;
        pr.x = this.player.x + this.player.facing * 42;
        pr.y = this.player.y - 125;
        const shot = this.computeShotVelocity(pr.x, pr.y, hoop.x + (Math.random() - 0.5) * 18, hoop.y - 8);
        pr.vx = shot.vx;
        pr.vy = shot.vy;
        if (this.player.onGround) { this.player.vy = -420; this.player.onGround = false; }
        this.spawnSparkleBurst(pr.x, pr.y, '#fde047', 12);
        if (window.soundFX && window.soundFX.playWhoosh) window.soundFX.playWhoosh();
      } else if (typeof clickX === 'number' && typeof clickY === 'number') {
        this.player.facing = clickX >= this.player.x ? 1 : -1;
        pr.x = this.player.x + this.player.facing * 42;
        pr.y = this.player.y - 115;
        const shot = this.computeShotVelocity(pr.x, pr.y, clickX, Math.min(clickY, pr.baseY - 25));
        pr.vx = Math.max(-950, Math.min(950, shot.vx));
        pr.vy = Math.max(-1350, Math.min(-260, shot.vy));
        if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
      } else {
        pr.vx = this.player.facing * 560;
        pr.vy = -520;
        this.bruno.barkBubbleTimer = 2.0;
        this.bruno.barkText = 'Гав! Ловлю м’ячик!';
        if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
      }
    }

    interactWithProp(propObj) {
      if (!propObj && this.heldBall) {
        this.shootHeldBall();
        return;
      }
      const pr = propObj || this.nearProp;
      if (!pr || pr.popped) return;
      this.player.actionTimer = 0.55;
      pr.animTimer = 1.4;

      if (pr.type === 'ball') {
        if (this.heldBall === pr) {
          this.shootHeldBall();
          return;
        }
        if (this.heldBall) {
          this.heldBall.heldByDanika = false;
          this.heldBall.vx = 0; this.heldBall.vy = 0;
        }
        this.heldBall = pr;
        pr.heldByDanika = true;
        pr.vx = 0; pr.vy = 0;
        pr.scoredThisShot = false;
        const hoop = this.getActiveBasketballHoop();
        const hint = hoop && Math.abs(this.player.x - hoop.x) < 950
          ? 'М’яч у руках! Клікни по баскетбольному кільцю або натисни [Дія]!'
          : 'М’яч у руках! Натисни [Дія], щоб кинути м’яч!';
        this.addFloatingText(this.player.x, this.player.y - 195, 'М’яч у руках!', '#fde047');
        this.showToast(hint);
        if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
      } else if (pr.type === 'bell') {
        if (!pr.rewarded) { pr.rewarded = true; this.awardCoins(10); this.awardXP(10); }
        this.spawnSparkleBurst(pr.x, pr.y - 50, '#fde047', 20);
        this.addFloatingText(pr.x, pr.y - 100, 'Дзінь-дзінь! +10 монет', '#fef08a');
        if (window.soundFX && window.soundFX.playSparkle) window.soundFX.playSparkle();
      } else if (pr.type === 'balloons') {
        pr.popped = true;
        this.awardCoins(15); this.awardXP(15);
        this.spawnSparkleBurst(pr.x, pr.y - 60, '#f472b6', 30);
        this.addFloatingText(pr.x, pr.y - 110, 'Бах! Святкові кульки! +15 монет', '#f9a8d4');
        if (window.confetti) window.confetti({ particleCount: 40, spread: 60 });
        if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
      } else if (pr.type === 'stargift') {
        pr.popped = true;
        this.awardCoins(20); this.awardXP(20);
        this.spawnCoinFountain(pr.x, pr.y - 60, 5);
        this.spawnSparkleBurst(pr.x, pr.y - 60, '#fde047', 30);
        this.addFloatingText(pr.x, pr.y - 115, 'Зірковий Сюрприз! +20 монет', '#fde047');
        if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
      } else if (pr.type === 'vending') {
        const prizes = ['Наклейка Єдинорога!', 'Міні-іграшка Бруно!', 'Зоряний брелок!', 'Чарівна цукерка!'];
        const prize = prizes[Math.floor(Math.random() * prizes.length)];
        if (!pr.rewarded) { pr.rewarded = true; this.awardCoins(15); this.awardXP(15); this.spawnCoinFountain(pr.x, pr.y - 80, 4); }
        this.spawnSparkleBurst(pr.x, pr.y - 90, '#c084fc', 24);
        this.addFloatingText(pr.x, pr.y - 150, `Приз: ${prize}`, '#e9d5ff');
        this.showToast(`Автомат видав сюрприз: ${prize}`);
        if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
      } else if (pr.type === 'fountain') {
        if (!pr.rewarded) { pr.rewarded = true; this.awardCoins(10); this.awardXP(15); }
        this.spawnSparkleBurst(pr.x, pr.y - 95, '#38bdf8', 32);
        this.addFloatingText(pr.x, pr.y - 140, 'Бризки свіжості! +15 XP', '#7dd3fc');
        if (window.soundFX && window.soundFX.playSparkle) window.soundFX.playSparkle();
      }
    }

    seedCoins(cfg) {
      this.droppedCoins = [];
      if (cfg.isMegaPark) {
        for (let x = 620; x < this.WORLD_W - 300; x += 480) {
          this.droppedCoins.push({ x, y: cfg.groundY - 56, vx: 0, vy: 0, grounded: true });
        }
        (cfg.platforms || []).forEach(pl => {
          if (!pl.isTrampoline) {
            this.droppedCoins.push({ x: (pl.x1 + pl.x2) * 0.5, y: pl.y - 54, vx: 0, vy: 0, grounded: true });
          }
        });
        return;
      }
      [480, 1250, 1850].forEach(x => this.droppedCoins.push({ x, y: cfg.groundY - 50, vx: 0, vy: 0, grounded: true }));
      (cfg.platforms || []).slice(0, 2).forEach(pl => {
        this.droppedCoins.push({ x: (pl.x1 + pl.x2) * 0.5, y: pl.y - 50, vx: 0, vy: 0, grounded: true });
      });
    }

    talkToNearNpc(customNpc) {
      const npc = customNpc || this.nearNpc;
      if (!npc) return;
      this.activeDialogNpc = npc;
      const box = document.getElementById('sp-dialog-box');
      const spk = document.getElementById('sp-dialog-speaker');
      const txt = document.getElementById('sp-dialog-text');
      const act = document.getElementById('sp-dialog-actions');
      if (!box || !spk || !txt || !act) return;

      const done = this.progress.completedQuests.includes(npc.questId);
      const cleanCnt = Object.keys(this.progress.clearedHazards || {}).length;
      const hasNeed = npc.needItem ? this.hasItem(npc.needItem) : (npc.needCleanCount ? cleanCnt >= npc.needCleanCount : false);

      spk.textContent = `${npc.name}  •  ${npc.role}`;
      if (npc.openCoach && window.SPIRIT_SCHOOL_PLUS) {
        txt.textContent = npc.dialogBefore;
        act.innerHTML = `<button class="sp-glass-pill sp-glass-btn sp-glass-accent" onclick="window.roblox3D.closeDialog(); window.SPIRIT_SCHOOL_PLUS.openCoachModal()">Відкрити Фізкульт-Завдання!</button>`;
      } else if (npc.openLogic && window.SPIRIT_SCHOOL_PLUS) {
        txt.textContent = npc.dialogBefore;
        act.innerHTML = `<button class="sp-glass-pill sp-glass-btn sp-glass-accent" onclick="window.roblox3D.closeDialog(); window.SPIRIT_SCHOOL_PLUS.openLogicModal()">Розв’язати 10 задачок на логіку!</button>`;
      } else if (npc.openButterflies && window.SPIRIT_SCHOOL_PLUS) {
        txt.textContent = npc.dialogBefore;
        act.innerHTML = `<button class="sp-glass-pill sp-glass-btn sp-glass-accent" onclick="window.roblox3D.closeDialog(); window.SPIRIT_SCHOOL_PLUS.openButterfliesModal()">Почати Урок Метеликів!</button>`;
      } else if (npc.openPokedex && window.SPIRIT_POKEMON) {
        txt.textContent = npc.dialogBefore;
        act.innerHTML = `<button class="sp-glass-pill sp-glass-btn sp-glass-accent" onclick="window.roblox3D.closeDialog(); window.SPIRIT_POKEMON.openPokedex()">Відкрити Покедекс!</button>`;
      } else if (done) {
        txt.textContent = npc.dialogAfter;
        act.innerHTML = `<button class="sp-glass-pill sp-glass-btn" onclick="window.roblox3D.closeDialog()">Дякую!</button>`;
      } else if (npc.isPuzzle && npc.puzzle) {
        txt.textContent = npc.dialogBefore;
        act.innerHTML = `<button class="sp-glass-pill sp-glass-btn sp-glass-accent" onclick="window.roblox3D.openNpcPuzzle('${npc.id}')">Розгадати головоломку!</button>`;
      } else if (hasNeed) {
        txt.textContent = npc.dialogReady;
        act.innerHTML = `<button class="sp-glass-pill sp-glass-btn sp-glass-accent" onclick="window.roblox3D.completeNpcQuest('${npc.id}')">Отримати нагороду!</button>`;
      } else {
        txt.textContent = npc.dialogBefore + (npc.needCleanCount ? ` (Прибрано: ${cleanCnt}/${npc.needCleanCount})` : '');
        act.innerHTML = `<button class="sp-glass-pill sp-glass-btn sp-glass-accent" onclick="window.roblox3D.closeDialog()">Зрозуміло!</button>`;
      }
      box.style.display = 'block';
      if (window.soundFX && window.soundFX.playClick) window.soundFX.playClick();
    }

    speakEnglish(word) {
      if (!word || typeof window.speechSynthesis === 'undefined') return;
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(word);
        u.lang = 'en-US';
        u.rate = 0.9;
        window.speechSynthesis.speak(u);
      } catch (e) {}
    }

    // Платна озвучка завдань (−20 монет): мотивує Даніку читати самій, але дає допомогу за монети!
    speakTaskPaid(text, lang = 'uk-UA', cost = 20) {
      const clean = String(text || '').replace(/\s+/g, ' ').trim();
      if (!clean) return false;
      const curCoins = (this.progress && this.progress.coins) || 0;
      if (curCoins < cost) {
        this.showToast(`Для озвучки потрібно ${cost} монет (у тебе ${curCoins}) — спробуй прочитати сама!`);
        if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
        return false;
      }
      this.progress.coins = curCoins - cost;
      this.saveProgress();
      this.syncHUD();
      this.showToast(`Озвучка завдання (−${cost} монет)`);
      if (window.soundFX && window.soundFX.playClick) window.soundFX.playClick();
      if (typeof window.speechSynthesis !== 'undefined') {
        try {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(clean);
          u.lang = lang;
          u.rate = 0.92;
          window.speechSynthesis.speak(u);
        } catch (e) {}
      }
      return true;
    }

    speakCurrentDialog() {
      const txtEl = document.getElementById('sp-dialog-text');
      if (txtEl && txtEl.textContent) this.speakTaskPaid(txtEl.textContent, 'uk-UA', 20);
    }

    speakCurrentChallenge() {
      const qEl = document.getElementById('sp-q-text');
      const optEls = document.querySelectorAll('#sp-q-options .sp-quest-opt');
      const opts = Array.from(optEls).map((b, i) => `Варіант ${i + 1}: ${b.textContent.trim()}`).join('. ');
      const full = `${qEl ? qEl.textContent.trim() : ''}. ${opts}`;
      this.speakTaskPaid(full, 'uk-UA', 20);
    }

    openNpcPuzzle(npcId) {
      const cfg = this.locations[this.currentRoom];
      const npc = (cfg.npcs || []).find(n => n.id === npcId);
      if (!npc || !npc.puzzle) return;
      this.closeDialog();
      const taskKey = 'npc_' + npc.id;
      const sheet = document.getElementById('sp-challenge-sheet');
      const qText = document.getElementById('sp-q-text');
      const qOpts = document.getElementById('sp-q-options');
      if (window.SPIRIT_GUARD && window.SPIRIT_GUARD.isLocked(taskKey)) {
        qText.textContent = npc.puzzle.q;
        qOpts.innerHTML = window.SPIRIT_GUARD.renderLockedHTML(taskKey);
        sheet.style.display = 'flex';
        return;
      }
      this._activeChallengeTaskKey = taskKey;
      qText.textContent = npc.puzzle.q;
      this._pendingQuestCallback = () => {
        if (npc.enSpeak) this.speakEnglish(npc.enSpeak);
        this.completeNpcQuest(npc.id);
      };
      qOpts.innerHTML = npc.puzzle.options.map((opt, idx) =>
        `<button class="sp-quest-opt" onclick="window.roblox3D.submitStationAnswer(${idx}, ${npc.puzzle.correct})">${opt}</button>`
      ).join('');
      sheet.style.display = 'flex';
    }

    cleanNearHazard() {
      const hz = this.nearHazard;
      if (!hz || !hz.cleanable) return;
      this.progress.clearedHazards = this.progress.clearedHazards || {};
      this.progress.clearedHazards[hz.id] = true;
      this.awardCoins(10);
      this.awardXP(15);
      this.saveProgress();
      this.spawnSparkleBurst(hz.x, hz.y - 40, '#4ade80', 22);
      this.addFloatingText(hz.x, hz.y - 90, 'Прибрано! +10 монет', '#4ade80');
      if (window.soundFX && window.soundFX.playSparkle) window.soundFX.playSparkle();
      this.nearHazard = null;
    }

    pullNearLever() {
      const lv = this.nearLever;
      if (!lv) return;
      this.progress.pulledLevers = this.progress.pulledLevers || {};
      this.progress.pulledLevers[lv.id] = true;
      this.awardXP(20);
      this.saveProgress();
      this.spawnSparkleBurst(lv.x, lv.y - 60, '#fde047', 28);
      this.addFloatingText(lv.x, lv.y - 110, 'Місток опущено!', '#4ade80');
      if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
      this.showToast('Місток опущено — тепер можна сміливо переходити далі!');
      this.nearLever = null;
    }

    completeNpcQuest(npcId) {
      const cfg = this.locations[this.currentRoom];
      const npc = (cfg.npcs || []).find(n => n.id === npcId);
      if (!npc) return;
      this.completeQuest(npc.questId);
      if (npc.rewardItem) {
        this.addItem(npc.rewardItem);
        const it = this.itemsCatalog[npc.rewardItem];
        this.showToast(`Отримано предмет: ${it ? it.name : npc.rewardItem}!`);
      }
      this.spawnSparkleBurst(npc.x, npc.y - 120, '#c084fc', 32);
      this.spawnCoinFountain(npc.x, npc.y - 110, 7);
      this.closeDialog();
    }

    closeDialog() {
      this.activeDialogNpc = null;
      const box = document.getElementById('sp-dialog-box');
      if (box) box.style.display = 'none';
    }

    useNearDoor(customDoor) {
      const door = customDoor || this.nearDoor;
      if (!door) return;
      const alreadyOpen = !door.needKey || this.progress.openedDoors[door.id];

      if (!alreadyOpen) {
        if (this.hasItem(door.needKey)) {
          this.progress.openedDoors[door.id] = true;
          if (door.unlockRoomOnOpen && !this.progress.unlockedRooms.includes(door.unlockRoomOnOpen)) {
            this.progress.unlockedRooms.push(door.unlockRoomOnOpen);
          }
          if (door.targetRoom && !this.progress.unlockedRooms.includes(door.targetRoom)) {
            this.progress.unlockedRooms.push(door.targetRoom);
          }
          this.saveProgress();
          this.syncHUD();
          if (window.confetti) window.confetti({ particleCount: 70, spread: 75 });
          if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
          this.showToast(`Двері відімкнено! Шлях до локації відкрито!`);
          setTimeout(() => this.switchRoom(door.targetRoom, door.targetX, door.targetY), 500);
        } else {
          const kName = (this.itemsCatalog[door.needKey] && this.itemsCatalog[door.needKey].name) || 'Ключ';
          this.showToast(`Двері замкнені! Потрібен предмет: ${kName}`);
          if (window.soundFX && window.soundFX.playClick) window.soundFX.playClick();
        }
        return;
      }

      if (door.unlockRoomOnOpen && !this.progress.unlockedRooms.includes(door.unlockRoomOnOpen)) {
        this.progress.unlockedRooms.push(door.unlockRoomOnOpen);
        this.saveProgress();
      }
      const tLoc = door.targetRoom ? this.locations[door.targetRoom] : null;
      if (door.targetRoom && !(tLoc && tLoc.isSubRoom) && !this.progress.unlockedRooms.includes(door.targetRoom)) {
        this.showToast(`Локація «${tLoc ? tLoc.shortName : door.targetRoom}» ще замкнена! Відкрий її на Карті, проходячи гру!`);
        if (window.soundFX && window.soundFX.playClick) window.soundFX.playClick();
        return;
      }
      this.switchRoom(door.targetRoom, door.targetX, door.targetY);
    }

    collectNearSecret(secretObj) {
      const sec = secretObj || this.nearSecret;
      if (!sec || this.progress.foundSecrets[sec.id]) return;
      this.progress.foundSecrets[sec.id] = true;
      this.awardCoins(sec.coins);
      this.awardXP(sec.xp);
      if (sec.enWord) this.speakEnglish(sec.enWord);
      if (sec.giveItem) {
        this.addItem(sec.giveItem);
        const it = this.itemsCatalog[sec.giveItem];
        this.showToast(`Знайдено важливий предмет: ${it ? it.name : sec.label}!`);
      } else {
        const cfg = this.locations[this.currentRoom];
        const totalInRoom = (cfg && cfg.secrets) ? cfg.secrets.length : 0;
        const foundInRoom = (cfg && cfg.secrets) ? cfg.secrets.filter(s => this.progress.foundSecrets[s.id]).length : 0;
        this.showToast(`Знайдено прихований предмет (${foundInRoom}/${totalInRoom}): ${sec.label}! +${sec.coins} монет`);
      }
      this.saveProgress();
      this.spawnCoinFountain(sec.x, sec.y, 5);
      this.spawnSparkleBurst(sec.x, sec.y, '#f472b6', 32);
      this.addFloatingText(sec.x, sec.y - 60, sec.label, '#fde047');
      if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
      this.nearSecret = null;
    }

    // ------------------------------------------------------------------------
    // КАРТА ГАНДІЇ НА CANVAS (З ХОДЬБОЮ ПО ДОРІЖКАХ)
    // ------------------------------------------------------------------------
    toggleAtlasMap(forceState) {
      this.atlasMode = typeof forceState === 'boolean' ? forceState : !this.atlasMode;
      this.atlasSelectedLocked = null;
      this.atlasWalk = null;
      this.closeDialog();
      const setDisp = (sel, val) => { const el = document.querySelector(sel); if (el) el.style.display = val; };
      setDisp('#sp-atlas-bar', this.atlasMode ? 'flex' : 'none');
      setDisp('#sp-joystick-zone', this.atlasMode ? 'none' : 'block');
      setDisp('#sp-right-controls', this.atlasMode ? 'none' : 'flex');
      setDisp('#sp-objective-bar', this.atlasMode ? 'none' : 'flex');
      setDisp('#sp-inventory-bar', this.atlasMode ? 'none' : 'flex');
      setDisp('.sp-context-stack', this.atlasMode ? 'none' : 'flex');
      const uBtn = document.getElementById('sp-atlas-unlock-btn');
      if (uBtn) uBtn.style.display = 'none';
    }

    findRoadPath(startId, endId) {
      if (startId === endId) return [startId];
      const adj = {};
      this.mapEdges.forEach(([a, b]) => { (adj[a] = adj[a] || []).push(b); (adj[b] = adj[b] || []).push(a); });
      const q = [[startId]], seen = new Set([startId]);
      while (q.length) {
        const path = q.shift(), last = path[path.length - 1];
        for (const nb of (adj[last] || [])) {
          if (nb === endId) return path.concat(nb);
          if (!seen.has(nb)) { seen.add(nb); q.push(path.concat(nb)); }
        }
      }
      return [startId, endId];
    }

    handleAtlasPointer(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const nx = ((clientX - rect.left) / rect.width) * 100;
      const ny = ((clientY - rect.top) / rect.height) * 100;
      let hit = null, bestD = 8;
      Object.values(this.locations).forEach(loc => {
        if (!loc || loc.isSubRoom || !loc.mapNode) return;
        const d = Math.hypot(nx - loc.mapNode.x, ny - loc.mapNode.y);
        if (d < bestD) { bestD = d; hit = loc; }
      });
      if (!hit) return;

      const unlocked = this.progress.unlockedRooms.includes(hit.id);
      const msg = document.getElementById('sp-atlas-msg');
      const unlockBtn = document.getElementById('sp-atlas-unlock-btn');
      if (!unlocked) {
        this.atlasSelectedLocked = hit;
        const req = hit.unlockReq;
        const canOpen = this.getLevel() >= req.level && this.progress.completedQuests.length >= req.quests && this.progress.coins >= req.coins;
        if (msg) msg.textContent = `${hit.name} — Відкрий ключем через двері або за: Рівень ${req.level}, ${req.quests} завд., ${req.coins} монет`;
        if (unlockBtn) { unlockBtn.style.display = canOpen ? 'inline-flex' : 'none'; unlockBtn.textContent = `Відкрити (${req.coins} монет)`; }
        return;
      }
      const curAtlasId = (this.locations[this.currentRoom] && this.locations[this.currentRoom].parentRoom) || this.currentRoom;
      if (hit.id === curAtlasId && this.currentRoom === hit.id) { this.toggleAtlasMap(false); return; }
      const pathIds = this.findRoadPath(curAtlasId, hit.id);
      this.atlasWalk = { pathIds, segIdx: 0, t: 0, targetRoomId: hit.id, walkTimer: 0 };
      if (msg) msg.textContent = `Даніка та Бруно крокують по доріжці до: ${hit.name}...`;
      if (window.soundFX && window.soundFX.playWhoosh) window.soundFX.playWhoosh();
    }

    confirmUnlockSelectedLocation() {
      const loc = this.atlasSelectedLocked;
      if (!loc || !loc.unlockReq) return;
      const req = loc.unlockReq;
      if (this.getLevel() >= req.level && this.progress.completedQuests.length >= req.quests && this.progress.coins >= req.coins) {
        this.progress.coins -= req.coins;
        this.progress.unlockedRooms.push(loc.id);
        this.saveProgress(); this.syncHUD();
        this.atlasSelectedLocked = null;
        document.getElementById('sp-atlas-unlock-btn').style.display = 'none';
        if (window.confetti) window.confetti({ particleCount: 80, spread: 75 });
      }
    }

    // ------------------------------------------------------------------------
    // СХОДИ, КВЕСТИ, ГАРДЕРОБ ТА ДІЇ
    // ------------------------------------------------------------------------
    findNearbyStair() {
      const cfg = this.locations[this.currentRoom];
      if (!cfg || !cfg.stairPaths) return null;
      for (const sp of cfg.stairPaths) {
        const a = sp.points[0], b = sp.points[sp.points.length - 1];
        if (Math.hypot(this.player.x - a.x, this.player.y - a.y) < 115) return { sp, dir: 1, label: 'Піднятися сходами' };
        if (Math.hypot(this.player.x - b.x, this.player.y - b.y) < 115) return { sp, dir: -1, label: 'Спуститися сходами' };
      }
      return null;
    }

    startAutoStairClimb(customInfo) {
      const info = customInfo || this.nearStairInfo || this.findNearbyStair();
      if (!info) return;
      const pts = info.dir === 1 ? info.sp.points.slice() : info.sp.points.slice().reverse();
      this.player.stairClimb = { points: pts, segIdx: 0, t: 0, dir: info.dir, onFinishQuest: info.dir === 1 ? info.sp.onReachTopQuest : null };
      this.player.vx = 0; this.player.vy = 0; this.player.onGround = true;
    }

    getRoomPuzzles(roomId) {
      const id = roomId || this.currentRoom;
      return (window.SPIRIT_LEVEL_PUZZLES && window.SPIRIT_LEVEL_PUZZLES[id]) || [];
    }

    getSolvedRoomPuzzlesCount(roomId) {
      const list = this.getRoomPuzzles(roomId);
      if (!list.length || !window.SPIRIT_REWARDS) return 0;
      return list.filter(pz => window.SPIRIT_REWARDS.hasShard(pz.shardId)).length;
    }

    openNearPuzzle(customPz) {
      const pz = customPz || this.nearPuzzle;
      if (!pz) return;
      if (window.SPIRIT_REWARDS && window.SPIRIT_REWARDS.hasShard(pz.shardId)) {
        this.showToast('Цю головоломку вже розв’язано — фрагмент Карти у тебе!');
        return;
      }
      if (!window.SPIRIT_PUZZLES || !window.SPIRIT_PUZZLES.open) {
        this.showToast('Модуль головоломок завантажується...');
        return;
      }
      this.player.actionTimer = 0.5;
      window.SPIRIT_PUZZLES.open(pz, () => {
        if (window.SPIRIT_REWARDS) window.SPIRIT_REWARDS.addShard(pz.shardId);
        this.awardCoins(40);
        this.awardXP(45);
        this.spawnCoinFountain(pz.x, pz.y - 90, 7);
        this.spawnSparkleBurst(pz.x, pz.y - 95, '#fde047', 34);
        this.addFloatingText(pz.x, pz.y - 150, 'Фрагмент Карти Скарбів! (+40 монет)', '#fde047');
        const allPuzzles = this.getRoomPuzzles(this.currentRoom);
        const solvedCnt = this.getSolvedRoomPuzzlesCount(this.currentRoom);
        if (allPuzzles.length > 0 && solvedCnt >= allPuzzles.length) {
          this.showToast('Усі 4 фрагменти Карти рівня зібрано! Тепер відкривай Золоте Сховище в кінці локації!');
        } else {
          this.showToast(`Здобуто Фрагмент Карти (${solvedCnt}/${allPuzzles.length})! Шукай наступну головоломку!`);
        }
        this.updateQuestBanner();
        this.syncHUD();
      });
    }

    triggerNearestStation() {
      const st = this.nearestStation;
      if (!st) return;
      this.player.actionTimer = 0.65;
      if (st.action === 'wardrobe') { this.openWardrobeModal(); return; }
      if (st.chestId) {
        const opened = this.openTreasureChest(st.chestId, st.x, st.y, st.bonus || 40);
        if (opened && st.questId) this.completeQuest(st.questId);
        return;
      }
      if (st.customPuzzle) {
        const taskKey = 'st_' + st.id;
        const sheet = document.getElementById('sp-challenge-sheet');
        const qText = document.getElementById('sp-q-text');
        const qOpts = document.getElementById('sp-q-options');
        if (window.SPIRIT_GUARD && window.SPIRIT_GUARD.isLocked(taskKey)) {
          qText.textContent = st.customPuzzle.q;
          qOpts.innerHTML = window.SPIRIT_GUARD.renderLockedHTML(taskKey);
          sheet.style.display = 'flex';
          return;
        }
        this._activeChallengeTaskKey = taskKey;
        qText.textContent = st.customPuzzle.q;
        this._pendingQuestCallback = () => {
          if (st.customPuzzle.enSpeak) this.speakEnglish(st.customPuzzle.enSpeak);
          this.awardCoins(30); this.awardXP(30);
          if (window.SPIRIT_REWARDS) window.SPIRIT_REWARDS.recordLearning('Англійська', st.customPuzzle.q.slice(0, 65));
          this.spawnCoinFountain(st.x, st.y - 90, 6);
          this.spawnSparkleBurst(st.x, st.y - 90, '#38bdf8', 26);
          this.addFloatingText(st.x, st.y - 140, `English Master! +30 монет`, '#7dd3fc');
        };
        qOpts.innerHTML = st.customPuzzle.options.map((opt, idx) =>
          `<button class="sp-quest-opt" onclick="window.roblox3D.submitStationAnswer(${idx}, ${st.customPuzzle.correct})">${opt}</button>`
        ).join('');
        sheet.style.display = 'flex';
        return;
      }
      this.startStationQuest(st.questId, () => {
        if (st.action === 'rescue_pet') {
          const spec = this.wardrobeCatalog.pets[this.companionPets.length % this.wardrobeCatalog.pets.length];
          if (!this.companionPets.find(p => p.id === spec.id)) {
            this.companionPets.push({ id: spec.id, title: spec.title, x: st.x, y: st.y, facing: 1, hopPhase: 0 });
            if (!this.progress.rescuedPets.includes(spec.id)) this.progress.rescuedPets.push(spec.id);
            this.saveProgress();
          }
          this.addFloatingText(st.x, st.y - 160, `Приручено: ${spec.title}!`, '#f472b6');
        }
        this.spawnCoinFountain(st.x, st.y - 90, 6);
        this.spawnSparkleBurst(st.x, st.y - 90, '#fde047', 24);
      });
    }

    openTreasureChest(chestId, x, y, bonus) {
      if (this.progress.openedChests[chestId]) { this.showToast('Цю скриню вже відкрито!'); return false; }

      // Якщо це Мега-Локація із 4 навчальними головоломками — Сховище Рівня замкнене, доки всі 4 не розв'язані!
      const roomPuzzles = this.getRoomPuzzles(this.currentRoom);
      if (roomPuzzles.length > 0 && window.SPIRIT_REWARDS) {
        const solved = this.getSolvedRoomPuzzlesCount(this.currentRoom);
        if (solved < roomPuzzles.length) {
          this.spawnSparkleBurst(x, y - 70, '#f472b6', 16);
          this.addFloatingText(x, y - 140, `Сховище замкнене (${solved}/${roomPuzzles.length})`, '#fda4af');
          this.showToast(`Сховище Рівня замкнене! Розв’яжи всі ${roomPuzzles.length} головоломки на локації (${solved}/${roomPuzzles.length}), щоб зібрати ключ-карту!`);
          if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
          return false;
        }
      }

      this.progress.openedChests[chestId] = true;
      const isLevelVault = roomPuzzles.length > 0;
      const finalBonus = isLevelVault ? Math.max(bonus || 0, 120) : (bonus || 40);
      this.awardCoins(finalBonus);
      this.awardXP(isLevelVault ? 80 : 35);
      if (isLevelVault && window.SPIRIT_REWARDS) {
        window.SPIRIT_REWARDS.completeLevel(this.currentRoom);
      }
      this.saveProgress();
      this.spawnCoinFountain(x, y - 90, isLevelVault ? 14 : 9);
      this.spawnSparkleBurst(x, y - 90, '#fde047', isLevelVault ? 50 : 35);
      if (window.confetti) window.confetti({ particleCount: isLevelVault ? 130 : 75, spread: isLevelVault ? 95 : 75 });
      if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
      if (isLevelVault) {
        this.addFloatingText(x, y - 155, `Рівень пройдено! +${finalBonus} монет`, '#4ade80');
        this.showToast(`Рівень пройдено! +1 Зірка Рівня та +${finalBonus} монет! Перевір Скриню Реальних Подарунків!`);
      } else {
        this.addFloatingText(x, y - 150, `Скарб! +${finalBonus} монет`, '#fde047');
      }
      this.updateQuestBanner();
      this.syncHUD();
      return true;
    }

    completeQuest(questId) {
      if (!questId || this.progress.completedQuests.includes(questId)) return;
      const q = this.questDefs.find(x => x.id === questId);
      if (!q) return;
      this.progress.completedQuests.push(questId);
      this.awardCoins(q.coins); this.awardXP(q.xp); this.saveProgress(); this.updateQuestBanner();
      if (window.SPIRIT_REWARDS) window.SPIRIT_REWARDS.recordLearning('Квест', q.title);
      if (window.confetti) window.confetti({ particleCount: 65, spread: 70 });
      this.showToast(`Завдання виконано! +${q.coins} монет, +1 Зірка Знань`);
    }

    startStationQuest(questId, onSuccess) {
      const sheet = document.getElementById('sp-challenge-sheet');
      const qText = document.getElementById('sp-q-text');
      const qOpts = document.getElementById('sp-q-options');
      const taskKey = 'sq_' + (questId || (this.currentRoom + '_' + this.challengeIdx));
      if (window.SPIRIT_GUARD && window.SPIRIT_GUARD.isLocked(taskKey)) {
        qText.textContent = 'Завдання на паузі';
        qOpts.innerHTML = window.SPIRIT_GUARD.renderLockedHTML(taskKey);
        sheet.style.display = 'flex';
        return;
      }
      this._activeChallengeTaskKey = taskKey;
      const hubCh = (window.SPIRIT_LEARNING_HUB && window.SPIRIT_LEARNING_HUB.getRandomWorldChallenge)
        ? window.SPIRIT_LEARNING_HUB.getRandomWorldChallenge() : null;
      const ch = hubCh || this.challenges[this.challengeIdx % this.challenges.length];
      qText.textContent = ch.q;
      this._pendingQuestCallback = () => {
        this.challengeIdx++;
        if (questId) this.completeQuest(questId); else { this.awardCoins(20); this.awardXP(20); }
        if (window.SPIRIT_REWARDS && !questId) {
          window.SPIRIT_REWARDS.recordLearning(ch.subject || 'Завдання', ch.q.slice(0, 65));
        }
        if (onSuccess) onSuccess();
      };
      qOpts.innerHTML = ch.options.map((opt, idx) => `<button class="sp-quest-opt" onclick="window.roblox3D.submitStationAnswer(${idx}, ${ch.correct})">${opt}</button>`).join('');
      sheet.style.display = 'flex';
    }

    submitStationAnswer(choiceIdx, correctIdx) {
      if (choiceIdx === correctIdx) {
        document.getElementById('sp-challenge-sheet').style.display = 'none';
        if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
        if (this._pendingQuestCallback) this._pendingQuestCallback();
      } else {
        const key = this._activeChallengeTaskKey || 'sq_generic';
        if (window.SPIRIT_GUARD) {
          window.SPIRIT_GUARD.lockFor5Min(key);
          const qOpts = document.getElementById('sp-q-options');
          if (qOpts) qOpts.innerHTML = window.SPIRIT_GUARD.renderLockedHTML(key);
          this.showToast(window.SPIRIT_GUARD.getLockMessage(key));
        } else {
          this.showToast('Неправильно! Наступна спроба через 5 хвилин.');
        }
        if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
      }
    }

    confirmDailyQuest(questId) {
      const q = this.questDefs.find(x => x.id === questId);
      if (!q) return;
      const run = () => { this.completeQuest(questId); this.openQuestLog(); };
      if (window.SPIRIT_GUARD) window.SPIRIT_GUARD.requireParentPin(q.title, run);
      else run();
    }

    openQuestLog() {
      const list = document.getElementById('sp-qlog-list');
      list.innerHTML = this.questDefs.map(q => {
        const done = this.progress.completedQuests.includes(q.id);
        const open = this.progress.unlockedRooms.includes(q.room);
        return `
          <div class="sp-qlog-row ${done ? 'done' : ''}">
            <div style="display:flex; align-items:center; gap:9px;">
              ${done ? this.icon('check', 16) : (open ? this.icon('star', 16) : this.icon('lock', 16))}
              <div>
                <div style="font-weight:800; font-size:0.86rem;">${q.title}</div>
                <div style="font-size:0.74rem; color:#fde68a;">Нагорода: +${q.coins} монет, +${q.xp} XP</div>
              </div>
            </div>
            ${!done && q.isDaily
              ? `<button class="sp-glass-pill sp-glass-btn sp-glass-accent" onclick="window.roblox3D.confirmDailyQuest('${q.id}')">Підтвердити (PIN)</button>`
              : (!done && open ? `<button class="sp-glass-pill sp-glass-btn" onclick="document.getElementById('sp-qlog-sheet').style.display='none'; window.roblox3D.switchRoom('${q.room}')">Перейти</button>` : '')}
          </div>`;
      }).join('');
      document.getElementById('sp-qlog-sheet').style.display = 'flex';
    }

    updateQuestBanner() {
      const el = document.getElementById('sp-quest-text');
      const qCount = document.getElementById('sp-quests-count');
      if (qCount) qCount.textContent = this.progress.completedQuests.length;
      const roomPuzzles = this.getRoomPuzzles(this.currentRoom);
      if (el && roomPuzzles.length > 0 && window.SPIRIT_REWARDS) {
        const solved = this.getSolvedRoomPuzzlesCount(this.currentRoom);
        const levelDone = (window.SPIRIT_REWARDS.data.completedLevels || []).includes(this.currentRoom);
        if (!levelDone) {
          el.textContent = solved < roomPuzzles.length
            ? `Головоломки рівня: ${solved}/${roomPuzzles.length} — збери всі фрагменти, щоб відкрити Золоте Сховище!`
            : `Усі ${roomPuzzles.length} фрагменти зібрано! Іди в кінець локації та відкрий Золоте Сховище!`;
          return;
        }
      }
      const nextHere = this.questDefs.find(q => q.room === this.currentRoom && !q.isDaily && !this.progress.completedQuests.includes(q.id));
      const nextAny = nextHere || this.questDefs.find(q => this.progress.unlockedRooms.includes(q.room) && !this.progress.completedQuests.includes(q.id));
      if (el) el.textContent = nextAny ? nextAny.title : 'Досліджуй усі мега-локації та збирай 16 фрагментів Карти для Реальних Подарунків!';
    }

    openWardrobeModal() {
      const dGrid = document.getElementById('sp-wardrobe-danika-grid');
      const bGrid = document.getElementById('sp-wardrobe-bruno-grid');
      document.getElementById('sp-d-outfit-cnt').textContent = this.wardrobeCatalog.danika.length;
      document.getElementById('sp-b-outfit-cnt').textContent = this.wardrobeCatalog.bruno.length;
      dGrid.innerHTML = this.wardrobeCatalog.danika.map(d => {
        const unlocked = this.progress.unlockedOutfits.includes(d.id);
        const active = this.player.outfitId === d.id ? 'active' : '';
        return `<div class="sp-w-item ${active} ${unlocked ? '' : 'locked'}" onclick="window.roblox3D.selectDanikaOutfit('${d.id}')">
          <img src="${d.thumb || this.dataUrls['outfit_' + d.id] || d.src}" loading="lazy" style="width:68px;height:80px;object-fit:contain;">
          <div style="font-weight:800;font-size:0.74rem;margin-top:4px;">${d.title}</div>
          <div style="font-size:0.68rem;color:${unlocked ? '#4ade80' : '#fde68a'};margin-top:2px;">${unlocked ? (active ? 'Надіто' : 'Одягнути') : `${d.cost} монет • Рів.${d.reqLevel}`}</div>
        </div>`;
      }).join('');
      bGrid.innerHTML = this.wardrobeCatalog.bruno.map(b => {
        const unlocked = this.progress.unlockedBrunoSkins.includes(b.id);
        const active = this.bruno.skinId === b.id ? 'active' : '';
        return `<div class="sp-w-item ${active} ${unlocked ? '' : 'locked'}" onclick="window.roblox3D.selectBrunoSkin('${b.id}')">
          <img src="${this.dataUrls['bruno_' + b.id] || b.src}" loading="lazy" style="width:68px;height:72px;object-fit:contain;">
          <div style="font-weight:800;font-size:0.74rem;margin-top:4px;">${b.title}</div>
          <div style="font-size:0.68rem;color:${unlocked ? '#4ade80' : '#fde68a'};margin-top:2px;">${unlocked ? (active ? 'Надіто' : 'Одягнути') : `${b.cost} монет • Рів.${b.reqLevel}`}</div>
        </div>`;
      }).join('');
      document.getElementById('sp-wardrobe-sheet').style.display = 'flex';
    }

    selectDanikaOutfit(id) {
      const item = this.wardrobeCatalog.danika.find(d => d.id === id);
      if (!item) return;
      if (!this.progress.unlockedOutfits.includes(id)) {
        if (this.getLevel() < item.reqLevel || this.progress.coins < item.cost) { this.showToast(`Потрібен Рівень ${item.reqLevel} та ${item.cost} монет!`); return; }
        this.progress.coins -= item.cost; this.progress.unlockedOutfits.push(id);
      }
      this.ensureOutfitSpriteLoaded(id); this.player.outfitId = id;
      this.saveProgress(); this.syncHUD(); this.openWardrobeModal();
    }

    selectBrunoSkin(id) {
      const item = this.wardrobeCatalog.bruno.find(b => b.id === id);
      if (!item) return;
      if (!this.progress.unlockedBrunoSkins.includes(id)) {
        if (this.getLevel() < item.reqLevel || this.progress.coins < item.cost) { this.showToast(`Потрібен Рівень ${item.reqLevel} та ${item.cost} монет!`); return; }
        this.progress.coins -= item.cost; this.progress.unlockedBrunoSkins.push(id);
      }
      this.ensureBrunoSpriteLoaded(id); this.bruno.skinId = id;
      this.saveProgress(); this.syncHUD(); this.openWardrobeModal();
    }

    triggerShake(mag = 8, dur = 0.2) {
      this.shake.mag = Math.max(this.shake.mag, mag);
      this.shake.timer = Math.max(this.shake.timer, dur);
    }

    collectCoinWithCombo(x, y, baseAmount = 5, customLabel = null) {
      if (this.coinCombo.timer > 0) this.coinCombo.count++;
      else this.coinCombo.count = 1;
      this.coinCombo.timer = 2.4;
      const bonus = this.coinCombo.count >= 5 ? 5 : (this.coinCombo.count >= 3 ? 2 : 0);
      const total = baseAmount + bonus;
      this.awardCoins(total);
      this.spawnSparkleBurst(x, y, this.coinCombo.count >= 3 ? '#38bdf8' : '#fde047', 10);
      const lbl = customLabel || (this.coinCombo.count >= 2 ? `+${total} монет (Комбо x${this.coinCombo.count}!)` : `+${total} монет`);
      this.addFloatingText(x, y - 34, lbl, this.coinCombo.count >= 3 ? '#7dd3fc' : '#fde047');
      if (window.soundFX && window.soundFX.playSparkle) window.soundFX.playSparkle();
    }

    jump() {
      if (this.player.stairClimb || this.atlasMode) return;
      if (this.player.onGround || this.player.coyoteTimer > 0) {
        this.player.vy = -960;
        this.player.onGround = false;
        this.player.coyoteTimer = 0;
        this.player.jumpsLeft = 1;
        this.spawnSparkleBurst(this.player.x, this.player.y - 6, 'rgba(255,251,235,0.85)', 8);
        if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
      } else if (this.player.jumpsLeft > 0) {
        this.player.vy = -840;
        this.player.jumpsLeft = 0;
        this.spawnSparkleBurst(this.player.x, this.player.y - 12, '#38bdf8', 16);
        this.addFloatingText(this.player.x, this.player.y - 140, 'Подвійний стрибок!', '#7dd3fc');
        if (window.soundFX && window.soundFX.playWhoosh) window.soundFX.playWhoosh();
      }
    }

    useOrMagic() {
      if (this.atlasMode) return;
      if (this.heldBall) { this.shootHeldBall(); return; }
      if (this.nearPuzzle) { this.openNearPuzzle(); return; }
      if (this.nearLever) { this.pullNearLever(); return; }
      if (this.nearHazard) { this.cleanNearHazard(); return; }
      if (this.nearProp) { this.interactWithProp(); return; }
      if (this.nearNpc) { this.talkToNearNpc(); return; }
      if (this.nearDoor) { this.useNearDoor(); return; }
      if (this.nearSecret) { this.collectNearSecret(); return; }
      if (this.nearestStation) { this.triggerNearestStation(); return; }
      if (this.nearStairInfo) { this.startAutoStairClimb(); return; }
      this.player.actionTimer = 0.6;
      this.spawnSparkleBurst(this.player.x + this.player.facing * 90, this.player.y - 120, '#fde047', 18);
    }

    commandBrunoTrick(customText) {
      this.bruno.flipTimer = 0.85; this.bruno.barkBubbleTimer = 2.4;
      this.bruno.barkText = customText || 'Гав-гав! Супер-сальто!';
      this.spawnSparkleBurst(this.bruno.x, this.bruno.y - 70, '#38bdf8', 16);
      if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
    }

    toggleCameraZoom() {
      this.camera.zoomMode = this.camera.zoomMode === 'follow' ? 'wide' : 'follow';
    }

    // ------------------------------------------------------------------------
    // ОНОВЛЕННЯ СВІТУ (60 FPS)
    // ------------------------------------------------------------------------
    startLoop() {
      if (this.animFrameId) cancelAnimationFrame(this.animFrameId);
      this.lastTime = performance.now();
      const loop = (now) => {
        if (!this.isOpen) return;
        const dt = Math.min((now - this.lastTime) / 1000, 0.05);
        this.lastTime = now;
        const modalPaused = Boolean(
          (window.SPIRIT_CHALKBOARD && window.SPIRIT_CHALKBOARD.isOpen) ||
          (window.SPIRIT_GLOBE && window.SPIRIT_GLOBE.isOpen) ||
          (window.SPIRIT_MUSIC_NOTES && window.SPIRIT_MUSIC_NOTES.isOpen) ||
          (window.SPIRIT_EXHIBITS && window.SPIRIT_EXHIBITS.isOpen) ||
          (window.SPIRIT_LEARNING_HUB && window.SPIRIT_LEARNING_HUB.isOpen) ||
          (window.SPIRIT_SCHOOL_PLUS && window.SPIRIT_SCHOOL_PLUS.isOpen) ||
          (window.SPIRIT_GUARD && window.SPIRIT_GUARD.isOpen) ||
          (window.SPIRIT_ARCADE && window.SPIRIT_ARCADE.isModalOpen) ||
          (window.SPIRIT_POKEMON && window.SPIRIT_POKEMON.isModalOpen)
        );
        if (!modalPaused) {
          this.update(dt);
          this.render();
        }
        this.animFrameId = requestAnimationFrame(loop);
      };
      this.animFrameId = requestAnimationFrame(loop);
    }

    update(dt) {
      // Плавний кінематографічний перехід (затемнення/проявлення) між локаціями
      if (this.roomFade && this.roomFade.phase !== 'idle') {
        if (this.roomFade.phase === 'out') {
          this.roomFade.alpha = Math.min(1, this.roomFade.alpha + dt * 3.8);
          if (this.roomFade.alpha >= 1) {
            const cb = this.roomFade.onMid;
            this.roomFade.onMid = null;
            if (cb) cb();
            this.roomFade.phase = 'in';
          }
          return;
        } else if (this.roomFade.phase === 'in') {
          this.roomFade.alpha = Math.max(0, this.roomFade.alpha - dt * 3.2);
          if (this.roomFade.alpha <= 0) this.roomFade.phase = 'idle';
        }
      }

      if (this.atlasMode) {
        if (this.atlasWalk) {
          const aw = this.atlasWalk;
          const a = this.locations[aw.pathIds[aw.segIdx]].mapNode;
          const b = this.locations[aw.pathIds[aw.segIdx + 1]].mapNode;
          const dist = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
          aw.t += (22 * dt) / dist; aw.walkTimer += dt * 12;
          if (aw.t >= 1) {
            aw.segIdx++; aw.t = 0;
            if (aw.segIdx >= aw.pathIds.length - 1) {
              const dest = aw.targetRoomId; this.atlasWalk = null;
              this.toggleAtlasMap(false); this.switchRoom(dest, 880, null, false);
            }
          }
        }
        return;
      }

      const cfg = this.locations[this.currentRoom];
      if (!cfg) return;

      let moveX = this.joyVec.x, moveY = this.joyVec.y;
      if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveX -= 1;
      if (this.keys['KeyD'] || this.keys['ArrowRight']) moveX += 1;
      if (this.keys['KeyW'] || this.keys['ArrowUp']) moveY -= 1;
      if (this.keys['KeyS'] || this.keys['ArrowDown']) moveY += 1;
      moveX = Math.max(-1, Math.min(1, moveX));
      if (Math.abs(moveX) > 0.15) { this.player.navTarget = null; this.closeDialog(); }

      if (this.player.stairClimb) {
        const sc = this.player.stairClimb;
        const a = sc.points[sc.segIdx], b = sc.points[sc.segIdx + 1];
        const segLen = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
        sc.t += (350 * dt) / segLen;
        this.player.facing = (b.x - a.x) >= 0 ? 1 : -1;
        this.player.walkTimer += dt * 10.5;
        this.player.vx = (b.x - a.x) >= 0 ? 200 : -200;
        if (sc.t >= 1) {
          this.player.x = b.x; this.player.y = b.y; sc.segIdx++; sc.t = 0;
          if (sc.segIdx >= sc.points.length - 1) {
            const qId = sc.onFinishQuest;
            // Надійне вирівнювання на 2-му поверсі, щоб Даніка НІКОЛИ не падала в кінці сходів!
            if (sc.dir === 1) {
              const upperPlat = (cfg.platforms || []).find(p =>
                !p.isTrampoline &&
                Math.abs(p.y - this.player.y) < 110 &&
                this.player.x >= p.x1 - 120 && this.player.x <= p.x2 + 120
              );
              if (upperPlat) {
                this.player.y = upperPlat.y;
                this.player.x = Math.max(upperPlat.x1 + 36, Math.min(upperPlat.x2 - 36, this.player.x));
              }
            } else {
              this.player.y = cfg.groundY;
            }
            this.player.stairClimb = null; this.player.vx = 0; this.player.vy = 0; this.player.onGround = true;
            if (qId) this.completeQuest(qId);
          }
        } else {
          this.player.x = a.x + (b.x - a.x) * sc.t;
          this.player.y = a.y + (b.y - a.y) * sc.t;
        }
      } else {
        if (this.player.navTarget) {
          const dx = this.player.navTarget.x - this.player.x;
          if (Math.abs(dx) > 22) moveX = Math.sign(dx); else this.player.navTarget = null;
        }
        const nearStair = this.findNearbyStair();
        this.nearStairInfo = nearStair;
        if (nearStair) {
          if (nearStair.dir === 1 && moveY < -0.45) { this.startAutoStairClimb(nearStair); return; }
          else if (nearStair.dir === -1 && moveY > 0.45) { this.startAutoStairClimb(nearStair); return; }
        }

        // М'який бортик балкона на 2-му поверсі: Даніка не падає випадково з краю, а спокійно спускається сходами!
        const standingPlat = (this.player.onGround && Math.abs(this.player.y - cfg.groundY) > 30)
          ? (cfg.platforms || []).find(p => !p.isTrampoline && Math.abs(this.player.y - p.y) < 16 && this.player.x >= p.x1 - 10 && this.player.x <= p.x2 + 10)
          : null;

        if (this.shake.timer > 0) this.shake.timer = Math.max(0, this.shake.timer - dt);
        if (this.coinCombo.timer > 0) this.coinCombo.timer = Math.max(0, this.coinCombo.timer - dt);

        const runSpd = 375;
        this.player.vx = moveX * runSpd;
        if (Math.abs(moveX) > 0.1) { this.player.facing = moveX > 0 ? 1 : -1; this.player.walkTimer += dt * 10.4; }
        else this.player.walkTimer = 0;
        if (this.player.actionTimer > 0) this.player.actionTimer = Math.max(0, this.player.actionTimer - dt);

        const prevY = this.player.y;
        const wasOnGround = this.player.onGround;
        if (wasOnGround) { this.player.coyoteTimer = 0.13; this.player.jumpsLeft = 2; }
        else if (this.player.coyoteTimer > 0) this.player.coyoteTimer = Math.max(0, this.player.coyoteTimer - dt);

        let nextX = Math.max(95, Math.min(this.WORLD_W - 95, this.player.x + this.player.vx * dt));
        if (standingPlat && moveY <= 0.55) {
          const safeMin = standingPlat.x1 + 22;
          const safeMax = standingPlat.x2 - 22;
          if (safeMax > safeMin) nextX = Math.max(safeMin, Math.min(safeMax, nextX));
        }
        this.player.x = nextX;
        this.player.vy += 2250 * dt; this.player.y += this.player.vy * dt;

        let landed = false;
        const dropThrough = moveY > 0.65 && !nearStair;
        const dynPlats = ((window.SPIRIT_ARCADE && window.SPIRIT_ARCADE.getDynamicPlatforms) ? window.SPIRIT_ARCADE.getDynamicPlatforms() : [])
          .concat((window.SPIRIT_POKEMON && window.SPIRIT_POKEMON.getDynamicPlatforms) ? window.SPIRIT_POKEMON.getDynamicPlatforms() : []);
        const allPlats = (cfg.platforms || []).concat(dynPlats);
        if (!dropThrough && this.player.vy >= 0) {
          for (const p of allPlats) {
            if (this.player.x >= p.x1 && this.player.x <= p.x2 && prevY <= p.y + 28 && this.player.y >= p.y) {
              this.player.y = p.y;
              if (p.isTrampoline) {
                this.player.vy = -1280; this.player.onGround = false; this.player.jumpsLeft = 1;
                this.triggerShake(6, 0.16);
                this.spawnSparkleBurst(this.player.x, this.player.y, '#fde047', 14);
                if (window.soundFX && window.soundFX.playWhoosh) window.soundFX.playWhoosh();
              } else {
                this.player.vy = 0; this.player.onGround = true; this.player.jumpsLeft = 2;
              }
              landed = true; break;
            }
          }
        }
        if (!landed && this.player.y >= cfg.groundY) {
          this.player.y = cfg.groundY; this.player.vy = 0; this.player.onGround = true; this.player.jumpsLeft = 2;
        } else if (!landed && this.player.y < cfg.groundY) {
          this.player.onGround = false;
        }
        if (!wasOnGround && this.player.onGround) {
          this.spawnSparkleBurst(this.player.x, this.player.y - 4, 'rgba(255,251,235,0.75)', 6);
        }

        // БЕЗШОВНИЙ АВТО-ПЕРЕХІД (тільки у ВІДКРИТІ локації!)
        if (this.edgeTransitionCooldown > 0) this.edgeTransitionCooldown = Math.max(0, this.edgeTransitionCooldown - dt);
        if (this.edgeTransitionCooldown <= 0 && (!this.roomFade || this.roomFade.phase === 'idle') && Math.abs(this.player.y - cfg.groundY) < 60) {
          const rightDoor = (cfg.doors || []).find(d => d.x >= this.WORLD_W - 360 && !d.needKey && d.targetRoom);
          const leftDoor  = (cfg.doors || []).find(d => d.x <= 360 && !d.needKey && d.targetRoom);
          if (rightDoor && this.player.x >= this.WORLD_W - 120 && this.player.vx > 20) {
            this.edgeTransitionCooldown = 1.6;
            if (this.progress.unlockedRooms.includes(rightDoor.targetRoom)) {
              this.switchRoom(rightDoor.targetRoom, rightDoor.targetX, rightDoor.targetY, false);
              return;
            } else {
              const tLoc = this.locations[rightDoor.targetRoom];
              this.showToast(`Локація «${tLoc ? tLoc.shortName : rightDoor.targetRoom}» ще замкнена! Відкрий її на Карті!`);
            }
          } else if (leftDoor && this.player.x <= 120 && this.player.vx < -20) {
            this.edgeTransitionCooldown = 1.6;
            if (this.progress.unlockedRooms.includes(leftDoor.targetRoom)) {
              this.switchRoom(leftDoor.targetRoom, leftDoor.targetX, leftDoor.targetY, false);
              return;
            } else {
              const tLoc = this.locations[leftDoor.targetRoom];
              this.showToast(`Локація «${tLoc ? tLoc.shortName : leftDoor.targetRoom}» ще замкнена! Відкрий її на Карті!`);
            }
          }
        }
      }

      // Бруно біжить слідом
      const bdx = (this.player.x - this.player.facing * 130) - this.bruno.x;
      const bdy = this.player.y - this.bruno.y;
      const bDist = Math.hypot(bdx, bdy);
      if (bDist > 20) {
        const step = Math.min(bDist, 410 * dt);
        this.bruno.x += (bdx / bDist) * step; this.bruno.y += (bdy / bDist) * step;
        if (Math.abs(bdx) > 8) this.bruno.facing = bdx > 0 ? 1 : -1;
        this.bruno.walkTimer += dt * 12.5; this.bruno.isMoving = true;
      } else { this.bruno.isMoving = false; this.bruno.walkTimer = 0; }
      if (this.bruno.flipTimer > 0) this.bruno.flipTimer = Math.max(0, this.bruno.flipTimer - dt);
      if (this.bruno.barkBubbleTimer > 0) this.bruno.barkBubbleTimer = Math.max(0, this.bruno.barkBubbleTimer - dt);

      let lx = this.bruno.x, ly = this.bruno.y;
      this.companionPets.forEach((pet, idx) => {
        const dx = (lx - this.player.facing * (95 + idx * 12)) - pet.x;
        if (Math.abs(dx) > 20) { pet.x += Math.sign(dx) * Math.min(Math.abs(dx), 370 * dt); pet.facing = dx > 0 ? 1 : -1; pet.hopPhase += dt * 11; }
        else pet.hopPhase = 0;
        pet.y += (ly - pet.y) * Math.min(1, 8 * dt); lx = pet.x; ly = pet.y;
      });

      for (let i = this.droppedCoins.length - 1; i >= 0; i--) {
        const c = this.droppedCoins[i];
        if (!c.grounded) {
          c.vy += 1500 * dt; c.x += c.vx * dt; c.y += c.vy * dt;
          if (c.y >= cfg.groundY - 25) { c.y = cfg.groundY - 25; c.vy = -c.vy * 0.35; c.vx *= 0.6; if (Math.abs(c.vy) < 60) c.grounded = true; }
        }
        if (Math.hypot(c.x - this.player.x, c.y - (this.player.y - 95)) < 115) {
          this.droppedCoins.splice(i, 1);
          this.collectCoinWithCombo(c.x, c.y, 5);
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i]; p.life -= dt; p.vy += 360 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i]; ft.life -= dt; ft.y -= 50 * dt;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }

      // Анімоване патрулювання рухомих NPC по парку!
      (cfg.npcs || []).forEach(npc => {
        if (typeof npc.patrolMin === 'number' && typeof npc.patrolMax === 'number') {
          const nearPlayer = Math.hypot(npc.x - this.player.x, npc.y - this.player.y) < 220;
          if (!nearPlayer) {
            npc.x += (npc.facing || 1) * (npc.speed || 65) * dt;
            npc._walkPhase = (npc._walkPhase || 0) + dt * 9;
            if (npc.x >= npc.patrolMax) { npc.x = npc.patrolMax; npc.facing = -1; }
            if (npc.x <= npc.patrolMin) { npc.x = npc.patrolMin; npc.facing = 1; }
          } else {
            npc._walkPhase = 0;
          }
        }
      });

      // Фізика пасток у Мега-Парку (какашки, сміття, ями/річка, колючі кущі)
      if (this.hurtCooldown > 0) this.hurtCooldown = Math.max(0, this.hurtCooldown - dt);
      let foundNearHazard = null;
      (cfg.hazards || []).forEach(hz => {
        const cleared = this.progress.clearedHazards && this.progress.clearedHazards[hz.id];
        const bridged = hz.bridgeLeverId && this.progress.pulledLevers && this.progress.pulledLevers[hz.bridgeLeverId];
        if (cleared || bridged) return;
        const dx = Math.abs(this.player.x - hz.x);
        const onFloor = Math.abs(this.player.y - hz.y) < 35;

        if (hz.cleanable && dx < 100 && onFloor) {
          foundNearHazard = hz;
        }
        if (this.hurtCooldown <= 0 && onFloor && dx < (hz.w * 0.42)) {
          this.hurtCooldown = 1.25;
          const pushDir = this.player.x < hz.x ? -1 : 1;
          this.player.vx = pushDir * 360;
          this.player.vy = -520;
          this.player.onGround = false;
          this.player.x = Math.max(100, this.player.x + pushDir * (hz.w * 0.55));
          const msg = hz.type === 'poop' ? 'Фууу! Собача какашка — перестрибни або прибери!'
            : hz.type === 'trash' ? 'Ой, сміття на стежці — прибери його в урну!'
            : hz.type === 'thorns' ? 'Колючий кущ — стрибай на грибочок і йди по гілках!'
            : (hz.isRiver ? 'Глибока річка — потягни важіль містка або стрибай по каменях!' : 'Обережно, ямка — перестрибни!');
          this.addFloatingText(this.player.x, this.player.y - 140, msg.split('—')[0].trim(), '#fda4af');
          this.showToast(msg);
          if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
        }
      });
      this.nearHazard = foundNearHazard;

      // Важелі містків
      this.nearLever = (cfg.levers || []).find(lv =>
        !(this.progress.pulledLevers && this.progress.pulledLevers[lv.id]) &&
        Math.hypot(lv.x - this.player.x, lv.y - this.player.y) < 105
      ) || null;

      // Показ поточної зони у заголовку, якщо це Мега-локація (Мега-Парк або Мега-Меркадона)
      const megaMod = cfg.megaDataKey ? window[cfg.megaDataKey] : (cfg.isMegaPark ? window.MEGA_PARK_DATA : null);
      if (cfg.isMegaPark && megaMod && megaMod.getBiomeAt) {
        const b = megaMod.getBiomeAt(this.player.x);
        const pct = Math.min(100, Math.round((this.player.x / this.WORLD_W) * 100));
        const tEl = document.getElementById('sp-room-title');
        if (tEl) tEl.textContent = `${b.name} (${pct}%)`;
      }

      // Фізика живих інтерактивних предметів (ведення баскетбольного м'яча, кидок у кільце, дзвоники!)
      if (this.hoopSwishTimer > 0) this.hoopSwishTimer = Math.max(0, this.hoopSwishTimer - dt);
      const hoop = this.getActiveBasketballHoop();
      let nearP = null;
      (this.activeProps || []).forEach(pr => {
        if (pr.popped) return;
        if (pr.animTimer > 0) pr.animTimer = Math.max(0, pr.animTimer - dt);
        if (pr.type === 'ball') {
          if (pr.heldByDanika) {
            const walking = Math.abs(this.player.vx) > 20;
            const dribbleY = walking ? Math.abs(Math.sin(this.player.walkTimer * 0.9)) * 22 : Math.sin(performance.now() * 0.005) * 4;
            pr.x = this.player.x + this.player.facing * 46;
            pr.y = this.player.y - 84 + dribbleY;
            pr.rollAngle = (pr.rollAngle || 0) + (walking ? this.player.facing * dt * 6 : 0);
          } else if (Math.abs(pr.vx) > 5 || pr.y < pr.baseY) {
            const prevY = pr.y;
            pr.vy += 1550 * dt;
            pr.x = Math.max(100, Math.min(this.WORLD_W - 100, pr.x + pr.vx * dt));
            pr.y += pr.vy * dt;
            pr.rollAngle = (pr.rollAngle || 0) + pr.vx * dt * 0.025;

            // Перевірка влучання м'яча в баскетбольне кільце!
            if (hoop && !pr.scoredThisShot) {
              const dxH = pr.x - hoop.x;
              if (pr.vy > 0 && prevY <= hoop.y + 22 && pr.y >= hoop.y - 16 && Math.abs(dxH) <= hoop.rimRadius + 10) {
                pr.scoredThisShot = true;
                pr.vx *= 0.2;
                pr.vy = Math.min(pr.vy, 300);
                this.hoopSwishTimer = 1.05;
                this.basketsScored = (this.basketsScored || 0) + 1;
                this.awardCoins(25);
                this.awardXP(20);
                this.spawnSparkleBurst(hoop.x, hoop.y, '#fde047', 34);
                this.spawnCoinFountain(hoop.x, hoop.y + 30, 5);
                if (window.confetti) window.confetti({ particleCount: 70, spread: 75 });
                if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
                this.addFloatingText(hoop.x, hoop.y - 60, `СВІШ! ГОЛ №${this.basketsScored}! +25 монет`, '#fde047');
                this.commandBrunoTrick('Гав-гав! Влучний кидок, Даніко!');
                this.triggerShake(8, 0.2);
                if (window.SPIRIT_ARCADE) window.SPIRIT_ARCADE.onBasketScored();
                if (this.basketsScored % 3 === 0) {
                  this.awardCoins(50);
                  this.showToast(`Чемпіонка Баскетболу (${this.basketsScored} голів)! Бонус +50 монет!`);
                  if (window.SPIRIT_REWARDS) window.SPIRIT_REWARDS.recordLearning('Баскетбол', `Закинула ${this.basketsScored} м’ячів у шкільне кільце!`);
                } else {
                  this.showToast(`ГОЛ у кільце! +25 монет! (Усього голів: ${this.basketsScored})`);
                }
              } else if (Math.abs(pr.y - hoop.y) < 30 && Math.abs(dxH) > hoop.rimRadius + 10 && Math.abs(dxH) < hoop.rimRadius + 40) {
                pr.vy = -Math.abs(pr.vy) * 0.52;
                pr.vx = (dxH < 0 ? -1 : 1) * 230;
                if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
              }
            }

            if (pr.y >= pr.baseY) {
              pr.y = pr.baseY;
              pr.vy = -pr.vy * 0.56;
              pr.vx *= 0.82;
              if (Math.abs(pr.vy) < 42) pr.vy = 0;
              if (Math.abs(pr.vx) < 12) pr.vx = 0;
            }
          }
        }
        if (!pr.heldByDanika && Math.hypot(pr.x - this.player.x, pr.y - this.player.y) < 95) {
          nearP = pr;
        }
      });
      this.nearProp = nearP;

      // Пухнастий пил з-під ніжок при ходьбі Даніки
      if ((Math.abs(this.player.vx) > 40 || this.player.stairClimb) && this.player.onGround) {
        this.dustTimer += dt;
        if (this.dustTimer >= 0.22) {
          this.dustTimer = 0;
          this.particles.push({
            x: this.player.x - this.player.facing * 18,
            y: this.player.y - 8,
            vx: -this.player.facing * (35 + Math.random() * 40),
            vy: -45 - Math.random() * 35,
            size: 5 + Math.random() * 4,
            color: 'rgba(255, 251, 235, 0.72)',
            life: 0.42
          });
        }
      }

      // Точний компактний радіус взаємодії (щоб предмети не пересікалися!) + показ ЛИШЕ ОДНІЄЇ найближчої кнопки дії
      const pickClosest = (arr, maxD, yOff = 0) => {
        let best = null, bd = maxD;
        for (const item of arr) {
          const d = Math.hypot(item.x - this.player.x, (item.y - yOff) - this.player.y);
          if (d < bd) { bd = d; best = item; }
        }
        return best;
      };
      const roomPuzzles = this.getRoomPuzzles(this.currentRoom).filter(pz => !(window.SPIRIT_REWARDS && window.SPIRIT_REWARDS.hasShard(pz.shardId)));
      this.nearPuzzle = pickClosest(roomPuzzles, 110);
      this.nearNpc = pickClosest(cfg.npcs || [], 110);
      this.nearDoor = pickClosest((cfg.doors || []).filter(d => !d.hidden), 105);
      this.nearSecret = pickClosest((cfg.secrets || []).filter(s => !s.invisible && !this.progress.foundSecrets[s.id]), 95, -80);
      this.nearestStation = pickClosest(cfg.stations || [], 110);

      // Обираємо 1 єдину найголовнішу дію, щоб на екрані ніколи не накладалися стопки кнопок!
      const nearHoopNow = hoop && Math.abs(this.player.x - hoop.x) < 760;
      const propLabel = this.heldBall
        ? (nearHoopNow ? 'Кинути м’яч у кільце!' : 'Кинути м’яч!')
        : (this.nearProp ? this.nearProp.label : '');
      const doorLocked = this.nearDoor && this.nearDoor.needKey && !this.progress.openedDoors[this.nearDoor.id];

      const ctxOrder = [
        { id: 'sp-prop-btn',     lbl: 'sp-prop-label',     show: Boolean(this.heldBall),    txt: propLabel },
        { id: 'sp-puzzle-btn',   lbl: 'sp-puzzle-label',   show: Boolean(this.nearPuzzle),  txt: this.nearPuzzle ? `Головоломка: ${this.nearPuzzle.title}` : '' },
        { id: 'sp-npc-btn',      lbl: 'sp-npc-label',      show: Boolean(this.nearNpc),     txt: this.nearNpc ? `Поговорити: ${this.nearNpc.name}` : '' },
        { id: 'sp-door-btn',     lbl: 'sp-door-label',     show: Boolean(this.nearDoor),    txt: this.nearDoor ? (doorLocked ? `Відімкнути: ${this.nearDoor.label}` : this.nearDoor.label) : '' },
        { id: 'sp-secret-btn',   lbl: 'sp-secret-label',   show: Boolean(this.nearSecret),  txt: 'Оглянути схованку!' },
        { id: 'sp-lever-btn',    lbl: 'sp-lever-label',    show: Boolean(this.nearLever),   txt: this.nearLever ? this.nearLever.label : '' },
        { id: 'sp-hazard-btn',   lbl: 'sp-hazard-label',   show: Boolean(this.nearHazard),  txt: this.nearHazard ? this.nearHazard.label : '' },
        { id: 'sp-prop-btn',     lbl: 'sp-prop-label',     show: Boolean(this.nearProp),    txt: propLabel },
        { id: 'sp-interact-btn', lbl: 'sp-interact-label', show: Boolean(this.nearestStation), txt: this.nearestStation ? this.nearestStation.prompt : '' },
        { id: 'sp-stair-btn',    lbl: 'sp-stair-label',    show: Boolean(this.nearStairInfo),  txt: this.nearStairInfo ? this.nearStairInfo.label : '' }
      ];
      let chosenId = null;
      if (!this.player.stairClimb) {
        const winner = ctxOrder.find(c => c.show);
        if (winner) {
          chosenId = winner.id;
          const lblEl = document.getElementById(winner.lbl);
          if (lblEl && winner.txt) lblEl.textContent = winner.txt;
        }
      }
      ['sp-puzzle-btn', 'sp-prop-btn', 'sp-lever-btn', 'sp-hazard-btn', 'sp-npc-btn', 'sp-door-btn', 'sp-secret-btn', 'sp-stair-btn', 'sp-interact-btn'].forEach(btnId => {
        const el = document.getElementById(btnId);
        if (el) el.style.display = (btnId === chosenId) ? 'flex' : 'none';
      });

      if (window.SPIRIT_ARCADE) window.SPIRIT_ARCADE.update(dt, this);
      if (window.SPIRIT_POKEMON) window.SPIRIT_POKEMON.update(dt, this);
    }

    // ------------------------------------------------------------------------
    // РЕНДЕРИНГ СВІТУ (NPC, ДВЕРІ, СХОВАНКИ, 8-КАДРОВА ДАНІКА ТА БРУНО)
    // ------------------------------------------------------------------------
    render() {
      if (!this.ctx || !this.canvas) return;
      if (this.atlasMode) { this.renderAtlasMap(this.ctx, this.canvas.width, this.canvas.height); return; }

      const ctx = this.ctx, sw = this.canvas.width, sh = this.canvas.height;
      ctx.fillStyle = '#0b1220'; ctx.fillRect(0, 0, sw, sh);

      const scale = this.camera.zoomMode === 'wide'
        ? Math.min(sw / 2400, sh / WORLD_H)
        : Math.max(sh / WORLD_H, sw / 2120);

      const viewW = sw / scale, viewH = sh / scale;
      const targetCamX = Math.max(0, Math.min(this.WORLD_W - viewW, this.player.x - viewW * 0.5));
      const targetCamY = Math.max(0, Math.min(WORLD_H - viewH, (this.player.y - 160) - viewH * 0.55));
      this.camera.x += (targetCamX - this.camera.x) * 0.12;
      this.camera.y += (targetCamY - this.camera.y) * 0.12;
      const offsetX = Math.max(0, (sw - this.WORLD_W * scale) * 0.5);
      const offsetY = Math.max(0, (sh - WORLD_H * scale) * 0.5);
      this._renderTransform = { scale, offsetX, offsetY, camX: this.camera.x, camY: this.camera.y };

      const shakeX = this.shake.timer > 0 ? (Math.random() - 0.5) * 2 * this.shake.mag : 0;
      const shakeY = this.shake.timer > 0 ? (Math.random() - 0.5) * 2 * this.shake.mag : 0;
      ctx.save();
      ctx.translate(offsetX + shakeX, offsetY + shakeY);
      ctx.scale(scale, scale);
      ctx.translate(-this.camera.x, -this.camera.y);

      const cfg = this.locations[this.currentRoom];
      const megaMod = cfg && (cfg.megaDataKey ? window[cfg.megaDataKey] : (cfg.isMegaPark ? window.MEGA_PARK_DATA : null));
      if (cfg && cfg.isMegaPark && megaMod) {
        if (megaMod.renderWorld) megaMod.renderWorld(ctx, this.camera.x, viewW, WORLD_H, this.progress, this.activeProps);
        else if (megaMod.renderMegaMercadonaWorld) megaMod.renderMegaMercadonaWorld(ctx, this.camera.x, viewW, WORLD_H, this.progress, this.activeProps);
        else if (megaMod.renderMegaParkWorld) megaMod.renderMegaParkWorld(ctx, this.camera.x, viewW, WORLD_H, this.progress, this.activeProps);
      } else {
        const bg = this.bgImages[this.currentRoom];
        if (bg) ctx.drawImage(bg, 0, 0, this.WORLD_W, WORLD_H);
        if (window.SPIRIT_WORLD_PROPS && this.activeProps.length) {
          window.SPIRIT_WORLD_PROPS.renderInteractiveProps(ctx, this.activeProps, this.camera.x, viewW);
        }
      }
      // Живий малюнок/текст крейдою Даніки прямо на реальній зеленій дошці в класі (Зона 2 Мега-Школи)!
      if (this.currentRoom === 'mega_school' && window.SPIRIT_CHALKBOARD && window.SPIRIT_CHALKBOARD.wallImage) {
        ctx.save();
        ctx.globalAlpha = 0.92;
        ctx.drawImage(window.SPIRIT_CHALKBOARD.wallImage, 2738, 694, 725, 270);
        ctx.restore();
      }
      this.renderWorldDoorsAndHints(ctx, cfg);
      this.renderWorldNpcs(ctx, cfg);
      this.renderCoins(ctx);

      this.companionPets.forEach(pet => {
        this.drawCharacterSprite(ctx, this.sprites['pet_' + pet.id], pet.x, pet.y - Math.abs(Math.sin(pet.hopPhase)) * 14, 122, 128, pet.facing, 0, pet.title);
      });
      this.renderBrunoAnimated(ctx);
      this.renderDanikaAnimated(ctx);
      if (window.SPIRIT_ARCADE) window.SPIRIT_ARCADE.renderWorldOverlay(ctx, this, this.camera.x, viewW);
      if (window.SPIRIT_POKEMON) window.SPIRIT_POKEMON.renderOverlay(ctx, this, this.camera.x, viewW);
      this.renderBasketballOverlay(ctx);
      this.renderParticlesAndTexts(ctx);
      ctx.restore();

      // Плавна шторка кінематографічного переходу між кімнатами/локаціями!
      if (this.roomFade && this.roomFade.alpha > 0.01) {
        ctx.save();
        ctx.fillStyle = `rgba(11, 18, 32, ${this.roomFade.alpha.toFixed(3)})`;
        ctx.fillRect(0, 0, sw, sh);
        if (this.roomFade.title) {
          ctx.globalAlpha = this.roomFade.alpha;
          ctx.font = '800 32px "Nunito", sans-serif';
          ctx.fillStyle = '#f8fafc';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(this.roomFade.title, sw * 0.5, sh * 0.5);
        }
        ctx.restore();
      }
    }

    renderBasketballOverlay(ctx) {
      const t = performance.now() * 0.005;
      const hoop = this.getActiveBasketballHoop();

      // 1. Якщо Даніка тримає м'яч — малюємо його просто в її руках поверх тіла!
      if (this.heldBall && window.SPIRIT_WORLD_PROPS) {
        const sp = window.SPIRIT_WORLD_PROPS.propSprites && window.SPIRIT_WORLD_PROPS.propSprites.ball;
        if (sp) {
          window.SPIRIT_WORLD_PROPS.drawWorldProp(ctx, sp, this.heldBall.x, this.heldBall.y + 38, 76, 76, this.heldBall.rollAngle || 0, 1, false);
        }
      }

      if (!hoop) return;

      // 2. Коли Даніка з м'ячем на майданчику — показуємо м'яку золоту пунктирну дугу прицілювання до кільця!
      if (this.heldBall && Math.abs(this.player.x - hoop.x) < 780) {
        const startX = this.player.x + (hoop.x >= this.player.x ? 42 : -42);
        const startY = this.player.y - 125;
        const shot = this.computeShotVelocity(startX, startY, hoop.x, hoop.y - 8);
        const G = 1550;

        ctx.save();
        for (let i = 1; i <= 16; i++) {
          const frac = i / 17;
          const tm = shot.totalT * frac;
          const px = startX + shot.vx * tm;
          const py = startY + shot.vy * tm + 0.5 * G * tm * tm;
          const pulse = 0.45 + 0.35 * Math.sin(t * 2 - i * 0.45);
          ctx.fillStyle = `rgba(253, 224, 71, ${pulse.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(px, py, 6.5 - frac * 2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Сяючий овал-приціл на оранжевому кільці + табличка
        const rPulse = 1 + Math.sin(t * 2.5) * 0.08;
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.92)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(hoop.x, hoop.y, 52 * rPulse, 15 * rPulse, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.font = '800 17px "Nunito", sans-serif';
        const tip = 'Клікни по кільцю або [E] — Кинути!';
        const tw = ctx.measureText(tip).width + 26;
        ctx.fillStyle = 'rgba(11, 18, 32, 0.85)';
        ctx.beginPath(); ctx.roundRect(hoop.x - tw / 2, hoop.y - 180, tw, 32, 10); ctx.fill();
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = '#fef9c3'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(tip, hoop.x, hoop.y - 164);
        ctx.restore();
      }

      // 3. Анімація сітки, що тріпоче при влучанні (SWISH!)
      if (this.hoopSwishTimer > 0) {
        const k = this.hoopSwishTimer / 1.05;
        const sway = Math.sin(t * 14) * 18 * k;
        ctx.save();
        const glow = ctx.createRadialGradient(hoop.x, hoop.y, 10, hoop.x, hoop.y, 92);
        glow.addColorStop(0, `rgba(253, 224, 71, ${(0.75 * k).toFixed(2)})`);
        glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(hoop.x, hoop.y, 92, 0, Math.PI * 2); ctx.fill();

        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.88 * k).toFixed(2)})`;
        ctx.lineWidth = 3;
        for (let s = -3; s <= 3; s++) {
          ctx.beginPath();
          ctx.moveTo(hoop.x + s * 13, hoop.y + 4);
          ctx.quadraticCurveTo(hoop.x + s * 8 + sway, hoop.y + 46, hoop.x + s * 6 + sway * 1.3, hoop.y + 82);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4. Невелике табло рахунку голів над щитом, якщо Даніка вже забила хоча б 1 гол!
      if (this.basketsScored > 0 && this.player.x < 2450) {
        ctx.save();
        ctx.font = '900 18px "Nunito", sans-serif';
        const txt = `Голів: ${this.basketsScored}`;
        const tw = ctx.measureText(txt).width + 24;
        ctx.fillStyle = 'rgba(11, 18, 32, 0.82)';
        ctx.beginPath(); ctx.roundRect(hoop.x - tw / 2, hoop.y - 220, tw, 30, 10); ctx.fill();
        ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = '#bbf7d0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(txt, hoop.x, hoop.y - 205);
        ctx.restore();
      }
    }

    renderWorldNpcs(ctx, cfg) {
      const t = performance.now() * 0.003;
      (cfg.npcs || []).forEach(npc => {
        const sp = this.npcSprites[npc.sprite];
        const walking = Boolean(npc._walkPhase && npc._walkPhase > 0);
        const nearPlayer = Math.hypot(npc.x - this.player.x, npc.y - this.player.y) < 220;
        const face = nearPlayer ? (this.player.x >= npc.x ? 1 : -1) : (npc.facing || 1);
        this.drawArticulatedCharacter(ctx, sp, npc.x, npc.y, 200, 265, face, walking, npc._walkPhase || t, npc.name);

        // Векторний ромб завдання над головою NPC (без емоджі!)
        const done = this.progress.completedQuests.includes(npc.questId);
        if (!done) {
          const ready = npc.needItem && this.hasItem(npc.needItem);
          const py = npc.y - 295 + Math.sin(t * 2) * 6;
          ctx.save();
          ctx.translate(npc.x, py);
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = ready ? '#4ade80' : '#facc15';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.5;
          ctx.fillRect(-10, -10, 20, 20);
          ctx.strokeRect(-10, -10, 20, 20);
          ctx.restore();
        }
      });
    }

    renderWorldDoorsAndHints(ctx, cfg) {
      const t = performance.now() * 0.004;

      // 1. Справжні двері / проходи (приховані двері в малюнку ніяк не підсвічуються!)
      (cfg.doors || []).forEach(d => {
        if (d.hidden) return;
        const locked = d.needKey && !this.progress.openedDoors[d.id];
        ctx.save();
        const grad = ctx.createLinearGradient(d.x, d.y - 220, d.x, d.y);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        grad.addColorStop(1, locked ? 'rgba(244, 114, 182, 0.35)' : 'rgba(74, 222, 128, 0.38)');
        ctx.fillStyle = grad;
        ctx.fillRect(d.x - 44, d.y - 220, 88, 220);

        // Тонка табличка біля дверей, коли Даніка поруч
        if (this.nearDoor && this.nearDoor.id === d.id) {
          ctx.font = '800 19px "Nunito", sans-serif';
          const tw = ctx.measureText(d.label).width + 26;
          ctx.fillStyle = 'rgba(11, 18, 32, 0.82)';
          ctx.beginPath(); ctx.roundRect(d.x - tw / 2, d.y - 250, tw, 32, 10); ctx.fill();
          ctx.strokeStyle = locked ? '#f472b6' : '#4ade80'; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(d.label, d.x, d.y - 234);
        }
        ctx.restore();
      });

      // 2. Станції (м'яке золоте сяйво + статус Замкненого Сховища Рівня для Мега-локацій)
      const roomPuzzles = this.getRoomPuzzles(this.currentRoom);
      const solvedInRoom = this.getSolvedRoomPuzzlesCount(this.currentRoom);
      (cfg.stations || []).forEach(st => {
        const isNear = this.nearestStation && this.nearestStation.id === st.id;
        ctx.save();
        const g = ctx.createRadialGradient(st.x, st.y - 8, 6, st.x, st.y - 8, isNear ? 76 : 46);
        g.addColorStop(0, isNear ? 'rgba(253,224,71,0.5)' : 'rgba(253,224,71,0.2)');
        g.addColorStop(1, 'rgba(253,224,71,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(st.x, st.y - 8, isNear ? 76 : 46, 20, 0, 0, Math.PI * 2); ctx.fill();

        if (st.chestId && roomPuzzles.length > 0) {
          const dist = Math.hypot(st.x - this.player.x, st.y - this.player.y);
          if (dist < 620) {
            const unlocked = solvedInRoom >= roomPuzzles.length;
            const opened = Boolean(this.progress.openedChests[st.chestId]);
            const tag = opened ? 'Сховище Рівня пройдено!'
              : (unlocked ? `Сховище розблоковано! (${solvedInRoom}/${roomPuzzles.length})`
              : `Сховище замкнене: ${solvedInRoom}/${roomPuzzles.length} головоломок`);
            ctx.font = '800 18px "Nunito", sans-serif';
            const tw = ctx.measureText(tag).width + 26;
            ctx.fillStyle = 'rgba(11, 18, 32, 0.86)';
            ctx.beginPath(); ctx.roundRect(st.x - tw / 2, st.y - 166, tw, 32, 10); ctx.fill();
            ctx.strokeStyle = opened ? '#38bdf8' : (unlocked ? '#4ade80' : '#f472b6');
            ctx.lineWidth = 1.8; ctx.stroke();
            ctx.fillStyle = opened ? '#bae6fd' : (unlocked ? '#bbf7d0' : '#fbcfe8');
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(tag, st.x, st.y - 150);
          }
        }
        ctx.restore();
      });

      // 2.5. Мальовані Об'єкти Навчальних Головоломок у стилі Spiritfarer (Сейф, Дошка, Алхімія, Годинник, Пюпітр!)
      roomPuzzles.forEach(pz => {
        const solved = Boolean(window.SPIRIT_REWARDS && window.SPIRIT_REWARDS.hasShard(pz.shardId));
        const dist = Math.hypot(pz.x - this.player.x, pz.y - this.player.y);
        const bob = Math.sin(t * 1.6 + pz.x * 0.01) * 5;
        ctx.save();

        // М'який ореол на підлозі
        const aura = ctx.createRadialGradient(pz.x, pz.y - 10, 10, pz.x, pz.y - 10, solved ? 74 : 108);
        aura.addColorStop(0, solved ? 'rgba(74, 222, 128, 0.36)' : 'rgba(250, 204, 21, 0.48)');
        aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath(); ctx.ellipse(pz.x, pz.y - 8, solved ? 74 : 108, 26, 0, 0, Math.PI * 2); ctx.fill();

        // Легкий золотий промінь світла для нерозв'язаних головоломок
        if (!solved) {
          const beam = ctx.createLinearGradient(pz.x, pz.y - 230, pz.x, pz.y - 10);
          beam.addColorStop(0, 'rgba(250, 204, 21, 0)');
          beam.addColorStop(1, 'rgba(250, 204, 21, 0.22)');
          ctx.fillStyle = beam;
          ctx.fillRect(pz.x - 52, pz.y - 230, 104, 220);
        }

        // Малюємо реальний мальований спрайт артефакту-головоломки!
        const artSp = window.SPIRIT_WORLD_PROPS && window.SPIRIT_WORLD_PROPS.getPuzzleSprite
          ? window.SPIRIT_WORLD_PROPS.getPuzzleSprite(pz.kind) : null;
        if (artSp && window.SPIRIT_WORLD_PROPS.drawWorldProp) {
          const scY = solved ? 1 : (1 + Math.sin(t * 2.2 + pz.x) * 0.025);
          window.SPIRIT_WORLD_PROPS.drawWorldProp(ctx, artSp, pz.x, pz.y + 6, 168, 168, 0, scY);
        }

        // Акуратний векторний маркер над об'єктом (галочка якщо пройдено, або золотий ромб-підказка)
        const cy = pz.y - 182 + bob;
        ctx.save();
        ctx.translate(pz.x, cy);
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fillStyle = solved ? 'rgba(22, 163, 74, 0.92)' : 'rgba(217, 119, 6, 0.92)';
        ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.fillStyle = '#ffffff'; ctx.lineWidth = 2.8; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (solved) {
          ctx.beginPath(); ctx.moveTo(-6, 1); ctx.lineTo(-1, 6); ctx.lineTo(7, -5); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.arc(0, -3, 3.6, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.moveTo(-2.6, 0); ctx.lineTo(2.6, 0); ctx.lineTo(3.8, 7.5); ctx.lineTo(-3.8, 7.5); ctx.closePath(); ctx.fill();
        }
        ctx.restore();

        // Скляна підпис-табличка, коли Даніка поруч
        if (dist < 480) {
          const label = solved ? `${pz.title} (Пройдено)` : pz.title;
          ctx.font = '800 17px "Nunito", sans-serif';
          const tw = ctx.measureText(label).width + 26;
          ctx.fillStyle = 'rgba(11, 18, 32, 0.86)';
          ctx.beginPath(); ctx.roundRect(pz.x - tw / 2, cy - 52, tw, 30, 10); ctx.fill();
          ctx.strokeStyle = solved ? '#4ade80' : '#fde047'; ctx.lineWidth = 1.6; ctx.stroke();
          ctx.fillStyle = solved ? '#bbf7d0' : '#fef9c3';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(label, pz.x, cy - 37);
        }
        ctx.restore();
      });

      // 3. Схованки (якщо sec.invisible === true — 100% НЕВИДИМІ до кліку!)
      (cfg.secrets || []).forEach(sec => {
        if (sec.invisible || this.progress.foundSecrets[sec.id]) return;
        const dist = Math.hypot(sec.x - this.player.x, sec.y - (this.player.y - 80));
        if (dist < 420) {
          ctx.save();
          ctx.globalAlpha = Math.max(0.2, (1 - dist / 420) * (0.55 + 0.45 * Math.sin(t * 2.4)));
          ctx.fillStyle = sec.giveItem ? '#fde047' : '#f9a8d4';
          ctx.beginPath(); ctx.arc(sec.x, sec.y, 8, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(sec.x - 14, sec.y); ctx.lineTo(sec.x + 14, sec.y);
          ctx.moveTo(sec.x, sec.y - 14); ctx.lineTo(sec.x, sec.y + 14); ctx.stroke();
          ctx.restore();
        }
      });

      // 4. Векторні стрілки на сходах
      (cfg.stairPaths || []).forEach(sp => {
        [{ pt: sp.points[0], up: true }, { pt: sp.points[sp.points.length - 1], up: false }].forEach(m => {
          ctx.save();
          ctx.translate(m.pt.x, m.pt.y - 36 + Math.sin(t * 1.4) * 4);
          ctx.fillStyle = 'rgba(14, 165, 233, 0.72)'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath();
          if (m.up) { ctx.moveTo(-6, 3); ctx.lineTo(0, -5); ctx.lineTo(6, 3); }
          else { ctx.moveTo(-6, -3); ctx.lineTo(0, 5); ctx.lineTo(6, -3); }
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
          ctx.restore();
        });
      });
    }

    renderAtlasMap(ctx, sw, sh) {
      if (this.atlasBgImg) { ctx.drawImage(this.atlasBgImg, 0, 0, sw, sh); ctx.fillStyle = 'rgba(11,18,32,0.22)'; ctx.fillRect(0, 0, sw, sh); }
      else { ctx.fillStyle = '#0c4a6e'; ctx.fillRect(0, 0, sw, sh); }
      const toXY = (node) => ({ x: (node.x / 100) * sw, y: (node.y / 100) * sh });

      ctx.save();
      this.mapEdges.forEach(([aId, bId]) => {
        const la = this.locations[aId], lb = this.locations[bId];
        if (!la || !lb) return;
        const pa = toXY(la.mapNode), pb = toXY(lb.mapNode);
        const bothOpen = this.progress.unlockedRooms.includes(aId) && this.progress.unlockedRooms.includes(bId);
        ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y);
        ctx.strokeStyle = bothOpen ? 'rgba(254, 243, 199, 0.8)' : 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = bothOpen ? 8 : 5; ctx.lineCap = 'round';
        ctx.setLineDash(bothOpen ? [] : [8, 8]); ctx.stroke();
      });
      ctx.setLineDash([]); ctx.restore();

      const curAtlasId = (this.locations[this.currentRoom] && this.locations[this.currentRoom].parentRoom) || this.currentRoom;
      Object.values(this.locations).forEach(loc => {
        if (!loc || loc.isSubRoom || !loc.mapNode) return;
        const p = toXY(loc.mapNode), unlocked = this.progress.unlockedRooms.includes(loc.id), isCur = loc.id === curAtlasId;
        ctx.save();
        ctx.beginPath(); ctx.arc(p.x, p.y, isCur ? 12 : 9, 0, Math.PI * 2);
        ctx.fillStyle = isCur ? '#4ade80' : (unlocked ? '#38bdf8' : '#64748b'); ctx.fill();
        ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
        ctx.font = '800 13px "Nunito", sans-serif';
        const label = unlocked ? loc.shortName : `${loc.shortName} (Замкнено)`;
        const tw = ctx.measureText(label).width + 20;
        ctx.fillStyle = isCur ? 'rgba(6, 78, 59, 0.86)' : 'rgba(15, 23, 42, 0.82)';
        ctx.beginPath(); ctx.roundRect(p.x - tw / 2, p.y + 15, tw, 24, 9); ctx.fill();
        ctx.strokeStyle = isCur ? '#4ade80' : 'rgba(125,211,252,0.6)'; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(label, p.x, p.y + 27);
        ctx.restore();
      });

      let dx, dy, facing = 1, walking = false, wTimer = 0;
      if (this.atlasWalk) {
        const aw = this.atlasWalk;
        const a = toXY(this.locations[aw.pathIds[aw.segIdx]].mapNode);
        const b = toXY(this.locations[aw.pathIds[aw.segIdx + 1]].mapNode);
        dx = a.x + (b.x - a.x) * aw.t; dy = a.y + (b.y - a.y) * aw.t;
        facing = (b.x - a.x) >= 0 ? 1 : -1; walking = true; wTimer = aw.walkTimer;
      } else { const cur = toXY((this.locations[curAtlasId] || this.locations.mega_school).mapNode); dx = cur.x; dy = cur.y; }
      const dSp = walking && this.danikaWalkFrames.length >= 8 ? this.danikaWalkFrames[Math.floor(wTimer) % 8] : (this.sprites['outfit_' + this.player.outfitId] || this.danikaWalkFrames[0]);
      const bSp = walking && this.brunoWalkFrames.length >= 8 ? this.brunoWalkFrames[Math.floor(wTimer) % 8] : (this.sprites['bruno_custom_bruno'] || this.brunoWalkFrames[0]);
      this.drawCharacterSprite(ctx, bSp, dx - facing * 28, dy, 40, 38, facing, 0, null);
      this.drawCharacterSprite(ctx, dSp, dx, dy, 54, 72, facing, 0, null);
    }

    renderBrunoAnimated(ctx) {
      const b = this.bruno;
      let sprite = b.skinId !== 'custom_bruno' ? this.sprites['bruno_' + b.skinId] : (b.isMoving && this.brunoWalkFrames.length >= 8 ? this.brunoWalkFrames[Math.floor(b.walkTimer) % 8] : (this.sprites['bruno_custom_bruno'] || this.brunoWalkFrames[0]));
      const flipAngle = b.flipTimer > 0 ? (1 - b.flipTimer / 0.85) * Math.PI * 2 : 0;
      const flipY = b.flipTimer > 0 ? Math.sin((1 - b.flipTimer / 0.85) * Math.PI) * 110 : 0;
      this.drawCharacterSprite(ctx, sprite, b.x, b.y - (b.isMoving ? Math.abs(Math.sin(b.walkTimer * 0.8)) * 5 : 0) - flipY, 146, 136, b.facing, flipAngle, 'Бруно');
      if (b.barkBubbleTimer > 0) this.drawSpeechBubble(ctx, b.x, b.y - 170, b.barkText);
    }

    renderDanikaAnimated(ctx) {
      const p = this.player, isMoving = Math.abs(p.vx) > 20 || Boolean(p.stairClimb);
      const t = performance.now() * 0.0035;

      // 1) Якщо Даніка у базовому образі Поло і біжить — використовуємо 8-кадровий боковий цикл!
      if (p.onGround && p.actionTimer <= 0 && isMoving && p.outfitId === 'gandia_polo' && this.danikaWalkFrames.length >= 8) {
        const sprite = this.danikaWalkFrames[Math.floor(p.walkTimer) % 8];
        const bobY = Math.abs(Math.sin(p.walkTimer * Math.PI * 0.25)) * 5;
        this.drawCharacterSprite(ctx, sprite, p.x, p.y - bobY, 196, 260, p.facing, 0, 'Даніка');
        return;
      }

      // 2) Для ВСІХ ІНШИХ 55 ПЕРЕВДЯГНЕНИХ ОБРАЗІВ ДАНІКИ — справжня 3-частинна скелетна анімація кроків (рухомі ліва і права ніжки + нахил корпусу + дихання)!
      let sprite = this.sprites['outfit_' + p.outfitId] || this.danikaWalkFrames[1];
      if (!p.onGround && p.outfitId === 'gandia_polo') sprite = this.sprites['danika_jump'] || sprite;
      else if (p.actionTimer > 0 && p.outfitId === 'gandia_polo') sprite = this.sprites['danika_action'] || sprite;

      this.drawArticulatedCharacter(ctx, sprite, p.x, p.y, 196, 260, p.facing, isMoving || !p.onGround, isMoving ? p.walkTimer * 0.85 : t, 'Даніка', !p.onGround);
    }

    // Справжня жива анімація ходьби для будь-якого перевдягненого аватара Даніки та кожного NPC:
    // автоматично розділяє спрайт на верхній корпус і 2 окремі ніжки, які реально крокують у протифазі!
    drawArticulatedCharacter(ctx, sprite, x, y, maxW, maxH, facing, isWalking, phase, nameTag, inAir = false) {
      ctx.save();
      ctx.beginPath();
      const shadowScale = inAir ? 0.72 : (isWalking ? 0.92 + 0.08 * Math.cos(phase * 2) : 1);
      ctx.ellipse(x, y - 4, maxW * 0.28 * shadowScale, 10 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(11, 18, 32, 0.32)';
      ctx.fill();

      if (sprite && sprite.width > 10 && sprite.height > 10) {
        const aspect = sprite.width / sprite.height;
        let dw = maxW, dh = maxW / aspect;
        if (dh > maxH) { dh = maxH; dw = dh * aspect; }

        const splitFrac = 0.65; // Лінія стегон/ніжок
        const srcSplitY = Math.round(sprite.height * splitFrac);
        const srcLegH = sprite.height - srcSplitY;
        const srcHalfW = Math.round(sprite.width * 0.5);

        const dstSplitY = dh * splitFrac;
        const dstLegH = dh - dstSplitY;
        const dstHalfW = dw * 0.5;

        const stride = isWalking ? Math.sin(phase) : 0;
        const strideCos = isWalking ? Math.cos(phase) : 0;
        const legSwing = inAir ? 0.32 : (stride * 0.38);
        const bodyBob = inAir ? 14 : (isWalking ? Math.abs(stride) * 11 : Math.sin(phase) * 2.5);
        const bodyLean = isWalking ? (0.045 + strideCos * 0.03) : 0;
        const breatheScaleY = isWalking ? (1 + Math.abs(stride) * 0.025) : (1 + Math.sin(phase) * 0.012);

        ctx.translate(x, y - bodyBob);
        ctx.scale(facing, 1);

        // 1) Задня (ліва) ніжка — обертається від стегна
        ctx.save();
        ctx.translate(-dstHalfW * 0.14, -dstLegH);
        ctx.rotate(-legSwing);
        const backLift = isWalking ? Math.max(0, -strideCos) * 9 : 0;
        ctx.drawImage(sprite, 0, srcSplitY, srcHalfW, srcLegH, -dstHalfW * 0.86, -backLift, dstHalfW, dstLegH);
        ctx.restore();

        // 2) Передня (права) ніжка — крокує в протифазі!
        ctx.save();
        ctx.translate(dstHalfW * 0.14, -dstLegH);
        ctx.rotate(legSwing);
        const frontLift = isWalking ? Math.max(0, strideCos) * 9 : 0;
        ctx.drawImage(sprite, srcHalfW, srcSplitY, sprite.width - srcHalfW, srcLegH, -dstHalfW * 0.14, -frontLift, dstHalfW, dstLegH);
        ctx.restore();

        // 3) Верхній корпус і голова з легким нахилом вперед та диханням
        ctx.save();
        ctx.translate(0, -dstLegH + 3);
        ctx.rotate(bodyLean);
        ctx.scale(1, breatheScaleY);
        ctx.drawImage(sprite, 0, 0, sprite.width, srcSplitY + 4, -dw * 0.5, -dstSplitY, dw, dstSplitY + 4);
        ctx.restore();
      }
      ctx.restore();

      if (nameTag) {
        ctx.save(); ctx.font = '800 17px "Nunito", sans-serif';
        const tw = ctx.measureText(nameTag).width + 18;
        ctx.fillStyle = 'rgba(11, 18, 32, 0.58)';
        ctx.beginPath(); ctx.roundRect(x - tw / 2, y + 6, tw, 24, 9); ctx.fill();
        ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(nameTag, x, y + 18); ctx.restore();
      }
    }

    drawCharacterSprite(ctx, sprite, x, y, maxW, maxH, facing, rotAngle, nameTag) {
      ctx.save();
      ctx.beginPath(); ctx.ellipse(x, y - 4, maxW * 0.28, 10, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(11, 18, 32, 0.32)'; ctx.fill();
      if (sprite) {
        const aspect = sprite.width / sprite.height;
        let dw = maxW, dh = maxW / aspect;
        if (dh > maxH) { dh = maxH; dw = dh * aspect; }
        ctx.translate(x, y - dh * 0.5);
        if (rotAngle) ctx.rotate(rotAngle);
        ctx.scale(facing, 1);
        ctx.drawImage(sprite, -dw * 0.5, -dh * 0.5, dw, dh);
      }
      ctx.restore();
      if (nameTag) {
        ctx.save(); ctx.font = '800 17px "Nunito", sans-serif';
        const tw = ctx.measureText(nameTag).width + 18;
        ctx.fillStyle = 'rgba(11, 18, 32, 0.58)';
        ctx.beginPath(); ctx.roundRect(x - tw / 2, y + 6, tw, 24, 9); ctx.fill();
        ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(nameTag, x, y + 18); ctx.restore();
      }
    }

    drawSpeechBubble(ctx, x, y, text) {
      ctx.save(); ctx.font = '800 18px "Nunito", sans-serif';
      const tw = ctx.measureText(text).width + 24;
      ctx.fillStyle = 'rgba(255,255,255,0.94)';
      ctx.beginPath(); ctx.roundRect(x - tw / 2, y - 20, tw, 36, 12); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(text, x, y - 2); ctx.restore();
    }

    renderCoins(ctx) {
      const t = performance.now() * 0.005;
      this.droppedCoins.forEach((c, idx) => {
        ctx.save(); ctx.translate(c.x, c.y + (c.grounded ? Math.sin(t + idx) * 5 : 0));
        ctx.scale(0.68 + 0.32 * Math.abs(Math.cos(t + idx)), 1);
        ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fillStyle = '#facc15'; ctx.fill();
        ctx.lineWidth = 2.5; ctx.strokeStyle = '#b45309'; ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.restore();
      });
    }

    renderParticlesAndTexts(ctx) {
      this.particles.forEach(p => { ctx.save(); ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill(); ctx.restore(); });
      this.floatingTexts.forEach(ft => { ctx.save(); ctx.globalAlpha = Math.min(1, ft.life); ctx.font = '800 22px "Nunito", sans-serif'; ctx.textAlign = 'center'; ctx.strokeStyle = 'rgba(11,18,32,0.85)'; ctx.lineWidth = 4; ctx.strokeText(ft.text, ft.x, ft.y); ctx.fillStyle = ft.color; ctx.fillText(ft.text, ft.x, ft.y); ctx.restore(); });
    }

    bindControls() {
      window.addEventListener('keydown', (e) => {
        if (!this.isOpen) return;
        this.keys[e.code] = true;
        if (e.code === 'Space') { e.preventDefault(); this.jump(); }
        if (e.code === 'KeyE') this.useOrMagic();
        if (e.code === 'KeyM') this.toggleAtlasMap();
      });
      window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });

      const canvas = document.getElementById('spirit-2d-canvas');
      if (canvas) {
        canvas.addEventListener('pointerdown', (e) => {
          this.toggleQuickMenu(false);
          if (this.atlasMode) { this.handleAtlasPointer(e.clientX, e.clientY); return; }
          if (!this._renderTransform) return;
          const rect = canvas.getBoundingClientRect();
          const px = (e.clientX - rect.left) * (canvas.width / rect.width);
          const py = (e.clientY - rect.top) * (canvas.height / rect.height);
          const { scale, offsetX, offsetY, camX, camY } = this._renderTransform;
          const wx = (px - offsetX) / scale + camX, wy = (py - offsetY) / scale + camY;
          const cfg = this.locations[this.currentRoom];

          // Якщо Даніка тримає м'яч — клік по баскетбольному кільцю (або у верхню частину неба) одразу кидає м'яч!
          if (this.heldBall) {
            const hoop = this.getActiveBasketballHoop();
            if ((hoop && Math.hypot(wx - hoop.x, wy - hoop.y) < 240) || wy < this.player.y - 190) {
              this.shootHeldBall(wx, wy);
              return;
            }
          }
          // Прапорці Змагань, Бос Школи Квіз-3000 та Світ Покемонів
          if (window.SPIRIT_ARCADE && window.SPIRIT_ARCADE.handlePointerClick(wx, wy)) {
            return;
          }
          if (window.SPIRIT_POKEMON && window.SPIRIT_POKEMON.handlePointerClick(wx, wy)) {
            return;
          }
          // Інтерактивні об'єкти на намальованому фоні Школи (0 рамок і підсвіток — 100% природна взаємодія!):
          if (this.currentRoom === 'mega_school') {
            if (window.SPIRIT_CHALKBOARD && wx >= 2730 && wx <= 3470 && wy >= 685 && wy <= 975) {
              this.spawnSparkleBurst(wx, wy, '#a7f3d0', 14);
              window.SPIRIT_CHALKBOARD.open();
              return;
            }
            if (window.SPIRIT_GLOBE && (Math.hypot(wx - 6437, wy - 776) < 130 || Math.hypot(wx - 6380, wy - 445) < 82)) {
              this.spawnSparkleBurst(wx, wy, '#38bdf8', 18);
              window.SPIRIT_GLOBE.open();
              return;
            }
            if (window.SPIRIT_MUSIC_NOTES && ((wx >= 8710 && wx <= 8955 && wy >= 725 && wy <= 1030) || (wx >= 8965 && wx <= 9325 && wy >= 640 && wy <= 1015))) {
              this.spawnSparkleBurst(wx, wy, '#fde047', 18);
              window.SPIRIT_MUSIC_NOTES.open();
              return;
            }
            if (window.SPIRIT_SCHOOL_PLUS) {
              // 5 активних книжок у Бібліотеці / Класі Літератури (Зона 5, без жодного виділення!)
              const libBooks = [
                { idx: 0, x1: 9690,  x2: 9970,  y1: 995, y2: 1215 }, // Нижній стос книг біля крісла (Віршик 1)
                { idx: 1, x1: 9605,  x2: 9875,  y1: 460, y2: 990  }, // Ліва шафа з книгами (Віршик 2)
                { idx: 2, x1: 10420, x2: 10800, y1: 455, y2: 755  }, // Центральна шафа, верхні полиці (Віршик 3)
                { idx: 3, x1: 10420, x2: 10800, y1: 760, y2: 1065 }, // Центральна шафа, нижні полиці (5 англ. слів #1)
                { idx: 4, x1: 11140, x2: 11530, y1: 780, y2: 1060 }  // Відкрита книга на столі (5 англ. слів #2)
              ];
              for (const b of libBooks) {
                if (wx >= b.x1 && wx <= b.x2 && wy >= b.y1 && wy <= b.y2) {
                  this.spawnSparkleBurst(wx, wy, '#f9a8d4', 18);
                  window.SPIRIT_SCHOOL_PLUS.openLibraryBook(b.idx);
                  return;
                }
              }
              // Сучасний Клас Математики (Зона 7): інтерактивна дошка, комп'ютери, планшети, ноутбук -> 10 логічних задачок!
              const hitSmartboard = (wx >= 15250 && wx <= 15940 && wy >= 300 && wy <= 740);
              const hitComputers  = (wx >= 14550 && wx <= 15430 && wy >= 630 && wy <= 1120);
              const hitLaptopDesk = (wx >= 15980 && wx <= 16500 && wy >= 720 && wy <= 1160);
              if (hitSmartboard || hitComputers || hitLaptopDesk) {
                this.spawnSparkleBurst(wx, wy, '#38bdf8', 18);
                window.SPIRIT_SCHOOL_PLUS.openLogicModal();
                return;
              }
              // Клас Біології (Зона 8): рамки з метеликами на стіні -> Урок «10 найкрасивіших метеликів світу»!
              if (wx >= 18290 && wx <= 18640 && wy >= 470 && wy <= 890) {
                this.spawnSparkleBurst(wx, wy, '#4ade80', 18);
                window.SPIRIT_SCHOOL_PLUS.openButterfliesModal();
                return;
              }
            }
          }
          // Обираємо НАЙБЛИЖЧИЙ точний об'єкт під пальцем/курсором (малий радіус — предмети не пересікаються!)
          const hits = [];
          for (const pz of this.getRoomPuzzles(this.currentRoom)) {
            if (!(window.SPIRIT_REWARDS && window.SPIRIT_REWARDS.hasShard(pz.shardId))) {
              const d = Math.hypot(wx - pz.x, wy - (pz.y - 80));
              if (d < 88) hits.push({ d, fn: () => this.openNearPuzzle(pz) });
            }
          }
          for (const pr of (this.activeProps || [])) {
            if (!pr.popped && !pr.heldByDanika) {
              const d = Math.hypot(wx - pr.x, wy - (pr.y - 45));
              if (d < 82) hits.push({ d, fn: () => this.interactWithProp(pr) });
            }
          }
          for (const sec of (cfg.secrets || [])) {
            if (!this.progress.foundSecrets[sec.id]) {
              const d = Math.hypot(wx - sec.x, wy - sec.y);
              if (d < (sec.invisible ? 105 : 82)) hits.push({ d, fn: () => this.collectNearSecret(sec) });
            }
          }
          for (const npc of (cfg.npcs || [])) {
            const d = Math.hypot(wx - npc.x, wy - (npc.y - 115));
            if (d < 92) hits.push({ d, fn: () => this.talkToNearNpc(npc) });
          }
          for (const door of (cfg.doors || [])) {
            const d = Math.hypot(wx - door.x, wy - (door.y - 105));
            if (d < 85 && Math.hypot(this.player.x - door.x, this.player.y - door.y) < 260) {
              hits.push({ d, fn: () => this.useNearDoor(door) });
            }
          }
          for (const sp of (cfg.stairPaths || [])) {
            const a = sp.points[0], b = sp.points[sp.points.length - 1];
            const da = Math.hypot(wx - a.x, wy - (a.y - 36));
            const db = Math.hypot(wx - b.x, wy - (b.y - 36));
            if (da < 85 && Math.hypot(this.player.x - a.x, this.player.y - a.y) < 260) hits.push({ d: da, fn: () => this.startAutoStairClimb({ sp, dir: 1 }) });
            if (db < 85 && Math.hypot(this.player.x - b.x, this.player.y - b.y) < 260) hits.push({ d: db, fn: () => this.startAutoStairClimb({ sp, dir: -1 }) });
          }
          if (hits.length) {
            hits.sort((a, b) => a.d - b.d);
            hits[0].fn();
            return;
          }
          // Лаконічні інтерактивні експонати на фоні (Класи Літератури, Спорту, Математики, Біології + Музей України!)
          if (window.SPIRIT_EXHIBITS) {
            const ex = window.SPIRIT_EXHIBITS.findAt(this.currentRoom, wx, wy);
            if (ex) {
              this.spawnSparkleBurst(wx, wy, '#fde047', 16);
              window.SPIRIT_EXHIBITS.open(ex);
              return;
            }
          }
          this.player.navTarget = { x: Math.max(95, Math.min(this.WORLD_W - 95, wx)), y: wy };
        });
      }

      const joyZone = document.getElementById('sp-joystick-zone'), joyKnob = document.getElementById('sp-joystick-knob');
      if (joyZone && joyKnob) {
        let activeId = null;
        const upd = (cx, cy) => {
          const r = joyZone.getBoundingClientRect(), ox = r.left + r.width / 2, oy = r.top + r.height / 2;
          let dx = cx - ox, dy = cy - oy; const m = r.width * 0.36, d = Math.hypot(dx, dy);
          if (d > m) { dx = (dx / d) * m; dy = (dy / d) * m; }
          joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
          this.joyVec.x = dx / m; this.joyVec.y = dy / m;
        };
        joyZone.addEventListener('pointerdown', (e) => { e.stopPropagation(); activeId = e.pointerId; joyZone.setPointerCapture(e.pointerId); upd(e.clientX, e.clientY); });
        joyZone.addEventListener('pointermove', (e) => { if (e.pointerId === activeId) upd(e.clientX, e.clientY); });
        const end = (e) => { if (e.pointerId === activeId) { activeId = null; this.joyVec.x = 0; this.joyVec.y = 0; joyKnob.style.transform = 'translate(0,0)'; } };
        joyZone.addEventListener('pointerup', end); joyZone.addEventListener('pointercancel', end);
      }

      // Надійний захист від випадкового масштабування (pinch-zoom / double-tap) на iPad та iPhone!
      if (!this._iosZoomGuardBound) {
        this._iosZoomGuardBound = true;
        const block = (e) => { e.preventDefault(); };
        document.addEventListener('gesturestart', block, { passive: false });
        document.addEventListener('gesturechange', block, { passive: false });
        document.addEventListener('gestureend', block, { passive: false });
        document.addEventListener('dblclick', (e) => {
          if (!e.target || !e.target.closest('input, textarea')) e.preventDefault();
        }, { passive: false });
        document.addEventListener('touchmove', (e) => {
          if ((e.scale && e.scale !== 1) || (e.touches && e.touches.length > 1)) {
            e.preventDefault();
          }
        }, { passive: false });
        window.addEventListener('orientationchange', () => setTimeout(() => this.onResize(), 120));
        if (window.visualViewport) {
          window.visualViewport.addEventListener('resize', () => this.onResize());
          window.visualViewport.addEventListener('scroll', () => this.onResize());
        }
      }
    }

    onResize() {
      const stage = document.getElementById('danika-world-stage');
      const vv = window.visualViewport;
      const vw = vv ? Math.round(vv.width) : window.innerWidth;
      const vh = vv ? Math.round(vv.height) : window.innerHeight;
      if (stage) {
        stage.style.width = vw + 'px';
        stage.style.height = vh + 'px';
        stage.style.top = (vv ? Math.round(vv.offsetTop) : 0) + 'px';
        stage.style.left = (vv ? Math.round(vv.offsetLeft) : 0) + 'px';
      }
      if (!this.canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(vw * dpr);
      this.canvas.height = Math.round(vh * dpr);
    }

    awardCoins(a) { this.progress.coins = (this.progress.coins || 0) + a; this.saveProgress(); this.syncHUD(); }
    awardXP(a) {
      const o = this.getLevel(); this.progress.xp = (this.progress.xp || 0) + a;
      if (this.getLevel() > o) { if (window.confetti) window.confetti({ particleCount: 85, spread: 80 }); this.showToast(`Новий Рівень ${this.getLevel()}!`); }
      this.saveProgress(); this.syncHUD();
    }
    spawnCoinFountain(x, y, count = 6) { for (let i = 0; i < count; i++) this.droppedCoins.push({ x, y, vx: (Math.random() - 0.5) * 440, vy: -420 - Math.random() * 300, grounded: false }); }
    spawnSparkleBurst(x, y, color = '#fde047', count = 18) { for (let i = 0; i < count; i++) { const ang = Math.random() * Math.PI * 2, spd = 80 + Math.random() * 240; this.particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 100, size: 4 + Math.random() * 5, color, life: 0.7 + Math.random() * 0.4 }); } }
    addFloatingText(x, y, text, color = '#fde047') { this.floatingTexts.push({ x, y, text, color, life: 1.5 }); }

    syncHUD() {
      const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      set('sp-coins-val', this.progress.coins || 0);
      set('sp-xp-val', this.progress.xp || 0);
      set('sp-lvl-val', this.getLevel());
      set('sp-unlocked-count', this.progress.unlockedRooms.length);
      set('sp-quests-count', this.progress.completedQuests.length);
      this.renderInventoryBar();
      if (window.SPIRIT_REWARDS) window.SPIRIT_REWARDS.syncTopCounter();
    }

    showToast(msg) {
      const el = document.getElementById('sp-toast');
      if (!el) return; el.textContent = msg; el.style.display = 'block';
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => { el.style.display = 'none'; }, 3500);
    }
  }

  window.roblox3D = new DanikaSpiritWorld2D();
})();
