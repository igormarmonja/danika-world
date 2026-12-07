// ============================================================================
// SPIRITFARER SPINNING GLOBE: 20 WORLD FLAGS & OPTIONAL CAPITALS (v20261207_4)
// Натискання на мальований глобус у Шкільній Лабораторії запускає 3D-анімацію
// крутящоїся Землі, випадає випадкова країна з 20 базових, Даніка відгадує
// кольори її прапора (основне завдання) і за бажанням — столицю (бонус!).
// 0 емоджі — лише живий Canvas-глобус та точні векторні SVG-прапори!
// ============================================================================

(function () {
  const GLOBE_SAVE_KEY = 'danika_globe_countries_v1';

  const COLORS = [
    { id: 'red',    name: 'Червоний', hex: '#ef4444' },
    { id: 'yellow', name: 'Жовтий',   hex: '#facc15' },
    { id: 'blue',   name: 'Синій',    hex: '#2563eb' },
    { id: 'white',  name: 'Білий',    hex: '#f8fafc', darkText: true },
    { id: 'green',  name: 'Зелений',  hex: '#16a34a' },
    { id: 'black',  name: 'Чорний',   hex: '#1e293b' }
  ];

  const COUNTRIES = [
    {
      id: 'es', name: 'Іспанія', en: 'Spain', capital: 'Мадрид', wrongCaps: ['Барселона', 'Лісабон'],
      colors: ['red', 'yellow'], hint: 'Тепла країна сонця, де живе Даніка в Гандії (2 кольори)!',
      fact: 'В Іспанії ростуть найсмачніші апельсини Гандії та стоїть величний Мадрид!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="60" fill="#c60b1e"/><rect y="15" width="90" height="30" fill="#ffc400"/><rect x="18" y="22" width="12" height="16" rx="3" fill="#c60b1e" stroke="#92400e" stroke-width="1.5"/></svg>`
    },
    {
      id: 'ua', name: 'Україна', en: 'Ukraine', capital: 'Київ', wrongCaps: ['Львів', 'Варшава'],
      colors: ['blue', 'yellow'], hint: 'Блакитне небо зверху і золоте пшеничне поле знизу (2 кольори)!',
      fact: 'Київ — стародавня столиця України на берегах великої річки Дніпро!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="30" fill="#0057b7"/><rect y="30" width="90" height="30" fill="#ffd700"/></svg>`
    },
    {
      id: 'pl', name: 'Польща', en: 'Poland', capital: 'Варшава', wrongCaps: ['Краків', 'Прага'],
      colors: ['white', 'red'], hint: 'Дві рівні горизонтальні смуги — біла зверху і червона знизу!',
      fact: 'У столиці Польщі Варшаві стоїть пам’ятник чарівній Русалоньці!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="30" fill="#ffffff"/><rect y="30" width="90" height="30" fill="#dc143c"/></svg>`
    },
    {
      id: 'fr', name: 'Франція', en: 'France', capital: 'Париж', wrongCaps: ['Рим', 'Берлін'],
      colors: ['blue', 'white', 'red'], hint: 'Три вертикальні смуги: синя, біла і червона!',
      fact: 'У Парижі знаходиться знаменита Ейфелева вежа і печуть хрусткі круасани!',
      svg: `<svg viewBox="0 0 90 60"><rect width="30" height="60" fill="#0055a4"/><rect x="30" width="30" height="60" fill="#ffffff"/><rect x="60" width="30" height="60" fill="#ef4135"/></svg>`
    },
    {
      id: 'it', name: 'Італія', en: 'Italy', capital: 'Рим', wrongCaps: ['Венеція', 'Афіни'],
      colors: ['green', 'white', 'red'], hint: 'Як піца Маргарита: зелений базилік, білий сир і червоний томат!',
      fact: 'Італія подарувала світові піцу, пасту, морозиво джелато та стародавній Колізей!',
      svg: `<svg viewBox="0 0 90 60"><rect width="30" height="60" fill="#009246"/><rect x="30" width="30" height="60" fill="#ffffff"/><rect x="60" width="30" height="60" fill="#ce2b37"/></svg>`
    },
    {
      id: 'de', name: 'Німеччина', en: 'Germany', capital: 'Берлін', wrongCaps: ['Мюнхен', 'Відень'],
      colors: ['black', 'red', 'yellow'], hint: 'Три горизонтальні смуги: чорна, червона і золота!',
      fact: 'У Німеччині понад 20 тисяч казкових замків і знамениті Бранденбурзькі ворота в Берліні!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="20" fill="#111827"/><rect y="20" width="90" height="20" fill="#dd0000"/><rect y="40" width="90" height="20" fill="#ffce00"/></svg>`
    },
    {
      id: 'jp', name: 'Японія', en: 'Japan', capital: 'Токіо', wrongCaps: ['Сеул', 'Пекін'],
      colors: ['white', 'red'], hint: 'Біле полотно, а в центрі — яскраве червоне сонце!',
      fact: 'Японію називають Країною вранішнього сонця, а навесні там цвіте рожева сакура!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="60" fill="#ffffff"/><circle cx="45" cy="30" r="16" fill="#bc002d"/></svg>`
    },
    {
      id: 'gb', name: 'Велика Британія', en: 'United Kingdom', capital: 'Лондон', wrongCaps: ['Дублін', 'Париж'],
      colors: ['blue', 'white', 'red'], hint: 'Синій фон із перехресними білими й червоними лініями!',
      fact: 'У Лондоні їздять двоповерхові червоні автобуси і б’є знаменитий годинник Біг-Бен!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="60" fill="#012169"/><path d="M0 0L90 60M90 0L0 60" stroke="#fff" stroke-width="11"/><path d="M0 0L90 60M90 0L0 60" stroke="#c8102e" stroke-width="5"/><path d="M45 0V60M0 30H90" stroke="#fff" stroke-width="16"/><path d="M45 0V60M0 30H90" stroke="#c8102e" stroke-width="9"/></svg>`
    },
    {
      id: 'us', name: 'США', en: 'United States', capital: 'Вашингтон', wrongCaps: ['Нью-Йорк', 'Оттава'],
      colors: ['blue', 'white', 'red'], hint: 'Синій куточок із зірочками та червоно-білі смужки!',
      fact: 'На прапорі США 50 білих зірочок — по одній для кожного штату!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="60" fill="#ffffff"/><rect y="0" width="90" height="8.5" fill="#b22234"/><rect y="17" width="90" height="8.5" fill="#b22234"/><rect y="34" width="90" height="8.5" fill="#b22234"/><rect y="51" width="90" height="9" fill="#b22234"/><rect width="38" height="34" fill="#3c3b6e"/><circle cx="10" cy="9" r="2.2" fill="#fff"/><circle cx="20" cy="9" r="2.2" fill="#fff"/><circle cx="30" cy="9" r="2.2" fill="#fff"/><circle cx="15" cy="17" r="2.2" fill="#fff"/><circle cx="25" cy="17" r="2.2" fill="#fff"/><circle cx="10" cy="25" r="2.2" fill="#fff"/><circle cx="20" cy="25" r="2.2" fill="#fff"/><circle cx="30" cy="25" r="2.2" fill="#fff"/></svg>`
    },
    {
      id: 'ca', name: 'Канада', en: 'Canada', capital: 'Оттава', wrongCaps: ['Торонто', 'Вашингтон'],
      colors: ['red', 'white'], hint: 'Червоні краї, біла серединка і червоний кленовий листочок!',
      fact: 'Канада славиться солодким кленовим сиропом та величезними зеленими лісами!',
      svg: `<svg viewBox="0 0 90 60"><rect width="22" height="60" fill="#ff0000"/><rect x="22" width="46" height="60" fill="#ffffff"/><rect x="68" width="22" height="60" fill="#ff0000"/><path d="M45 14l4 10 9-3-4 10 8 4-9 3 2 6-10-2v8h-2v-8l-10 2 2-6-9-3 8-4-4-10 9 3z" fill="#ff0000"/></svg>`
    },
    {
      id: 'br', name: 'Бразилія', en: 'Brazil', capital: 'Бразиліа', wrongCaps: ['Ріо-де-Жанейро', 'Мадрид'],
      colors: ['green', 'yellow', 'blue'], hint: 'Зелені джунглі, жовтий ромб і синє зоряне коло в центрі!',
      fact: 'Бразилія — країна футболу, яскравих карнавалів та найбільшої річки Амазонки!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="60" fill="#009c3b"/><polygon points="45,7 81,30 45,53 9,30" fill="#ffdf00"/><circle cx="45" cy="30" r="12" fill="#002776"/><path d="M34 28q11-5 22 2" stroke="#fff" stroke-width="2.2" fill="none"/></svg>`
    },
    {
      id: 'pt', name: 'Португалія', en: 'Portugal', capital: 'Лісабон', wrongCaps: ['Мадрид', 'Порту'],
      colors: ['green', 'red'], hint: 'Сусідка Іспанії біля океану: зелена ліва частина й червона права!',
      fact: 'Португалія межує з Іспанією та виходить просто до могутнього Атлантичного океану!',
      svg: `<svg viewBox="0 0 90 60"><rect width="36" height="60" fill="#006600"/><rect x="36" width="54" height="60" fill="#ff0000"/><circle cx="36" cy="30" r="10" fill="#ffcc00" stroke="#92400e" stroke-width="1.5"/></svg>`
    },
    {
      id: 'se', name: 'Швеція', en: 'Sweden', capital: 'Стокгольм', wrongCaps: ['Осло', 'Берлін'],
      colors: ['blue', 'yellow'], hint: 'Такі самі кольори, як в України, але у формі жовтого хреста на синьому!',
      fact: 'У Швеції придумали казки про Пеппі Довгупанчоху та Карлсона!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="60" fill="#006aa7"/><rect x="26" width="12" height="60" fill="#fecc00"/><rect y="24" width="90" height="12" fill="#fecc00"/></svg>`
    },
    {
      id: 'ch', name: 'Швейцарія', en: 'Switzerland', capital: 'Берн', wrongCaps: ['Женева', 'Цюрих'],
      colors: ['red', 'white'], hint: 'Яскраво-червоний прапор із великим білим хрестиком посередині!',
      fact: 'Швейцарія знаменита засніженими горами Альпами, годинниками й ніжним шоколадом!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="60" fill="#da291c"/><rect x="39" y="13" width="12" height="34" fill="#ffffff"/><rect x="28" y="24" width="34" height="12" fill="#ffffff"/></svg>`
    },
    {
      id: 'gr', name: 'Греція', en: 'Greece', capital: 'Афіни', wrongCaps: ['Рим', 'Анкара'],
      colors: ['blue', 'white'], hint: 'Морські сині та білі смужки, наче хвилі Середземного моря!',
      fact: 'У Греції колись давно винайшли Олімпійські ігри!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="60" fill="#0d5eaf"/><rect y="7" width="90" height="6.6" fill="#fff"/><rect y="20" width="90" height="6.6" fill="#fff"/><rect y="33" width="90" height="6.6" fill="#fff"/><rect y="47" width="90" height="6.6" fill="#fff"/><rect width="33" height="33" fill="#0d5eaf"/><rect x="13" width="7" height="33" fill="#fff"/><rect y="13" width="33" height="7" fill="#fff"/></svg>`
    },
    {
      id: 'tr', name: 'Туреччина', en: 'Turkey', capital: 'Анкара', wrongCaps: ['Стамбул', 'Каїр'],
      colors: ['red', 'white'], hint: 'Червоний фон із білим півмісяцем і зірочкою!',
      fact: 'У Туреччині є казкова Каппадокія, де щоранку в небо злітають сотні повітряних куль!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="60" fill="#e30a17"/><circle cx="38" cy="30" r="13" fill="#fff"/><circle cx="42" cy="30" r="10.5" fill="#e30a17"/><polygon points="56,30 62,32 58,27 58,33 62,28" fill="#fff"/></svg>`
    },
    {
      id: 'eg', name: 'Єгипет', en: 'Egypt', capital: 'Каїр', wrongCaps: ['Афіни', 'Туніс'],
      colors: ['red', 'white', 'black'], hint: 'Три горизонтальні смуги: червона, біла і чорна!',
      fact: 'У Єгипті височіють стародавні піраміди та загадковий Сфінкс!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="20" fill="#ce1126"/><rect y="20" width="90" height="20" fill="#ffffff"/><rect y="40" width="90" height="20" fill="#111827"/><circle cx="45" cy="30" r="5" fill="#c09300"/></svg>`
    },
    {
      id: 'au', name: 'Австралія', en: 'Australia', capital: 'Канберра', wrongCaps: ['Сідней', 'Лондон'],
      colors: ['blue', 'white', 'red'], hint: 'Синій океан, білі зірки Південного Хреста та британський куточок!',
      fact: 'В Австралії живуть кумедні кенгуру та пухнасті коали!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="60" fill="#00008b"/><rect width="40" height="28" fill="#012169"/><path d="M0 0L40 28M40 0L0 28" stroke="#fff" stroke-width="5"/><path d="M20 0V28M0 14H40" stroke="#fff" stroke-width="8"/><path d="M20 0V28M0 14H40" stroke="#c8102e" stroke-width="4.5"/><circle cx="20" cy="44" r="4.5" fill="#fff"/><circle cx="66" cy="18" r="3" fill="#fff"/><circle cx="75" cy="29" r="2.8" fill="#fff"/><circle cx="65" cy="42" r="3.2" fill="#fff"/><circle cx="57" cy="28" r="2.6" fill="#fff"/></svg>`
    },
    {
      id: 'nl', name: 'Нідерланди', en: 'Netherlands', capital: 'Амстердам', wrongCaps: ['Брюссель', 'Берлін'],
      colors: ['red', 'white', 'blue'], hint: 'Три горизонтальні смуги: червона зверху, біла посередині, синя знизу!',
      fact: 'У Нідерландах цвітуть цілі моря різнокольорових тюльпанів і крутяться вітряки!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="20" fill="#ae1c28"/><rect y="20" width="90" height="20" fill="#ffffff"/><rect y="40" width="90" height="20" fill="#21468b"/></svg>`
    },
    {
      id: 'cz', name: 'Чехія', en: 'Czechia', capital: 'Прага', wrongCaps: ['Варшава', 'Відень'],
      colors: ['white', 'red', 'blue'], hint: 'Біла й червона смуги та синій трикутник зліва!',
      fact: 'Прага відома своїм старовинним Карловим мостом і казковими вежами!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="30" fill="#ffffff"/><rect y="30" width="90" height="30" fill="#d7141a"/><polygon points="0,0 44,30 0,60" fill="#11457e"/></svg>`
    }
  ];

  class SpiritGlobeGame {
    constructor() {
      this.learned = this.loadLearned();
      this.currentCountry = null;
      this.selectedColors = new Set();
      this.stage = 'idle'; // 'spinning' | 'colors' | 'revealed' | 'capital'
      this.spinAngle = 0;
      this.spinSpeed = 0.4;
      this.animId = null;
      this.spinTimeout = null;
      this.ensureDOM();
    }

    loadLearned() {
      try {
        const raw = localStorage.getItem(GLOBE_SAVE_KEY);
        if (raw) return JSON.parse(raw);
      } catch (e) {}
      return [];
    }

    saveLearned() {
      try { localStorage.setItem(GLOBE_SAVE_KEY, JSON.stringify(this.learned)); } catch (e) {}
    }

    speak(text) {
      if (!text || typeof window.speechSynthesis === 'undefined') return;
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-US'; u.rate = 0.9;
        window.speechSynthesis.speak(u);
      } catch (e) {}
    }

    ensureDOM() {
      if (document.getElementById('sp-globe-overlay')) return;
      const div = document.createElement('div');
      div.id = 'sp-globe-overlay';
      div.innerHTML = `
        <style>
          #sp-globe-overlay {
            position: fixed; inset: 0; z-index: 100022;
            background: rgba(6, 11, 24, 0.80); backdrop-filter: blur(10px);
            display: none; align-items: center; justify-content: center; padding: 14px;
            font-family: 'Nunito', -apple-system, sans-serif; color: #f8fafc;
          }
          .sp-gl-card {
            background: linear-gradient(165deg, rgba(20, 32, 58, 0.97), rgba(10, 17, 34, 0.97));
            border: 1.5px solid rgba(125, 211, 252, 0.45);
            border-radius: 24px; max-width: 560px; width: 100%; max-height: 92vh; overflow-y: auto;
            padding: 20px; box-shadow: 0 28px 72px rgba(0,0,0,0.75);
          }
          .sp-gl-head {
            display: flex; justify-content: space-between; align-items: center;
            padding-bottom: 10px; border-bottom: 1px solid rgba(255,255,255,0.12);
          }
          .sp-gl-canvas-wrap {
            position: relative; display: flex; flex-direction: column; align-items: center; margin: 12px 0 8px;
          }
          .sp-gl-country-pill {
            margin-top: 8px; padding: 6px 18px; border-radius: 999px;
            background: linear-gradient(135deg, rgba(56,189,248,0.28), rgba(99,102,241,0.26));
            border: 1.5px solid rgba(125,211,252,0.55);
            font-weight: 900; font-size: 1.15rem; color: #fef9c3; letter-spacing: 0.02em;
            min-height: 36px; display: inline-flex; align-items: center; gap: 10px;
          }
          .sp-gl-palette {
            display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px; margin: 12px 0;
          }
          .sp-gl-color-btn {
            display: flex; align-items: center; gap: 8px; padding: 10px 11px;
            border-radius: 13px; border: 2px solid rgba(255,255,255,0.2);
            background: rgba(255,255,255,0.07); color: #f8fafc;
            font-weight: 800; font-size: 0.86rem; cursor: pointer;
            transition: transform 0.12s, border-color 0.15s, background 0.15s;
          }
          .sp-gl-color-btn:active { transform: scale(0.95); }
          .sp-gl-color-btn.picked {
            border-color: #fde047; background: rgba(250, 204, 21, 0.22);
            box-shadow: 0 0 14px rgba(250, 204, 21, 0.35);
          }
          .sp-gl-swatch {
            width: 24px; height: 24px; border-radius: 7px; flex-shrink: 0;
            border: 1.5px solid rgba(255,255,255,0.65);
          }
          .sp-gl-flag-box {
            width: 168px; height: 112px; border-radius: 12px; overflow: hidden;
            margin: 10px auto; border: 2px solid rgba(253,224,71,0.7);
            box-shadow: 0 10px 26px rgba(0,0,0,0.45);
          }
          .sp-gl-flag-box svg { width: 100%; height: 100%; display: block; }
          .sp-gl-btn {
            background: linear-gradient(135deg, #0284c7, #6366f1); color: #fff;
            border: 1px solid rgba(255,255,255,0.35); border-radius: 12px;
            padding: 10px 18px; font-weight: 800; font-size: 0.88rem; cursor: pointer;
          }
          .sp-gl-btn-gold {
            background: linear-gradient(135deg, #d97706, #ea580c); color: #fef9c3;
            border: 1px solid rgba(253,224,71,0.65); border-radius: 12px;
            padding: 10px 16px; font-weight: 900; font-size: 0.86rem; cursor: pointer;
          }
          .sp-gl-btn-soft {
            background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.24);
            color: #e2e8f0; border-radius: 11px; padding: 9px 14px; font-weight: 800; font-size: 0.84rem; cursor: pointer;
          }
          .sp-gl-feedback { min-height: 22px; text-align: center; font-weight: 800; font-size: 0.86rem; margin-top: 8px; }
        </style>
        <div class="sp-gl-card">
          <div class="sp-gl-head">
            <div>
              <div style="font-weight:900; font-size:1.05rem; color:#7dd3fc;">Шкільний Глобус: Країни та Прапори</div>
              <div style="font-size:0.75rem; color:#cbd5e1;">Вивчено країн: <b id="sp-gl-count" style="color:#fde047;">0</b> / ${COUNTRIES.length}</div>
            </div>
            <button class="sp-gl-btn-soft" style="padding:5px 11px;" onclick="window.SPIRIT_GLOBE.close()">✕</button>
          </div>
          <div class="sp-gl-canvas-wrap">
            <canvas id="sp-globe-canvas" width="210" height="210" style="width:155px;height:155px;"></canvas>
            <div class="sp-gl-country-pill" id="sp-gl-country">Крутимо Землю...</div>
          </div>
          <div id="sp-gl-body"></div>
          <div class="sp-gl-feedback" id="sp-gl-feedback"></div>
        </div>
      `;
      document.body.appendChild(div);
    }

    open() {
      this.ensureDOM();
      document.getElementById('sp-globe-overlay').style.display = 'flex';
      this.syncCount();
      this.startAnimLoop();
      this.spinForCountry();
    }

    close() {
      const ov = document.getElementById('sp-globe-overlay');
      if (ov) ov.style.display = 'none';
      if (this.animId) { cancelAnimationFrame(this.animId); this.animId = null; }
      clearTimeout(this.spinTimeout);
    }

    syncCount() {
      const el = document.getElementById('sp-gl-count');
      if (el) el.textContent = this.learned.length;
    }

    setFeedback(msg, ok = false) {
      const el = document.getElementById('sp-gl-feedback');
      if (!el) return;
      el.style.color = ok ? '#4ade80' : '#fda4af';
      el.textContent = msg;
    }

    startAnimLoop() {
      if (this.animId) cancelAnimationFrame(this.animId);
      let last = performance.now();
      const tick = (now) => {
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        this.spinAngle += this.spinSpeed * dt;
        if (this.stage === 'spinning') {
          this.spinSpeed = Math.max(0.55, this.spinSpeed * Math.pow(0.28, dt));
        } else {
          this.spinSpeed += (0.45 - this.spinSpeed) * Math.min(1, dt * 4);
        }
        this.drawEarthCanvas();
        this.animId = requestAnimationFrame(tick);
      };
      this.animId = requestAnimationFrame(tick);
    }

    drawEarthCanvas() {
      const c = document.getElementById('sp-globe-canvas');
      if (!c) return;
      const ctx = c.getContext('2d');
      const w = c.width, h = c.height, cx = w * 0.5, cy = h * 0.5, r = 82;
      ctx.clearRect(0, 0, w, h);

      // Атмосферне сяйво навколо Землі
      const halo = ctx.createRadialGradient(cx, cy, r * 0.82, cx, cy, r + 18);
      halo.addColorStop(0, 'rgba(56, 189, 248, 0.42)');
      halo.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(cx, cy, r + 18, 0, Math.PI * 2); ctx.fill();

      // Океан Землі (сферичний об'ємний градієнт)
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
      const ocean = ctx.createRadialGradient(cx - 26, cy - 26, 12, cx, cy, r);
      ocean.addColorStop(0, '#38bdf8');
      ocean.addColorStop(0.55, '#0284c7');
      ocean.addColorStop(1, '#0c4a6e');
      ctx.fillStyle = ocean;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      // Лінії паралелей (широти)
      ctx.strokeStyle = 'rgba(255,255,255,0.13)';
      ctx.lineWidth = 1.2;
      [-42, 0, 42].forEach(dy => {
        ctx.beginPath(); ctx.moveTo(cx - r, cy + dy); ctx.lineTo(cx + r, cy + dy); ctx.stroke();
      });

      // Материки, які плавно обертаються навколо кулі!
      const blobs = [
        { lon: 0.2,  lat: -18, rx: 32, ry: 22, col: '#4ade80' }, // Європа / Азія
        { lon: 1.0,  lat: 16,  rx: 22, ry: 28, col: '#86efac' }, // Африка
        { lon: 2.3,  lat: -12, rx: 36, ry: 24, col: '#22c55e' }, // Азія
        { lon: 3.1,  lat: 34,  rx: 20, ry: 14, col: '#facc15' }, // Австралія
        { lon: 4.5,  lat: -20, rx: 28, ry: 24, col: '#4ade80' }, // Півн. Америка
        { lon: 5.0,  lat: 26,  rx: 18, ry: 26, col: '#34d399' }  // Півд. Америка
      ];
      const TWO_PI = Math.PI * 2;
      blobs.forEach(b => {
        const a = (b.lon + this.spinAngle) % TWO_PI;
        const norm = a < 0 ? a + TWO_PI : a;
        const sinA = Math.sin(norm);
        const cosA = Math.cos(norm);
        if (cosA > -0.25) {
          const px = cx + sinA * (r * 0.78);
          const py = cy + b.lat;
          const squeeze = Math.max(0.22, cosA);
          ctx.save();
          ctx.translate(px, py);
          ctx.fillStyle = b.col;
          ctx.globalAlpha = Math.min(0.95, 0.45 + cosA * 0.6);
          ctx.beginPath();
          ctx.ellipse(0, 0, b.rx * squeeze, b.ry, 0.25, 0, TWO_PI);
          ctx.fill();
          ctx.restore();
        }
      });

      // Легкі білі хмарки
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (let i = 0; i < 4; i++) {
        const ca = (i * 1.6 + this.spinAngle * 1.25) % TWO_PI;
        if (Math.cos(ca) > 0) {
          ctx.beginPath();
          ctx.ellipse(cx + Math.sin(ca) * r * 0.72, cy - 34 + i * 24, 24 * Math.cos(ca), 6, 0, 0, TWO_PI);
          ctx.fill();
        }
      }

      // Сонячний блік і тінь об'єму сфери
      const shade = ctx.createRadialGradient(cx - 32, cy - 34, 6, cx, cy, r);
      shade.addColorStop(0, 'rgba(255,255,255,0.34)');
      shade.addColorStop(0.65, 'rgba(255,255,255,0)');
      shade.addColorStop(1, 'rgba(7, 14, 30, 0.56)');
      ctx.fillStyle = shade;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.restore();

      // Золотий меридіан-обідок глобуса
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.75)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, r + 1.5, 0, Math.PI * 2); ctx.stroke();

      // Маркер зупинки (золота точка в центрі, коли країна випала!)
      if (this.stage !== 'spinning') {
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(cx, cy, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }

    spinForCountry() {
      clearTimeout(this.spinTimeout);
      this.stage = 'spinning';
      this.spinSpeed = 10.5;
      this.selectedColors.clear();
      this.setFeedback('');

      // Пріоритет ще не вивченим країнам, щоб Даніка поступово відкрила всі 20!
      const unlearned = COUNTRIES.filter(c => !this.learned.includes(c.id));
      const pool = unlearned.length > 0 ? unlearned : COUNTRIES;
      let chosen = pool[Math.floor(Math.random() * pool.length)];
      if (this.currentCountry && pool.length > 1 && chosen.id === this.currentCountry.id) {
        chosen = pool[(pool.indexOf(chosen) + 1) % pool.length];
      }
      this.currentCountry = chosen;

      const labelEl = document.getElementById('sp-gl-country');
      const bodyEl = document.getElementById('sp-gl-body');
      bodyEl.innerHTML = `<div style="text-align:center; padding:18px; color:#94a3b8; font-weight:800;">Земля обертається... Яка країна випаде зараз?</div>`;

      if (window.soundFX && window.soundFX.playWhoosh) window.soundFX.playWhoosh();

      // Швидка рулетка назв країн під час обертання Землі
      let ticks = 0;
      const maxTicks = 13;
      const roll = () => {
        ticks++;
        if (ticks < maxTicks) {
          const rnd = COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)];
          if (labelEl) labelEl.textContent = rnd.name + '...';
          this.spinTimeout = setTimeout(roll, 75 + ticks * 12);
        } else {
          this.stage = 'colors';
          if (window.soundFX && window.soundFX.playSparkle) window.soundFX.playSparkle();
          this.renderColorChallenge();
        }
      };
      roll();
    }

    renderColorChallenge() {
      const c = this.currentCountry;
      const labelEl = document.getElementById('sp-gl-country');
      if (labelEl) {
        labelEl.innerHTML = `<span>${c.name} <span style="color:#7dd3fc;font-size:0.9rem;">(${c.en})</span></span>
          <button class="sp-gl-btn-soft" style="padding:3px 9px;font-size:0.74rem;" onclick="window.SPIRIT_GLOBE.speak('${c.en}')">Озвучити</button>`;
      }

      const bodyEl = document.getElementById('sp-gl-body');
      const needCount = c.colors.length;
      bodyEl.innerHTML = `
        <div style="text-align:center; font-size:0.92rem; font-weight:800; color:#e2e8f0; margin-top:4px;">
          Відгадай кольори прапора країни <b style="color:#fde047;">${c.name}</b>!
        </div>
        <div style="text-align:center; font-size:0.78rem; color:#94a3b8; margin-top:3px;">
          Обери <b style="color:#7dd3fc;">${needCount}</b> ${needCount === 2 ? 'основні кольори' : 'основні кольори'} нижче:
        </div>
        <div class="sp-gl-palette">
          ${COLORS.map(col => `
            <button class="sp-gl-color-btn ${this.selectedColors.has(col.id) ? 'picked' : ''}" data-cid="${col.id}">
              <span class="sp-gl-swatch" style="background:${col.hex};"></span>
              <span>${col.name}</span>
            </button>
          `).join('')}
        </div>
        <div style="display:flex; justify-content:center; gap:9px; flex-wrap:wrap; margin-top:10px;">
          <button class="sp-gl-btn-soft" id="gl-hint-btn">Підказка</button>
          <button class="sp-gl-btn" id="gl-check-btn">Перевірити прапор!</button>
          <button class="sp-gl-btn-soft" id="gl-respin-btn">Інша країна</button>
        </div>
      `;

      bodyEl.querySelectorAll('[data-cid]').forEach(btn => {
        btn.onclick = () => {
          const id = btn.dataset.cid;
          if (this.selectedColors.has(id)) this.selectedColors.delete(id);
          else this.selectedColors.add(id);
          if (window.soundFX && window.soundFX.playClick) window.soundFX.playClick();
          this.setFeedback('');
          this.renderColorChallenge();
        };
      });

      bodyEl.querySelector('#gl-hint-btn').onclick = () => {
        this.setFeedback(c.hint, true);
      };

      bodyEl.querySelector('#gl-respin-btn').onclick = () => this.spinForCountry();

      bodyEl.querySelector('#gl-check-btn').onclick = () => {
        const picked = Array.from(this.selectedColors).sort().join(',');
        const target = c.colors.slice().sort().join(',');
        if (picked === target) {
          this.onFlagSolved();
        } else if (this.selectedColors.size < c.colors.length) {
          this.setFeedback(`Обери ще кольори — на прапорі ${c.name} їх рівно ${c.colors.length}!`);
        } else if (this.selectedColors.size > c.colors.length) {
          this.setFeedback(`Трохи забагато кольорів! На прапорі ${c.name} рівно ${c.colors.length} кольори.`);
        } else {
          this.setFeedback('Майже вгадала! Спробуй інший колір або натисни «Підказка».');
        }
      };
    }

    onFlagSolved() {
      const c = this.currentCountry;
      this.stage = 'revealed';
      if (!this.learned.includes(c.id)) {
        this.learned.push(c.id);
        this.saveLearned();
        this.syncCount();
      }
      if (window.roblox3D) {
        window.roblox3D.awardCoins(20);
        window.roblox3D.awardXP(25);
      }
      const colorNames = c.colors.map(id => (COLORS.find(x => x.id === id) || {}).name).join(', ');
      if (window.SPIRIT_REWARDS && window.SPIRIT_REWARDS.recordLearning) {
        window.SPIRIT_REWARDS.recordLearning('Географія', `Прапор країни ${c.name}: ${colorNames}`);
      }
      if (window.confetti) window.confetti({ particleCount: 75, spread: 75 });
      if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
      this.speak(c.en);

      this.setFeedback(`Браво! Правильний прапор ${c.name}! +20 монет і +25 XP!`, true);

      const bodyEl = document.getElementById('sp-gl-body');
      bodyEl.innerHTML = `
        <div class="sp-gl-flag-box">${c.svg}</div>
        <div style="text-align:center; font-size:0.84rem; color:#cbd5e1; margin:6px 0 12px; line-height:1.4;">
          ${c.fact}
        </div>
        <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
          <button class="sp-gl-btn-gold" id="gl-bonus-cap">Бонус (за бажанням): Столиця (+20 монет)</button>
          <button class="sp-gl-btn" id="gl-next-btn">Крутнути глобус далі!</button>
        </div>
      `;

      bodyEl.querySelector('#gl-bonus-cap').onclick = () => this.renderCapitalBonus();
      bodyEl.querySelector('#gl-next-btn').onclick = () => this.spinForCountry();
    }

    renderCapitalBonus() {
      const c = this.currentCountry;
      this.stage = 'capital';
      this.setFeedback('');
      const opts = [c.capital, ...c.wrongCaps].sort(() => Math.random() - 0.5);

      const bodyEl = document.getElementById('sp-gl-body');
      bodyEl.innerHTML = `
        <div class="sp-gl-flag-box" style="width:120px;height:80px;">${c.svg}</div>
        <div style="text-align:center; font-size:0.95rem; font-weight:900; color:#fde047; margin:8px 0 10px;">
          Бонусне питання: Яка столиця країни ${c.name}?
        </div>
        <div style="display:flex; justify-content:center; gap:9px; flex-wrap:wrap; margin-bottom:12px;">
          ${opts.map(cap => `<button class="sp-gl-btn" data-cap="${cap}" style="min-width:120px;">${cap}</button>`).join('')}
        </div>
        <div style="text-align:center;">
          <button class="sp-gl-btn-soft" id="gl-skip-cap">Пропустити і крутнути далі</button>
        </div>
      `;

      bodyEl.querySelector('#gl-skip-cap').onclick = () => this.spinForCountry();
      bodyEl.querySelectorAll('[data-cap]').forEach(btn => {
        btn.onclick = () => {
          if (btn.dataset.cap === c.capital) {
            if (window.roblox3D) {
              window.roblox3D.awardCoins(20);
              window.roblox3D.awardXP(25);
            }
            if (window.SPIRIT_REWARDS && window.SPIRIT_REWARDS.recordLearning) {
              window.SPIRIT_REWARDS.recordLearning('Столиці', `${c.name} — столиця ${c.capital}`);
            }
            if (window.confetti) window.confetti({ particleCount: 90, spread: 85 });
            if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
            this.setFeedback(`Супер-розумниця! Столиця ${c.name} — ${c.capital}! +20 бонусних монет!`, true);
            bodyEl.innerHTML = `
              <div class="sp-gl-flag-box">${c.svg}</div>
              <div style="text-align:center; font-size:0.95rem; font-weight:900; color:#4ade80; margin:8px 0 12px;">
                ${c.name} — столиця ${c.capital}!
              </div>
              <div style="text-align:center;">
                <button class="sp-gl-btn" id="gl-next-after-cap">Крутнути глобус ще раз!</button>
              </div>
            `;
            bodyEl.querySelector('#gl-next-after-cap').onclick = () => this.spinForCountry();
          } else {
            this.setFeedback('Не зовсім — спробуй інше місто!');
          }
        };
      });
    }
  }

  window.SPIRIT_GLOBE = new SpiritGlobeGame();
})();
