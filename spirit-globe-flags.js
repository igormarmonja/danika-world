// ============================================================================
// SPIRITFARER SPINNING GLOBE v2: 20 COUNTRIES, 4-FLAG QUIZ, REVERSE MODE
// (FLAG -> COUNTRY), HIGHLIGHTED EUROPE/WORLD BORDER MAP, UA + ES NAMES
// & OPTIONAL CAPITAL BONUS (v20261207_5)
// ============================================================================

(function () {
  const GLOBE_SAVE_KEY = 'danika_globe_countries_v2';

  const COUNTRIES = [
    {
      id: 'es', name: 'Іспанія', es: 'España', capital: 'Мадрид (Madrid)', wrongCaps: ['Барселона', 'Лісабон'],
      mapType: 'europe', fact: 'В Іспанії ростуть сонячні апельсини Гандії та стоїть величний Мадрид!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="60" fill="#c60b1e"/><rect y="15" width="90" height="30" fill="#ffc400"/><rect x="18" y="22" width="12" height="16" rx="3" fill="#c60b1e" stroke="#92400e" stroke-width="1.5"/></svg>`
    },
    {
      id: 'ua', name: 'Україна', es: 'Ucrania', capital: 'Київ (Kiev)', wrongCaps: ['Львів', 'Варшава'],
      mapType: 'europe', fact: 'Україна — найбільша країна повністю в Європі, зі столицею Києвом на Дніпрі!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="30" fill="#0057b7"/><rect y="30" width="90" height="30" fill="#ffd700"/></svg>`
    },
    {
      id: 'pl', name: 'Польща', es: 'Polonia', capital: 'Варшава (Varsovia)', wrongCaps: ['Краків', 'Прага'],
      mapType: 'europe', fact: 'Польща — західна сусідка України з красивим Балтійським узбережжям!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="30" fill="#ffffff"/><rect y="30" width="90" height="30" fill="#dc143c"/></svg>`
    },
    {
      id: 'fr', name: 'Франція', es: 'Francia', capital: 'Париж (París)', wrongCaps: ['Рим', 'Берлін'],
      mapType: 'europe', fact: 'У Парижі стоїть знаменита Ейфелева вежа і печуть хрусткі круасани!',
      svg: `<svg viewBox="0 0 90 60"><rect width="30" height="60" fill="#0055a4"/><rect x="30" width="30" height="60" fill="#ffffff"/><rect x="60" width="30" height="60" fill="#ef4135"/></svg>`
    },
    {
      id: 'it', name: 'Італія', es: 'Italia', capital: 'Рим (Roma)', wrongCaps: ['Венеція', 'Афіни'],
      mapType: 'europe', fact: 'На карті Європи Італія схожа на чобіток — це батьківщина піци та морозива джелато!',
      svg: `<svg viewBox="0 0 90 60"><rect width="30" height="60" fill="#009246"/><rect x="30" width="30" height="60" fill="#ffffff"/><rect x="60" width="30" height="60" fill="#ce2b37"/></svg>`
    },
    {
      id: 'de', name: 'Німеччина', es: 'Alemania', capital: 'Берлін (Berlín)', wrongCaps: ['Мюнхен', 'Відень'],
      mapType: 'europe', fact: 'У Німеччині понад 20 тисяч казкових замків і знамениті Бранденбурзькі ворота!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="20" fill="#111827"/><rect y="20" width="90" height="20" fill="#dd0000"/><rect y="40" width="90" height="20" fill="#ffce00"/></svg>`
    },
    {
      id: 'gb', name: 'Велика Британія', es: 'Reino Unido', capital: 'Лондон (Londres)', wrongCaps: ['Дублін', 'Париж'],
      mapType: 'europe', fact: 'Острівна країна з двоповерховими червоними автобусами та годинником Біг-Бен!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="60" fill="#012169"/><path d="M0 0L90 60M90 0L0 60" stroke="#fff" stroke-width="11"/><path d="M0 0L90 60M90 0L0 60" stroke="#c8102e" stroke-width="5"/><path d="M45 0V60M0 30H90" stroke="#fff" stroke-width="16"/><path d="M45 0V60M0 30H90" stroke="#c8102e" stroke-width="9"/></svg>`
    },
    {
      id: 'pt', name: 'Португалія', es: 'Portugal', capital: 'Лісабон (Lisboa)', wrongCaps: ['Мадрид', 'Порту'],
      mapType: 'europe', fact: 'Сусідка Іспанії на самому заході Європи біля хвиль Атлантичного океану!',
      svg: `<svg viewBox="0 0 90 60"><rect width="36" height="60" fill="#006600"/><rect x="36" width="54" height="60" fill="#ff0000"/><circle cx="36" cy="30" r="10" fill="#ffcc00" stroke="#92400e" stroke-width="1.5"/></svg>`
    },
    {
      id: 'se', name: 'Швеція', es: 'Suecia', capital: 'Стокгольм (Estocolmo)', wrongCaps: ['Осло', 'Берлін'],
      mapType: 'europe', fact: 'У північній Швеції придумали казки про Пеппі Довгупанчоху та Карлсона!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="60" fill="#006aa7"/><rect x="26" width="12" height="60" fill="#fecc00"/><rect y="24" width="90" height="12" fill="#fecc00"/></svg>`
    },
    {
      id: 'ch', name: 'Швейцарія', es: 'Suiza', capital: 'Берн (Berna)', wrongCaps: ['Женева', 'Цюрих'],
      mapType: 'europe', fact: 'Гірська країна в серці Альп, відома озерами, годинниками й шоколадом!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="60" fill="#da291c"/><rect x="39" y="13" width="12" height="34" fill="#ffffff"/><rect x="28" y="24" width="34" height="12" fill="#ffffff"/></svg>`
    },
    {
      id: 'gr', name: 'Греція', es: 'Grecia', capital: 'Афіни (Atenas)', wrongCaps: ['Рим', 'Анкара'],
      mapType: 'europe', fact: 'У сонячній Греції на березі Середземного моря народилися Олімпійські ігри!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="60" fill="#0d5eaf"/><rect y="7" width="90" height="6.6" fill="#fff"/><rect y="20" width="90" height="6.6" fill="#fff"/><rect y="33" width="90" height="6.6" fill="#fff"/><rect y="47" width="90" height="6.6" fill="#fff"/><rect width="33" height="33" fill="#0d5eaf"/><rect x="13" width="7" height="33" fill="#fff"/><rect y="13" width="33" height="7" fill="#fff"/></svg>`
    },
    {
      id: 'tr', name: 'Туреччина', es: 'Turquía', capital: 'Анкара (Ankara)', wrongCaps: ['Стамбул', 'Каїр'],
      mapType: 'europe', fact: 'У Туреччині є казкова Каппадокія, де щоранку злітають сотні повітряних куль!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="60" fill="#e30a17"/><circle cx="38" cy="30" r="13" fill="#fff"/><circle cx="42" cy="30" r="10.5" fill="#e30a17"/><polygon points="56,30 62,32 58,27 58,33 62,28" fill="#fff"/></svg>`
    },
    {
      id: 'nl', name: 'Нідерланди', es: 'Países Bajos', capital: 'Амстердам (Ámsterdam)', wrongCaps: ['Брюссель', 'Берлін'],
      mapType: 'europe', fact: 'У Нідерландах цвітуть цілі моря різнокольорових тюльпанів і крутяться вітряки!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="20" fill="#ae1c28"/><rect y="20" width="90" height="20" fill="#ffffff"/><rect y="40" width="90" height="20" fill="#21468b"/></svg>`
    },
    {
      id: 'cz', name: 'Чехія', es: 'Chequia', capital: 'Прага (Praga)', wrongCaps: ['Варшава', 'Відень'],
      mapType: 'europe', fact: 'Чехія лежить у самому центрі Європи, а Прага славиться казковими вежами!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="30" fill="#ffffff"/><rect y="30" width="90" height="30" fill="#d7141a"/><polygon points="0,0 44,30 0,60" fill="#11457e"/></svg>`
    },
    {
      id: 'jp', name: 'Японія', es: 'Japón', capital: 'Токіо (Tokio)', wrongCaps: ['Сеул', 'Пекін'],
      mapType: 'world', fact: 'Японія — острівна Країна вранішнього сонця, де навесні цвіте рожева сакура!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="60" fill="#ffffff"/><circle cx="45" cy="30" r="16" fill="#bc002d"/></svg>`
    },
    {
      id: 'us', name: 'США', es: 'Estados Unidos', capital: 'Вашингтон (Washington)', wrongCaps: ['Нью-Йорк', 'Оттава'],
      mapType: 'world', fact: 'На прапорі США 50 білих зірочок — по одній для кожного штату!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="60" fill="#ffffff"/><rect y="0" width="90" height="8.5" fill="#b22234"/><rect y="17" width="90" height="8.5" fill="#b22234"/><rect y="34" width="90" height="8.5" fill="#b22234"/><rect y="51" width="90" height="9" fill="#b22234"/><rect width="38" height="34" fill="#3c3b6e"/><circle cx="10" cy="9" r="2.2" fill="#fff"/><circle cx="20" cy="9" r="2.2" fill="#fff"/><circle cx="30" cy="9" r="2.2" fill="#fff"/><circle cx="15" cy="17" r="2.2" fill="#fff"/><circle cx="25" cy="17" r="2.2" fill="#fff"/><circle cx="10" cy="25" r="2.2" fill="#fff"/><circle cx="20" cy="25" r="2.2" fill="#fff"/><circle cx="30" cy="25" r="2.2" fill="#fff"/></svg>`
    },
    {
      id: 'ca', name: 'Канада', es: 'Canadá', capital: 'Оттава (Ottawa)', wrongCaps: ['Торонто', 'Вашингтон'],
      mapType: 'world', fact: 'Канада славиться солодким кленовим сиропом та величезними зеленими лісами!',
      svg: `<svg viewBox="0 0 90 60"><rect width="22" height="60" fill="#ff0000"/><rect x="22" width="46" height="60" fill="#ffffff"/><rect x="68" width="22" height="60" fill="#ff0000"/><path d="M45 14l4 10 9-3-4 10 8 4-9 3 2 6-10-2v8h-2v-8l-10 2 2-6-9-3 8-4-4-10 9 3z" fill="#ff0000"/></svg>`
    },
    {
      id: 'br', name: 'Бразилія', es: 'Brasil', capital: 'Бразиліа (Brasilia)', wrongCaps: ['Ріо-де-Жанейро', 'Мадрид'],
      mapType: 'world', fact: 'Бразилія — найбільша країна Південної Америки, край футболу й карнавалів!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="60" fill="#009c3b"/><polygon points="45,7 81,30 45,53 9,30" fill="#ffdf00"/><circle cx="45" cy="30" r="12" fill="#002776"/><path d="M34 28q11-5 22 2" stroke="#fff" stroke-width="2.2" fill="none"/></svg>`
    },
    {
      id: 'eg', name: 'Єгипет', es: 'Egipto', capital: 'Каїр (El Cairo)', wrongCaps: ['Афіни', 'Туніс'],
      mapType: 'world', fact: 'У Єгипті на берегах річки Ніл височіють стародавні піраміди та Сфінкс!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="20" fill="#ce1126"/><rect y="20" width="90" height="20" fill="#ffffff"/><rect y="40" width="90" height="20" fill="#111827"/><circle cx="45" cy="30" r="5" fill="#c09300"/></svg>`
    },
    {
      id: 'au', name: 'Австралія', es: 'Australia', capital: 'Канберра (Camberra)', wrongCaps: ['Сідней', 'Лондон'],
      mapType: 'world', fact: 'Австралія — цілий сонячний материк, де живуть кенгуру та пухнасті коали!',
      svg: `<svg viewBox="0 0 90 60"><rect width="90" height="60" fill="#00008b"/><rect width="40" height="28" fill="#012169"/><path d="M0 0L40 28M40 0L0 28" stroke="#fff" stroke-width="5"/><path d="M20 0V28M0 14H40" stroke="#fff" stroke-width="8"/><path d="M20 0V28M0 14H40" stroke="#c8102e" stroke-width="4.5"/><circle cx="20" cy="44" r="4.5" fill="#fff"/><circle cx="66" cy="18" r="3" fill="#fff"/><circle cx="75" cy="29" r="2.8" fill="#fff"/><circle cx="65" cy="42" r="3.2" fill="#fff"/><circle cx="57" cy="28" r="2.6" fill="#fff"/></svg>`
    }
  ];

  // Стилізована карта Європи з чіткими впізнаваними кордонами країн (viewBox 360x220)
  const EUROPE_SHAPES = {
    pt: 'M42,144 L54,142 L56,162 L51,182 L40,180 L43,160 Z',
    es: 'M53,138 L94,136 L108,148 L96,178 L72,186 L51,182 L55,160 Z',
    fr: 'M94,104 L126,96 L146,112 L143,138 L124,148 L96,144 L86,122 Z',
    gb: 'M90,56 L106,52 L114,74 L118,90 L98,94 L88,82 L94,70 Z',
    nl: 'M134,82 L148,79 L152,92 L138,96 Z',
    de: 'M146,78 L180,76 L186,104 L174,122 L146,120 L142,98 Z',
    ch: 'M144,121 L166,119 L169,132 L146,133 Z',
    it: 'M152,133 L175,131 L188,148 L208,170 L203,186 L191,184 L184,167 L166,154 L152,144 Z',
    cz: 'M176,103 L204,101 L208,114 L180,117 Z',
    pl: 'M182,72 L224,70 L229,102 L204,106 L180,100 Z',
    ua: 'M228,84 L268,78 L302,94 L296,124 L266,128 L244,132 L226,114 Z',
    se: 'M170,18 L190,14 L198,42 L188,68 L172,66 L176,40 Z',
    gr: 'M216,158 L238,156 L242,174 L232,190 L218,184 L222,170 Z',
    tr: 'M252,148 L334,144 L340,174 L256,178 Z'
  };

  // Контекстні сусідні землі Європи (Норвегія, Фінляндія, Балкани, Румунія/Білорусь, Ірландія)
  const EUROPE_CONTEXT = [
    'M154,20 L170,18 L174,56 L158,62 L148,44 Z', // Норвегія
    'M194,16 L216,18 L220,56 L198,58 Z',          // Фінляндія
    'M76,72 L86,70 L88,84 L74,86 Z',              // Ірландія
    'M176,118 L216,116 L224,136 L194,144 L176,132 Z', // Австрія/Угорщина
    'M216,124 L252,124 L252,150 L216,156 L200,144 Z', // Румунія/Балкани
    'M224,68 L254,66 L258,84 L228,84 Z'           // Білорусь/Балтія
  ];

  // Стилізована карта світу для позаєвропейських країн (США, Канада, Бразилія, Єгипет, Японія, Австралія)
  const WORLD_CONTEXT = [
    'M18,28 L112,24 L118,58 L98,94 L66,102 L48,88 L22,56 Z',     // Північна Америка
    'M84,108 L128,112 L134,148 L110,190 L92,184 L82,138 Z',      // Південна Америка
    'M154,32 L214,28 L224,70 L166,76 L150,58 Z',                 // Європа
    'M156,78 L214,80 L226,124 L202,168 L176,164 L154,114 Z',     // Африка
    'M214,26 L326,30 L334,88 L290,108 L230,96 L218,70 Z',        // Азія
    'M276,132 L334,132 L340,174 L282,176 Z'                      // Австралія
  ];
  const WORLD_SHAPES = {
    ca: 'M20,28 L112,24 L116,58 L34,58 L22,46 Z',
    us: 'M30,58 L108,58 L98,88 L56,90 L32,76 Z',
    br: 'M94,114 L128,118 L134,150 L114,166 L96,144 Z',
    eg: 'M196,82 L216,82 L218,100 L196,100 Z',
    jp: 'M324,54 L336,50 L340,68 L330,84 L320,80 L326,66 Z',
    au: 'M278,134 L332,134 L338,172 L284,174 Z'
  };

  function renderCountryBorderMap(country, revealHighlight = true) {
    if (country.mapType === 'europe') {
      const shapes = Object.entries(EUROPE_SHAPES).map(([id, d]) => {
        const active = revealHighlight && id === country.id;
        return `<path d="${d}" fill="${active ? '#facc15' : '#334155'}" stroke="${active ? '#fef9c3' : '#64748b'}" stroke-width="${active ? 2.6 : 1.1}" ${active ? 'filter="url(#gl-glow)"' : ''}/>`;
      }).join('');
      const ctxBg = EUROPE_CONTEXT.map(d => `<path d="${d}" fill="#1e293b" stroke="#475569" stroke-width="0.9"/>`).join('');
      return `
        <svg viewBox="0 0 360 205" style="width:100%; height:100%; display:block;">
          <defs>
            <filter id="gl-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.5" result="b"/>
              <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>
          <rect width="360" height="205" rx="12" fill="#0c2d48"/>
          ${ctxBg}
          ${shapes}
          <text x="10" y="195" fill="rgba(186,230,253,0.72)" font-size="10" font-weight="800" font-family="Nunito,sans-serif">КАРТА ЄВРОПИ • EUROPA</text>
        </svg>`;
    } else {
      const ctxBg = WORLD_CONTEXT.map(d => `<path d="${d}" fill="#26354d" stroke="#475569" stroke-width="1"/>`).join('');
      const d = WORLD_SHAPES[country.id] || '';
      return `
        <svg viewBox="0 0 360 205" style="width:100%; height:100%; display:block;">
          <defs>
            <filter id="gl-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.5" result="b"/>
              <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>
          <rect width="360" height="205" rx="12" fill="#0c2d48"/>
          ${ctxBg}
          ${revealHighlight && d ? `<path d="${d}" fill="#facc15" stroke="#fef9c3" stroke-width="2.6" filter="url(#gl-glow)"/>` : ''}
          <text x="10" y="195" fill="rgba(186,230,253,0.72)" font-size="10" font-weight="800" font-family="Nunito,sans-serif">КАРТА СВІТУ • MUNDO</text>
        </svg>`;
    }
  }

  class SpiritGlobeGame {
    constructor() {
      this.learned = this.loadLearned();
      this.currentCountry = null;
      this.modePref = 'mix'; // 'mix' | 'country_to_flag' | 'flag_to_country'
      this.roundMode = 'country_to_flag';
      this.roundCount = 0;
      this.stage = 'idle';
      this.spinAngle = 0;
      this.spinSpeed = 0.45;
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

    speakES(text) {
      if (!text || typeof window.speechSynthesis === 'undefined') return;
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'es-ES'; u.rate = 0.9;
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
            background: rgba(6, 11, 24, 0.82); backdrop-filter: blur(10px);
            display: none; align-items: center; justify-content: center; padding: 12px;
            font-family: 'Nunito', -apple-system, sans-serif; color: #f8fafc;
          }
          .sp-gl-card {
            background: linear-gradient(165deg, rgba(20, 32, 58, 0.97), rgba(10, 17, 34, 0.97));
            border: 1.5px solid rgba(125, 211, 252, 0.45);
            border-radius: 24px; max-width: 640px; width: 100%; max-height: 94vh; overflow-y: auto;
            padding: 18px 20px; box-shadow: 0 28px 72px rgba(0,0,0,0.75);
          }
          .sp-gl-head {
            display: flex; justify-content: space-between; align-items: center; gap: 10px;
            padding-bottom: 9px; border-bottom: 1px solid rgba(255,255,255,0.12);
          }
          .sp-gl-mode-bar { display: flex; gap: 6px; flex-wrap: wrap; margin: 10px 0; justify-content: center; }
          .sp-gl-mode-btn {
            background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.2);
            color: #cbd5e1; border-radius: 9px; padding: 5px 11px; font-weight: 800; font-size: 0.76rem; cursor: pointer;
          }
          .sp-gl-mode-btn.active {
            background: rgba(56,189,248,0.28); border-color: #7dd3fc; color: #f0f9ff;
          }
          .sp-gl-visual-row {
            display: flex; align-items: center; justify-content: center; gap: 14px; flex-wrap: wrap; margin: 8px 0;
          }
          .sp-gl-map-box {
            width: 268px; height: 152px; border-radius: 14px; overflow: hidden;
            border: 1.5px solid rgba(125, 211, 252, 0.42);
            box-shadow: 0 8px 24px rgba(0,0,0,0.45); background: #0c2d48;
          }
          .sp-gl-country-pill {
            padding: 6px 16px; border-radius: 999px;
            background: linear-gradient(135deg, rgba(56,189,248,0.28), rgba(99,102,241,0.26));
            border: 1.5px solid rgba(125,211,252,0.55);
            font-weight: 900; font-size: 1.08rem; color: #fef9c3;
            display: inline-flex; align-items: center; gap: 9px; margin: 4px auto 8px;
          }
          .sp-gl-flag-grid {
            display: grid; grid-template-columns: repeat(2, 1fr); gap: 11px; margin: 10px 0;
          }
          .sp-gl-flag-choice {
            background: rgba(255,255,255,0.07); border: 2px solid rgba(255,255,255,0.2);
            border-radius: 14px; padding: 10px; cursor: pointer; display: flex;
            align-items: center; justify-content: center; transition: transform 0.12s, border-color 0.15s;
          }
          .sp-gl-flag-choice:hover { border-color: #fde047; background: rgba(250,204,21,0.12); transform: translateY(-2px); }
          .sp-gl-flag-choice svg { width: 132px; height: 88px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.38); }
          .sp-gl-country-grid {
            display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin: 10px 0;
          }
          .sp-gl-country-choice {
            background: rgba(255,255,255,0.08); border: 2px solid rgba(255,255,255,0.22);
            border-radius: 14px; padding: 12px 10px; color: #f8fafc; cursor: pointer; text-align: center;
            transition: transform 0.12s, border-color 0.15s;
          }
          .sp-gl-country-choice:hover { border-color: #fde047; background: rgba(56,189,248,0.22); transform: translateY(-2px); }
          .sp-gl-flag-big {
            width: 174px; height: 116px; border-radius: 12px; overflow: hidden;
            margin: 6px auto; border: 2px solid rgba(253,224,71,0.75);
            box-shadow: 0 10px 26px rgba(0,0,0,0.48);
          }
          .sp-gl-flag-big svg { width: 100%; height: 100%; display: block; }
          .sp-gl-btn {
            background: linear-gradient(135deg, #0284c7, #6366f1); color: #fff;
            border: 1px solid rgba(255,255,255,0.35); border-radius: 12px;
            padding: 9px 17px; font-weight: 800; font-size: 0.86rem; cursor: pointer;
          }
          .sp-gl-btn-gold {
            background: linear-gradient(135deg, #d97706, #ea580c); color: #fef9c3;
            border: 1px solid rgba(253,224,71,0.65); border-radius: 12px;
            padding: 9px 15px; font-weight: 900; font-size: 0.84rem; cursor: pointer;
          }
          .sp-gl-btn-soft {
            background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.24);
            color: #e2e8f0; border-radius: 10px; padding: 7px 13px; font-weight: 800; font-size: 0.8rem; cursor: pointer;
          }
          .sp-gl-feedback { min-height: 22px; text-align: center; font-weight: 800; font-size: 0.86rem; margin-top: 8px; }
        </style>
        <div class="sp-gl-card">
          <div class="sp-gl-head">
            <div>
              <div style="font-weight:900; font-size:1.04rem; color:#7dd3fc;">Шкільний Глобус • Globo Terráqueo</div>
              <div style="font-size:0.75rem; color:#cbd5e1;">Вивчено країн: <b id="sp-gl-count" style="color:#fde047;">0</b> / ${COUNTRIES.length}</div>
            </div>
            <button class="sp-gl-btn-soft" onclick="window.SPIRIT_GLOBE.close()">✕</button>
          </div>
          <div class="sp-gl-mode-bar">
            <button class="sp-gl-mode-btn active" id="gl-m-mix" onclick="window.SPIRIT_GLOBE.setMode('mix')">Мікс (Обидва режими)</button>
            <button class="sp-gl-mode-btn" id="gl-m-c2f" onclick="window.SPIRIT_GLOBE.setMode('country_to_flag')">Країна → Прапор</button>
            <button class="sp-gl-mode-btn" id="gl-m-f2c" onclick="window.SPIRIT_GLOBE.setMode('flag_to_country')">Прапор → Країна</button>
          </div>
          <div class="sp-gl-visual-row">
            <canvas id="sp-globe-canvas" width="180" height="180" style="width:132px;height:132px;flex-shrink:0;"></canvas>
            <div class="sp-gl-map-box" id="sp-gl-map-box"></div>
          </div>
          <div style="text-align:center;" id="sp-gl-country-wrap"></div>
          <div id="sp-gl-body"></div>
          <div class="sp-gl-feedback" id="sp-gl-feedback"></div>
        </div>
      `;
      document.body.appendChild(div);
    }

    setMode(m) {
      this.modePref = m;
      ['mix', 'country_to_flag', 'flag_to_country'].forEach(k => {
        const id = k === 'mix' ? 'gl-m-mix' : (k === 'country_to_flag' ? 'gl-m-c2f' : 'gl-m-f2c');
        const el = document.getElementById(id);
        if (el) el.classList.toggle('active', k === m);
      });
      this.spinForCountry();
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
          this.spinSpeed = Math.max(0.6, this.spinSpeed * Math.pow(0.28, dt));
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
      const w = c.width, h = c.height, cx = w * 0.5, cy = h * 0.5, r = 70;
      ctx.clearRect(0, 0, w, h);

      const halo = ctx.createRadialGradient(cx, cy, r * 0.82, cx, cy, r + 15);
      halo.addColorStop(0, 'rgba(56, 189, 248, 0.42)');
      halo.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(cx, cy, r + 15, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
      const ocean = ctx.createRadialGradient(cx - 22, cy - 22, 10, cx, cy, r);
      ocean.addColorStop(0, '#38bdf8');
      ocean.addColorStop(0.55, '#0284c7');
      ocean.addColorStop(1, '#0c4a6e');
      ctx.fillStyle = ocean;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      const blobs = [
        { lon: 0.2, lat: -15, rx: 27, ry: 18, col: '#4ade80' },
        { lon: 1.0, lat: 14,  rx: 18, ry: 24, col: '#86efac' },
        { lon: 2.3, lat: -10, rx: 30, ry: 20, col: '#22c55e' },
        { lon: 3.1, lat: 28,  rx: 17, ry: 12, col: '#facc15' },
        { lon: 4.5, lat: -17, rx: 24, ry: 20, col: '#4ade80' },
        { lon: 5.0, lat: 22,  rx: 15, ry: 22, col: '#34d399' }
      ];
      const TWO_PI = Math.PI * 2;
      blobs.forEach(b => {
        const a = ((b.lon + this.spinAngle) % TWO_PI + TWO_PI) % TWO_PI;
        const cosA = Math.cos(a);
        if (cosA > -0.25) {
          ctx.save();
          ctx.translate(cx + Math.sin(a) * (r * 0.78), cy + b.lat);
          ctx.fillStyle = b.col;
          ctx.globalAlpha = Math.min(0.95, 0.45 + cosA * 0.6);
          ctx.beginPath();
          ctx.ellipse(0, 0, b.rx * Math.max(0.22, cosA), b.ry, 0.25, 0, TWO_PI);
          ctx.fill();
          ctx.restore();
        }
      });

      const shade = ctx.createRadialGradient(cx - 26, cy - 28, 6, cx, cy, r);
      shade.addColorStop(0, 'rgba(255,255,255,0.34)');
      shade.addColorStop(0.65, 'rgba(255,255,255,0)');
      shade.addColorStop(1, 'rgba(7, 14, 30, 0.56)');
      ctx.fillStyle = shade;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.restore();

      ctx.strokeStyle = 'rgba(253, 224, 71, 0.78)';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(cx, cy, r + 1.2, 0, Math.PI * 2); ctx.stroke();
    }

    pickDistractors(correct, count = 3) {
      const others = COUNTRIES.filter(c => c.id !== correct.id).sort(() => Math.random() - 0.5);
      return [correct, ...others.slice(0, count)].sort(() => Math.random() - 0.5);
    }

    spinForCountry() {
      clearTimeout(this.spinTimeout);
      this.stage = 'spinning';
      this.spinSpeed = 10.5;
      this.setFeedback('');

      // Обираємо режим раунду (у режимі «Мікс» чергуємо Країна->Прапор та Прапор->Країна!)
      this.roundCount++;
      this.roundMode = this.modePref === 'mix'
        ? (this.roundCount % 2 === 1 ? 'country_to_flag' : 'flag_to_country')
        : this.modePref;

      const unlearned = COUNTRIES.filter(c => !this.learned.includes(c.id));
      const pool = unlearned.length > 0 ? unlearned : COUNTRIES;
      let chosen = pool[Math.floor(Math.random() * pool.length)];
      if (this.currentCountry && pool.length > 1 && chosen.id === this.currentCountry.id) {
        chosen = pool[(pool.indexOf(chosen) + 1) % pool.length];
      }
      this.currentCountry = chosen;

      const wrapEl = document.getElementById('sp-gl-country-wrap');
      const mapEl = document.getElementById('sp-gl-map-box');
      const bodyEl = document.getElementById('sp-gl-body');
      bodyEl.innerHTML = `<div style="text-align:center; padding:16px; color:#94a3b8; font-weight:800;">Земля обертається... Обираємо країну на карті!</div>`;
      if (window.soundFX && window.soundFX.playWhoosh) window.soundFX.playWhoosh();

      let ticks = 0;
      const maxTicks = 12;
      const roll = () => {
        ticks++;
        if (ticks < maxTicks) {
          const rnd = COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)];
          if (wrapEl) wrapEl.innerHTML = `<div class="sp-gl-country-pill">${rnd.name} • ${rnd.es}...</div>`;
          if (mapEl) mapEl.innerHTML = renderCountryBorderMap(rnd, true);
          this.spinTimeout = setTimeout(roll, 70 + ticks * 12);
        } else {
          this.stage = 'quiz';
          if (window.soundFX && window.soundFX.playSparkle) window.soundFX.playSparkle();
          if (this.roundMode === 'country_to_flag') this.renderCountryToFlag();
          else this.renderFlagToCountry();
        }
      };
      roll();
    }

    // РЕЖИМ 1: ВИПАДАЄ КРАЇНА (ПІДСВІЧЕНА НА КАРТІ + UA/ES) → ОБЕРИ 1 ІЗ 4 ГОТОВИХ ПРАПОРІВ!
    renderCountryToFlag() {
      const c = this.currentCountry;
      const choices = this.pickDistractors(c, 3);
      const mapEl = document.getElementById('sp-gl-map-box');
      const wrapEl = document.getElementById('sp-gl-country-wrap');
      const bodyEl = document.getElementById('sp-gl-body');

      if (mapEl) mapEl.innerHTML = renderCountryBorderMap(c, true);
      if (wrapEl) {
        wrapEl.innerHTML = `
          <div class="sp-gl-country-pill">
            <span>${c.name} <span style="color:#7dd3fc;">• ${c.es}</span></span>
            <button class="sp-gl-btn-soft" style="padding:3px 9px;font-size:0.74rem;" onclick="window.SPIRIT_GLOBE.speakES('${c.es}')">Озвучити ES</button>
          </div>`;
      }

      bodyEl.innerHTML = `
        <div style="text-align:center; font-size:0.9rem; font-weight:800; color:#e2e8f0;">
          Подивись на підсвічені кордони на карті та обери прапор країни <b style="color:#fde047;">${c.name} (${c.es})</b>:
        </div>
        <div class="sp-gl-flag-grid">
          ${choices.map(ch => `
            <button class="sp-gl-flag-choice" data-pick="${ch.id}" title="Обрати прапор">${ch.svg}</button>
          `).join('')}
        </div>
      `;

      bodyEl.querySelectorAll('[data-pick]').forEach(btn => {
        btn.onclick = () => {
          if (btn.dataset.pick === c.id) {
            this.onRoundSolved();
          } else {
            btn.style.opacity = '0.35';
            btn.disabled = true;
            if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
            this.setFeedback('Це прапор іншої країни — спробуй ще раз!');
          }
        };
      });
    }

    // РЕЖИМ 2 (НАВПАКИ!): ВИПАДАЄ ПРАПОР → ВГАДАЙ КРАЇНУ (UA + ES) + ПІДСВІЧУЄМО КОРДОНИ НА КАРТІ!
    renderFlagToCountry() {
      const c = this.currentCountry;
      const choices = this.pickDistractors(c, 3);
      const mapEl = document.getElementById('sp-gl-map-box');
      const wrapEl = document.getElementById('sp-gl-country-wrap');
      const bodyEl = document.getElementById('sp-gl-body');

      // Показуємо підсвічений контур на карті як візуальну географічну підказку!
      if (mapEl) mapEl.innerHTML = renderCountryBorderMap(c, true);
      if (wrapEl) {
        wrapEl.innerHTML = `<div class="sp-gl-flag-big">${c.svg}</div>`;
      }

      bodyEl.innerHTML = `
        <div style="text-align:center; font-size:0.9rem; font-weight:800; color:#e2e8f0;">
          Якій країні належить цей прапор і підсвічений контур на карті?
        </div>
        <div class="sp-gl-country-grid">
          ${choices.map(ch => `
            <button class="sp-gl-country-choice" data-pick="${ch.id}">
              <div style="font-weight:900; font-size:0.98rem; color:#fef9c3;">${ch.name}</div>
              <div style="font-weight:700; font-size:0.82rem; color:#7dd3fc;">${ch.es}</div>
            </button>
          `).join('')}
        </div>
      `;

      bodyEl.querySelectorAll('[data-pick]').forEach(btn => {
        btn.onclick = () => {
          if (btn.dataset.pick === c.id) {
            this.onRoundSolved();
          } else {
            btn.style.opacity = '0.35';
            btn.disabled = true;
            if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
            this.setFeedback('Не ця країна — поглянь на прапор і на карту, спробуй ще!');
          }
        };
      });
    }

    onRoundSolved() {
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
      if (window.SPIRIT_REWARDS && window.SPIRIT_REWARDS.recordLearning) {
        window.SPIRIT_REWARDS.recordLearning('Географія', `${c.name} (${c.es}) — прапор і карта!`);
      }
      if (window.confetti) window.confetti({ particleCount: 75, spread: 75 });
      if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
      this.speakES(c.es);

      const mapEl = document.getElementById('sp-gl-map-box');
      if (mapEl) mapEl.innerHTML = renderCountryBorderMap(c, true);
      const wrapEl = document.getElementById('sp-gl-country-wrap');
      if (wrapEl) {
        wrapEl.innerHTML = `<div class="sp-gl-country-pill">${c.name} <span style="color:#7dd3fc;">• ${c.es}</span></div>`;
      }

      this.setFeedback(`Браво! Це ${c.name} (${c.es})! +20 монет і +25 XP!`, true);

      const bodyEl = document.getElementById('sp-gl-body');
      bodyEl.innerHTML = `
        <div class="sp-gl-flag-big">${c.svg}</div>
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
        <div style="text-align:center; font-size:0.95rem; font-weight:900; color:#fde047; margin:8px 0 10px;">
          Бонус: Яка столиця країни ${c.name} (${c.es})?
        </div>
        <div style="display:flex; justify-content:center; gap:9px; flex-wrap:wrap; margin-bottom:12px;">
          ${opts.map(cap => `<button class="sp-gl-btn" data-cap="${cap}" style="min-width:130px;">${cap}</button>`).join('')}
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
              window.SPIRIT_REWARDS.recordLearning('Столиці', `${c.name} (${c.es}) — ${c.capital}`);
            }
            if (window.confetti) window.confetti({ particleCount: 90, spread: 85 });
            if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
            this.setFeedback(`Супер-розумниця! Столиця ${c.name} — ${c.capital}! +20 бонусних монет!`, true);
            bodyEl.innerHTML = `
              <div style="text-align:center; font-size:0.96rem; font-weight:900; color:#4ade80; margin:10px 0 12px;">
                ${c.name} (${c.es}) — столиця ${c.capital}!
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
