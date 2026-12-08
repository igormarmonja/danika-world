// ============================================================================
// SPIRITFARER SCHOOL PLUS MODULE (v20261208_3)
// 1. 5 активних книг у Класі Літератури (3 віршики + 2 набори по 5 англ. слів)
// 2. Фізрук Олександр у Спортзалі — завдання в реальному житті з таймером
// 3. Сучасний Клас Математики — 10 візуальних логічних задачок із фото
// 4. Клас Біології — Урок «10 найкрасивіших метеликів світу» + Вікторина
// (100% чистий інтерфейс, 0 емоджі!)
// ============================================================================

(function () {
  const PLUS_SAVE_KEY = 'danika_school_plus_v1';

  // --- 1. 5 АКТИВНИХ КНИГ У БІБЛІОТЕЦІ (3 ВІРШИКИ + 2 x 5 НОВИХ АНГЛ. СЛІВ) ---
  const LIBRARY_BOOKS = [
    {
      id: 'lib_book_poem_1',
      kind: 'poem',
      title: 'Книга 1: Віршик «Світає, край неба палає...»',
      author: 'Тарас Шевченко',
      lines: [
        'Світає, край неба палає,',
        'Соловейко в темнім гаї',
        'Сонце зустрічає.',
        'Тихесенько вітер віє,',
        'Степи, лани мріють,',
        'Між ярами над ставами',
        'Верби зеленіють.'
      ],
      tip: 'Прочитай віршик 2 рази вголос разом із мамою чи татом — і отримаєш нагороду!'
    },
    {
      id: 'lib_book_poem_2',
      kind: 'poem',
      title: 'Книга 2: Віршик «Вишеньки»',
      author: 'Леся Українка',
      lines: [
        'Поблискують черешеньки',
        'В листі зелененькім,',
        'Черешеньки ваблять очі',
        'Діточкам маленьким.',
        'Дівчаточко й хлоп’яточко',
        'Під деревцем скачуть,',
        'Простягають рученята',
        'Та мало не плачуть.'
      ],
      tip: 'Послухай озвучку та спробуй повторити хоча б перші чотири рядки напам’ять!'
    },
    {
      id: 'lib_book_poem_3',
      kind: 'poem',
      title: 'Книга 3: Віршик про вірного друга Бруно',
      author: 'Шкільна збірка Даніки',
      lines: [
        'Є у мене вірний друг —',
        'Хвостиком махає,',
        'Весело біжить навкруг,',
        'І зі мною грає!',
        'Разом ходимо до школи,',
        'Вчимо вірші й слова,',
        'З другом Бруно ми ніколи',
        'Не сумуєм — ось дива!'
      ],
      tip: 'Прочитай виразно з усмішкою — Бруно обов’язково порадіє!'
    },
    {
      id: 'lib_book_eng_1',
      kind: 'english',
      title: 'Книга 4: 5 нових англійських слів (Природа та Школа)',
      words: [
        { en: 'Butterfly', pron: 'батерфлай', uk: 'Метелик' },
        { en: 'Library',   pron: 'лайбрері',  uk: 'Бібліотека' },
        { en: 'Rainbow',   pron: 'рейнбоу',   uk: 'Веселка' },
        { en: 'Notebook',  pron: 'ноутбук',   uk: 'Зошит' },
        { en: 'Sunshine',  pron: 'саншайн',   uk: 'Сонячне світло' }
      ]
    },
    {
      id: 'lib_book_eng_2',
      kind: 'english',
      title: 'Книга 5: 5 нових англійських слів (Пригоди та Успіх)',
      words: [
        { en: 'Adventure', pron: 'едвенчер',  uk: 'Пригода' },
        { en: 'Champion',  pron: 'чемпіон',   uk: 'Чемпіон' },
        { en: 'Treasure',  pron: 'трежер',    uk: 'Скарб' },
        { en: 'Kindness',  pron: 'кайнднес',  uk: 'Доброта' },
        { en: 'Discovery', pron: 'діскавері', uk: 'Відкриття' }
      ]
    }
  ];

  // --- 2. ЗАВДАННЯ В РЕАЛЬНОМУ ЖИТТІ ВІД ФІЗРУКА ОЛЕКСАНДРА ---
  const COACH_MISSIONS = [
    {
      id: 'coach_squats',
      title: 'Присісти 10 разів',
      category: 'Спорт і сила',
      desc: 'Стань рівно, руки вперед і зроби 10 гарних присідань! Спинку тримай рівно.',
      seconds: 30,
      coins: 25
    },
    {
      id: 'coach_stretch',
      title: 'Зробити веселу розтяжку',
      category: 'Гнучкість',
      desc: 'Потягнися ручками до неба, зроби 5 нахилів до носиків і вправу «Метелик» на килимку!',
      seconds: 45,
      coins: 25
    },
    {
      id: 'coach_tidy_room',
      title: 'Прибрати свою кімнату',
      category: 'Домашній герой',
      desc: 'Склади книжки, іграшки та одяг на свої місця, щоб у кімнаті стало затишно й чисто!',
      seconds: 0,
      coins: 35
    },
    {
      id: 'coach_dishes',
      title: 'Допомогти помити посуд',
      category: 'Допомога батькам',
      desc: 'Допоможи мамі або татові помити, ополоснути чи витерти посуд на кухні!',
      seconds: 0,
      coins: 35
    },
    {
      id: 'coach_star_jumps',
      title: '10 стрибків «Зірочка»',
      category: 'Зарядка',
      desc: 'Стрибни 10 разів, весело розводячи руки й ноги в сторони — справжня чемпіонська розминка!',
      seconds: 25,
      coins: 25
    },
    {
      id: 'coach_flamingo',
      title: 'Рівновага «Фламінго»',
      category: 'Координація',
      desc: 'Постій по 15 секунд на лівій ніжці, а потім 15 секунд на правій ніжці, не падаючи!',
      seconds: 30,
      coins: 25
    }
  ];

  // --- 3. 10 ВІЗУАЛЬНИХ ЛОГІЧНИХ ЗАДАЧОК (КАРТИНКИ КОРИСТУВАЧА!) ---
  const LOGIC_PUZZLES = [
    {
      id: 'logic_01',
      img: 'assets/puzzles/logic_01.jpg',
      title: 'Задача 1: Сова і Пальма',
      q: 'Який зріст у маленької Сови?',
      options: ['15', '20', '30', '25'],
      correct: 0,
      hint: 'Пальма + Сова = 130, а Пальма − Сова = 100. Різниця між 130 і 100 дорівнює двом Совам!',
      explain: '130 − 100 = 30 — це висота двох Сов. Ділимо навпіл: 30 ÷ 2 = 15! (Пальма = 115, Сова = 15).'
    },
    {
      id: 'logic_02',
      img: 'assets/puzzles/logic_02.jpg',
      title: 'Задача 2: Щеня і Столик',
      q: 'Який зріст у веселого Щеняти?',
      options: ['25', '30', '40', '60'],
      correct: 1,
      hint: 'Столик + Щеня = 180, а Столик − Щеня = 120. Відніми 120 від 180 та поділи на 2!',
      explain: '180 − 120 = 60 — це висота двох Щенят. Отже, одне Щеня має висоту 60 ÷ 2 = 30!'
    },
    {
      id: 'logic_03',
      img: 'assets/puzzles/logic_03.jpg',
      title: 'Задача 3: Хитра висота дивана',
      q: 'Чому дорівнює висота оранжевого дивана?',
      options: ['60 см', '65 см', '70 см', '55 см'],
      correct: 1,
      hint: 'Додай обидва числа (70 + 60) — песик і котик взаємно скоротяться, і вийдуть рівно два дивани!',
      explain: '70 + 60 = 130 см — це висота двох диванів разом. Ділимо на 2: 130 ÷ 2 = 65 см!'
    },
    {
      id: 'logic_04',
      img: 'assets/puzzles/logic_04.jpg',
      title: 'Задача 4: Єнот, Котик і Пес на вагах',
      q: 'Скільки кілограмів вони важать усі разом?',
      options: ['24 кг', '27 кг', '30 кг', '54 кг'],
      correct: 1,
      hint: 'Додай усі три ваги (10 + 20 + 24). Кожна тваринка порахувалась двічі — поділи суму на 2!',
      explain: '10 + 20 + 24 = 54 кг (це по 2 єноти, 2 коти і 2 пси). Ділимо навпіл: 54 ÷ 2 = 27 кг!'
    },
    {
      id: 'logic_05',
      img: 'assets/puzzles/logic_05.jpg',
      title: 'Задача 5: Чоловік і Папуга',
      q: 'Яка висота яскравого Папуги?',
      options: ['15', '30', '20', '25'],
      correct: 0,
      hint: 'Чоловік + Папуга = 200, Чоловік − Папуга = 170. Знайди різницю і поділи на 2!',
      explain: '200 − 170 = 30 — це два Папуги. Отже, один Папуга дорівнює 30 ÷ 2 = 15!'
    },
    {
      id: 'logic_06',
      img: 'assets/puzzles/logic_06.jpg',
      title: 'Задача 6: Фруктове рівняння',
      q: 'Чому дорівнює сума всіх 4 фруктів в останньому рядку?',
      options: ['22', '25', '27', '24'],
      correct: 1,
      hint: 'Почни з другого рядка: 10 = Апельсин + 4 + Апельсин → Апельсин = 3. Далі знайди грушу, яблуко й полуницю!',
      explain: 'Апельсин = 3, Груша = 5 (3+5=8), Яблуко = 7 (7+5=12), Полуниця = 10 (7+10+7=24). Разом: 7 + 5 + 3 + 10 = 25!'
    },
    {
      id: 'logic_07',
      img: 'assets/puzzles/logic_07.jpg',
      title: 'Задача 7: Бургер, Картопля і Напій',
      q: 'Уважно подивись на знаки (+ та ×)! Що вийде внизу?',
      options: ['25', '70', '17', '30'],
      correct: 0,
      hint: 'Напій = 10, Бургер = 5, Картопля = 2. Пам’ятай: спочатку робимо множення (×), а потім додавання (+)!',
      explain: 'Спочатку множимо: 2 × 10 = 20. Тепер додаємо бургер: 5 + 20 = 25!'
    },
    {
      id: 'logic_08',
      img: 'assets/puzzles/logic_08.jpg',
      title: 'Задача 8: Котик, Їжачок і Лисичка',
      q: 'Хитра задачка! Подивись на третій рядок — скільки вийде внизу?',
      options: ['52', '48', '60', '42'],
      correct: 0,
      hint: 'З першого рядка Котик = 12 (12+12+12=36). А в третьому рядку вже готово: Їжачок × Лисичка = 40!',
      explain: 'Не треба шукати Лисичку окремо! Їжачок × Лисичка вже дорівнює 40, а Котик = 12. Отже: 12 + 40 = 52!'
    },
    {
      id: 'logic_09',
      img: 'assets/puzzles/logic_09.jpg',
      title: 'Задача 9: Песик і Котик',
      q: 'Скільки буде Песик + Котик?',
      options: ['6', '7', '8', '9'],
      correct: 1,
      hint: 'Два Песики = 8, значить один Песик = 4. Тепер знайди Котика з другого рядка: 4 − Котик = 1!',
      explain: 'Песик = 4, Котик = 3 (бо 4 − 3 = 1). Разом: 4 + 3 = 7!'
    },
    {
      id: 'logic_10',
      img: 'assets/puzzles/logic_10.jpg',
      title: 'Задача 10: Білочка, Жабка і Сова',
      q: 'Скільки кілограмів важать Білочка та Сова разом?',
      options: ['14 кг', '15 кг', '16 кг', '18 кг'],
      correct: 1,
      hint: '3 Білочки = 30 (Білочка = 10). Потім знайди Жабку (22 − 10 = 12 → 6), і Сову (16 − 6 = 10 → 5)!',
      explain: 'Білочка = 10 кг, Жабка = 6 кг, Сова = 5 кг. Разом Білочка + Сова = 10 + 5 = 15 кг!'
    }
  ];

  // --- 4. 10 НАЙКРАСИВІШИХ МЕТЕЛИКІВ СВІТУ (БІОЛОГІЯ, ЗОНА 8) ---
  const BUTTERFLIES = [
    {
      id: 'bf_01',
      img: 'assets/butterflies/bf_01.jpg',
      name: 'Блакитний Морфо',
      latin: 'Morpho menelaus',
      region: 'Тропічні ліси Амазонки (Південна Америка)',
      power: 'Його крила здаються неоново-синіми не через фарбу, а завдяки мільйонам мікро-лусочок, які відбивають синє світло!',
      clue: 'Метелик із яскравими металево-синіми крилами з лісів Амазонки'
    },
    {
      id: 'bf_02',
      img: 'assets/butterflies/bf_02.jpg',
      name: 'Монарх',
      latin: 'Danaus plexippus',
      region: 'Північна Америка та Мексика',
      power: 'Рекордсмен-мандрівник! Щоосені він перелітає понад 4 000 кілометрів у теплі ліси, як перелітний птах!',
      clue: 'Помаранчевий метелик із чорними прожилками — мандрівник на 4 000 км'
    },
    {
      id: 'bf_03',
      img: 'assets/butterflies/bf_03.jpg',
      name: 'Павичеве Око',
      latin: 'Aglais io',
      region: 'Україна та вся Європа',
      power: 'На його червоних крилах намальовані 4 яскраві «очі» — розкриваючи крила, він лякає птахів і навіть уміє шипіти!',
      clue: 'Живе в Україні, має 4 яскраві візерунки-очі на крилах'
    },
    {
      id: 'bf_04',
      img: 'assets/butterflies/bf_04.jpg',
      name: 'Махаон',
      latin: 'Papilio machaon',
      region: 'Україна, Європа та Азія',
      power: 'Один із найбільших і найкрасивіших денних метеликів України! Має жовто-чорні крила з витонченими «хвостиками».',
      clue: 'Жовтий красень України з синьо-червоними плямами та хвостиками'
    },
    {
      id: 'bf_05',
      img: 'assets/butterflies/bf_05.jpg',
      name: 'Улісс (Блакитний Імператор)',
      latin: 'Papilio ulysses',
      region: 'Австралія та Нова Гвінея',
      power: 'Символ тропічного туризму Австралії! Його сапфіровий спалах у повітрі видно за десятки метрів.',
      clue: 'Австралійський чорно-блакитний вітрильник із довгими хвостиками'
    },
    {
      id: 'bf_06',
      img: 'assets/butterflies/bf_06.jpg',
      name: 'Скляний Метелик Грета',
      latin: 'Greta oto',
      region: 'Центральна та Південна Америка',
      power: 'Справжній невидимка! Його крильця майже повністю прозорі, наче кришталеве скло, тому хижаки його не помічають.',
      clue: 'Дивовижний метелик із прозорими, мов скло, крильцями'
    },
    {
      id: 'bf_07',
      img: 'assets/butterflies/bf_07.jpg',
      name: 'Адмірал',
      latin: 'Vanessa atalanta',
      region: 'Україна, Європа та Іспанія',
      power: 'Оксамитово-чорний метелик із яскравими вогняними стрічками. Дуже швидкий літун, який любить солодкий сік стиглих фруктів!',
      clue: 'Оксамитово-чорний метелик із яскравими червоними смужками'
    },
    {
      id: 'bf_08',
      img: 'assets/butterflies/bf_08.jpg',
      name: 'Метелик-Сова Каліго',
      latin: 'Caligo memnon',
      region: 'Тропіки Мексики та Колумбії',
      power: 'Має величезні реалістичні «очі сови» на крилах! Пташки думають, що перед ними справжня сова, і бояться підлітати.',
      clue: 'Великий метелик, чиї крила схожі на очі мудрої сови'
    },
    {
      id: 'bf_09',
      img: 'assets/butterflies/bf_09.jpg',
      name: 'Мадагаскарська Уранія',
      latin: 'Chrysiridia rhipheus',
      region: 'Острів Мадагаскар',
      power: 'Вважається одним із найбарвистіших крилатих створінь планети — на її крилах переливаються всі кольори веселки!',
      clue: 'Райдужна красуня з острова Мадагаскар із візерунком усіх кольорів'
    },
    {
      id: 'bf_10',
      img: 'assets/butterflies/bf_10.jpg',
      name: 'Перламутровий Морфо',
      latin: 'Morpho sulkowskyi',
      region: 'Гірські ліси Анд (Перу, Колумбія)',
      power: 'Його ніжні крила переливаються перламутровими відтінками рожевого, бузкового й блакитного, немов перлина!',
      clue: 'Ніжний гірський метелик із перламутровими світлими крилами'
    }
  ];

  class SpiritSchoolPlus {
    constructor() {
      this.isOpen = false;
      this.state = this.loadState();
      this.timerId = null;
      this.bfMode = 'study'; // 'study' | 'quiz'
      this.bfIndex = 0;
      this.bfQuizTarget = null;
      this.logicIdx = 0;
      this.ensureDOM();
    }

    loadState() {
      try {
        const raw = localStorage.getItem(PLUS_SAVE_KEY);
        if (raw) return JSON.parse(raw);
      } catch (e) {}
      return { booksDone: {}, coachDone: {}, logicDone: {}, butterfliesStudied: {}, butterflyQuizScore: 0 };
    }

    saveState() {
      try { localStorage.setItem(PLUS_SAVE_KEY, JSON.stringify(this.state)); } catch (e) {}
    }

    speak(text, lang = 'uk-UA') {
      if (!text || typeof window.speechSynthesis === 'undefined') return;
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = lang;
        u.rate = lang === 'en-US' ? 0.88 : 0.94;
        window.speechSynthesis.speak(u);
      } catch (e) {}
    }

    speakPaid(text, lang = 'uk-UA') {
      if (window.roblox3D && window.roblox3D.speakTaskPaid) {
        return window.roblox3D.speakTaskPaid(text, lang, 20);
      }
      this.speak(text, lang);
      return true;
    }

    rewardOnce(bucketKey, itemId, subject, label, coins = 25, xp = 25) {
      this.state[bucketKey] = this.state[bucketKey] || {};
      const first = !this.state[bucketKey][itemId];
      this.state[bucketKey][itemId] = true;
      this.saveState();
      if (first) {
        if (window.roblox3D) {
          window.roblox3D.awardCoins(coins);
          window.roblox3D.awardXP(xp);
        }
        if (window.SPIRIT_REWARDS) {
          window.SPIRIT_REWARDS.recordLearning(subject, label);
        }
        if (window.confetti) window.confetti({ particleCount: 55, spread: 70 });
        if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
      } else {
        if (window.soundFX && window.soundFX.playSparkle) window.soundFX.playSparkle();
      }
      return first;
    }

    ensureDOM() {
      if (document.getElementById('sp-school-plus-overlay')) return;
      const div = document.createElement('div');
      div.id = 'sp-school-plus-overlay';
      div.innerHTML = `
        <style>
          #sp-school-plus-overlay {
            position: fixed; inset: 0; z-index: 100045;
            background: rgba(7, 11, 22, 0.8); backdrop-filter: blur(10px);
            display: none; align-items: center; justify-content: center; padding: 12px;
            font-family: 'Nunito', -apple-system, sans-serif; color: #f8fafc;
          }
          .sp-sp-card {
            background: linear-gradient(165deg, rgba(24, 34, 58, 0.98), rgba(11, 18, 32, 0.98));
            border: 1.5px solid rgba(125, 211, 252, 0.45);
            border-radius: 22px; max-width: 720px; width: 100%; max-height: 92vh; overflow-y: auto;
            padding: 18px 20px; box-shadow: 0 28px 75px rgba(0,0,0,0.75);
          }
          .sp-sp-head {
            display: flex; justify-content: space-between; align-items: center; gap: 10px;
            padding-bottom: 10px; border-bottom: 1px solid rgba(255,255,255,0.12);
          }
          .sp-sp-btn {
            background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.22);
            color: #f8fafc; border-radius: 11px; padding: 8px 14px; font-weight: 800; font-size: 0.84rem;
            cursor: pointer; transition: background 0.14s, transform 0.1s;
          }
          .sp-sp-btn:hover { background: rgba(56, 189, 248, 0.22); border-color: #38bdf8; }
          .sp-sp-btn:active { transform: scale(0.96); }
          .sp-sp-btn.primary { background: rgba(16, 185, 129, 0.25); border-color: #4ade80; color: #dcfce7; }
          .sp-sp-btn.active { background: rgba(56, 189, 248, 0.28); border-color: #7dd3fc; color: #e0f2fe; }
          .sp-sp-opt {
            display: block; width: 100%; padding: 11px 14px; margin: 7px 0;
            border-radius: 12px; border: 1px solid rgba(255,255,255,0.22);
            background: rgba(255,255,255,0.08); color: #fff; font-weight: 800; font-size: 0.94rem;
            cursor: pointer; text-align: left;
          }
          .sp-sp-opt:hover { background: rgba(56, 189, 248, 0.24); border-color: #38bdf8; }
          .sp-sp-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(185px, 1fr)); gap: 9px; margin-top: 10px; }
          .sp-sp-tile {
            background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.16);
            border-radius: 14px; padding: 11px; text-align: left; color: #f8fafc; cursor: pointer;
          }
          .sp-sp-tile.done { background: rgba(16,185,129,0.16); border-color: rgba(74,222,128,0.48); }
          .sp-logic-img-wrap {
            background: #ffffff; border-radius: 16px; padding: 8px;
            display: flex; justify-content: center; align-items: center;
            max-height: 360px; overflow: hidden; margin: 10px 0;
            border: 2px solid rgba(125,211,252,0.4);
          }
          .sp-logic-img-wrap img { max-width: 100%; max-height: 344px; object-fit: contain; border-radius: 10px; display: block; }
          .sp-bf-plate {
            background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
            border-radius: 18px; padding: 14px; color: #0f172a;
            display: grid; grid-template-columns: minmax(190px, 260px) 1fr; gap: 16px; align-items: center;
            box-shadow: 0 12px 32px rgba(0,0,0,0.35); margin: 12px 0;
          }
          .sp-bf-plate img {
            width: 100%; height: 210px; object-fit: contain; border-radius: 12px;
            background: #f1f5f9; border: 1px solid #e2e8f0;
          }
          .sp-bf-dots { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin-top: 10px; }
          .sp-bf-dot {
            width: 30px; height: 30px; border-radius: 9px; border: 1px solid rgba(255,255,255,0.22);
            background: rgba(255,255,255,0.08); color: #e2e8f0; font-weight: 900; font-size: 0.78rem; cursor: pointer;
          }
          .sp-bf-dot.active { background: #38bdf8; color: #0b1220; border-color: #e0f2fe; }
          .sp-bf-dot.done { background: rgba(16,185,129,0.35); border-color: #4ade80; color: #dcfce7; }
          @media (max-width: 640px) {
            .sp-bf-plate { grid-template-columns: 1fr; text-align: center; }
            .sp-bf-plate img { height: 175px; }
          }
        </style>
        <div class="sp-sp-card">
          <div class="sp-sp-head">
            <div>
              <div id="sp-sp-title" style="font-weight:900; font-size:1.06rem; color:#fde047;">Шкільне завдання</div>
              <div id="sp-sp-sub" style="font-size:0.75rem; color:#cbd5e1;">Виконуй завдання та збирай Зірки Знань!</div>
            </div>
            <button class="sp-sp-btn" onclick="window.SPIRIT_SCHOOL_PLUS.close()">✕</button>
          </div>
          <div id="sp-sp-body" style="margin-top:12px;"></div>
        </div>
      `;
      document.body.appendChild(div);
    }

    openOverlay(title, sub) {
      this.ensureDOM();
      this.clearTimer();
      this.isOpen = true;
      document.getElementById('sp-sp-title').textContent = title;
      document.getElementById('sp-sp-sub').textContent = sub;
      document.getElementById('sp-school-plus-overlay').style.display = 'flex';
    }

    close() {
      this.clearTimer();
      this.isOpen = false;
      const ov = document.getElementById('sp-school-plus-overlay');
      if (ov) ov.style.display = 'none';
    }

    clearTimer() {
      if (this.timerId) { clearInterval(this.timerId); this.timerId = null; }
    }

    // ========================================================================
    // 1. 5 АКТИВНИХ КНИГ У БІБЛІОТЕЦІ (3 ВІРШИКИ + 2 НАБОРИ ПО 5 АНГЛ. СЛІВ)
    // ========================================================================
    openLibraryBook(bookIdx) {
      const book = LIBRARY_BOOKS[bookIdx];
      if (!book) return;
      const doneCnt = LIBRARY_BOOKS.filter(b => this.state.booksDone && this.state.booksDone[b.id]).length;
      this.openOverlay(book.title, `Таємні книги бібліотеки: відкрито ${doneCnt} із 5`);
      const body = document.getElementById('sp-sp-body');

      if (book.kind === 'poem') {
        const done = Boolean(this.state.booksDone && this.state.booksDone[book.id]);
        body.innerHTML = `
          <div style="font-size:0.8rem; color:#93c5fd; font-weight:800; margin-bottom:8px;">Автор: ${book.author}</div>
          <div style="background:rgba(255,255,255,0.06); border-left:3.5px solid #f472b6; border-radius:14px; padding:16px 18px; font-size:1.03rem; line-height:1.75; white-space:pre-line; color:#fef9c3;">${book.lines.join('\n')}</div>
          <div style="font-size:0.82rem; color:#cbd5e1; margin:10px 0;">${book.tip}</div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;">
            <button class="sp-sp-btn active" id="sp-poem-listen" style="border-color:#facc15; color:#fef08a;">Послухати віршик (−20 монет)</button>
            <button class="sp-sp-btn primary" id="sp-poem-ok">${done ? 'Віршик вже вивчено! Прочитати ще раз' : 'Я вивчила віршик! (Підтвердження батьків)'}</button>
          </div>
          <div id="sp-book-fb" style="min-height:24px; font-weight:800; margin-top:10px;"></div>
        `;
        body.querySelector('#sp-poem-listen').onclick = () => this.speakPaid(book.lines.join('. '), 'uk-UA');
        body.querySelector('#sp-poem-ok').onclick = () => {
          const confirmFn = () => {
            const first = this.rewardOnce('booksDone', book.id, 'Віршик', book.title, 25, 25);
            const fb = document.getElementById('sp-book-fb');
            if (fb) {
              fb.style.color = '#4ade80';
              fb.textContent = first
                ? 'Браво, Даніко! Батьки підтвердили віршик! +25 монет і +1 Зірка Знань!'
                : 'Чудове виразне читання! Шукай інші книги на полицях бібліотеки!';
            }
          };
          if (done) confirmFn();
          else if (window.SPIRIT_GUARD) window.SPIRIT_GUARD.requireParentPin(book.title, confirmFn);
          else confirmFn();
        };
      } else {
        // 5 нових англійських слів + перевірка всіх 5 слів!
        this.engQuizQueue = book.words.slice().sort(() => Math.random() - 0.5);
        this.engQuizPos = 0;
        const renderEngView = (inQuiz) => {
          if (!inQuiz) {
            body.innerHTML = `
              <div style="font-size:0.86rem; color:#bae6fd; margin-bottom:10px;">
                Натискай на кожне слово, щоб почути справжню англійську вимову, а потім пройди коротку перевірку!
              </div>
              <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(150px, 1fr)); gap:9px;">
                ${book.words.map((w, i) => `
                  <button class="sp-sp-tile sp-eng-w" data-i="${i}" style="text-align:center;">
                    <div style="font-weight:900; font-size:1.02rem; color:#7dd3fc;">${w.en}</div>
                    <div style="font-size:0.76rem; color:#94a3b8; margin:2px 0;">[${w.pron}]</div>
                    <div style="font-weight:800; font-size:0.88rem; color:#fef9c3;">${w.uk}</div>
                  </button>
                `).join('')}
              </div>
              <div style="margin-top:14px; display:flex; justify-content:center;">
                <button class="sp-sp-btn primary" id="sp-eng-start">Перевірити 5 нових слів!</button>
              </div>
            `;
            body.querySelectorAll('.sp-eng-w').forEach(btn => {
              btn.onclick = () => {
                const w = book.words[Number(btn.dataset.i)];
                if (w) this.speak(w.en, 'en-US');
              };
            });
            body.querySelector('#sp-eng-start').onclick = () => renderEngView(true);
          } else {
            const quizLockKey = 'eng_book_' + book.id;
            if (window.SPIRIT_GUARD && window.SPIRIT_GUARD.isLocked(quizLockKey)) {
              body.innerHTML = window.SPIRIT_GUARD.renderLockedHTML(quizLockKey, `<button class="sp-sp-btn" id="sp-eng-back" style="margin-bottom:8px;">Повторити картки слів</button>`);
              body.querySelector('#sp-eng-back').onclick = () => renderEngView(false);
              return;
            }
            const target = this.engQuizQueue[this.engQuizPos];
            const opts = book.words.slice().sort(() => Math.random() - 0.5);
            body.innerHTML = `
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <span style="font-size:0.8rem; color:#7dd3fc; font-weight:800;">Слово ${this.engQuizPos + 1} з ${book.words.length}</span>
                <button class="sp-sp-btn" id="sp-eng-back">Повторити картки</button>
              </div>
              <div style="font-weight:900; font-size:1.05rem; color:#fef08a; margin-bottom:10px;">
                Як англійською перекладається «${target.uk}»?
              </div>
              ${opts.map((o, i) => `
                <button class="sp-sp-opt" data-ok="${o.en === target.en ? '1' : '0'}" data-i="${i}">
                  ${o.en} <span style="color:#94a3b8; font-size:0.8rem;">[${o.pron}]</span>
                </button>
              `).join('')}
              <div id="sp-eng-fb" style="min-height:24px; text-align:center; font-weight:800; margin-top:8px;"></div>
            `;
            body.querySelector('#sp-eng-back').onclick = () => renderEngView(false);
            body.querySelectorAll('.sp-sp-opt').forEach(btn => {
              btn.onclick = () => {
                const chosen = opts[Number(btn.dataset.i)];
                if (chosen) this.speak(chosen.en, 'en-US');
                const fb = document.getElementById('sp-eng-fb');
                if (btn.dataset.ok === '1') {
                  this.engQuizPos++;
                  if (this.engQuizPos >= this.engQuizQueue.length) {
                    const finalizeEng = () => {
                      const first = this.rewardOnce('booksDone', book.id, 'Англійська', book.title, 30, 30);
                      body.innerHTML = `
                        <div style="text-align:center; padding:18px 10px;">
                          <div style="font-size:1.25rem; font-weight:900; color:#4ade80;">Чудово! Усі 5 слів підтверджено!</div>
                          <div style="color:#fef9c3; margin:10px 0 16px; font-weight:700;">
                            ${first ? 'Ти отримала +30 монет і +1 Зірку Знань!' : 'Ти справжня майстриня англійської!'}
                          </div>
                          <button class="sp-sp-btn primary" onclick="window.SPIRIT_SCHOOL_PLUS.close()">Повернутися в бібліотеку</button>
                        </div>
                      `;
                    };
                    if (window.SPIRIT_GUARD) window.SPIRIT_GUARD.requireParentPin(`Підтвердити вивчення 5 слів: ${book.title}`, finalizeEng);
                    else finalizeEng();
                  } else {
                    fb.style.color = '#4ade80';
                    fb.textContent = `Правильно! ${target.en} = ${target.uk}!`;
                    setTimeout(() => renderEngView(true), 650);
                  }
                } else {
                  if (window.SPIRIT_GUARD) {
                    window.SPIRIT_GUARD.applyWrongAnswerLock(quizLockKey, body, fb, '.sp-sp-opt');
                    setTimeout(() => renderEngView(true), 900);
                  }
                }
              };
            });
          }
        };
        renderEngView(false);
      }
    }

    // ========================================================================
    // 2. ФІЗРУК ОЛЕКСАНДР — РЕАЛЬНІ ЖИТТЄВІ ЗАВДАННЯ У СПОРТЗАЛІ
    // ========================================================================
    openCoachModal() {
      const doneCnt = COACH_MISSIONS.filter(m => this.state.coachDone && this.state.coachDone[m.id]).length;
      this.openOverlay('Фізрук Олександр • Справжні завдання!', `Виконано сьогодні: ${doneCnt} з ${COACH_MISSIONS.length}`);
      this.renderCoachList();
    }

    renderCoachList() {
      this.clearTimer();
      const body = document.getElementById('sp-sp-body');
      body.innerHTML = `
        <div style="font-size:0.86rem; color:#bae6fd; margin-bottom:10px; line-height:1.45;">
          «Привіт, Даніко! Справжня чемпіонка тренується не тільки на екрані, а й у реальному житті! Обери завдання, виконай його та натисни кнопку підтвердження!»
        </div>
        <div class="sp-sp-grid">
          ${COACH_MISSIONS.map((m, idx) => {
            const done = Boolean(this.state.coachDone && this.state.coachDone[m.id]);
            return `
              <button class="sp-sp-tile ${done ? 'done' : ''}" onclick="window.SPIRIT_SCHOOL_PLUS.openCoachMission(${idx})">
                <div style="font-size:0.7rem; font-weight:900; color:${done ? '#4ade80' : '#fde047'};">${done ? 'ВИКОНАНО' : m.category + ' • +' + m.coins + ' монет'}</div>
                <div style="font-weight:900; font-size:0.93rem; margin-top:4px;">${m.title}</div>
              </button>
            `;
          }).join('')}
        </div>
      `;
    }

    openCoachMission(idx) {
      this.clearTimer();
      const m = COACH_MISSIONS[idx];
      if (!m) return;
      const body = document.getElementById('sp-sp-body');
      const done = Boolean(this.state.coachDone && this.state.coachDone[m.id]);
      body.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
          <button class="sp-sp-btn" onclick="window.SPIRIT_SCHOOL_PLUS.renderCoachList()">← До всіх завдань фізрука</button>
          <button class="sp-sp-btn active" id="sp-coach-voice" style="border-color:#facc15; color:#fef08a;">Озвучити завдання (−20 монет)</button>
        </div>
        <div style="background:rgba(255,255,255,0.06); border:1px solid rgba(56,189,248,0.35); border-radius:16px; padding:16px;">
          <div style="font-size:0.76rem; color:#7dd3fc; font-weight:800;">${m.category}</div>
          <div style="font-size:1.15rem; font-weight:900; color:#fde047; margin:4px 0 8px;">${m.title}</div>
          <div style="font-size:0.94rem; line-height:1.5; color:#f1f5f9;">${m.desc}</div>
          ${m.seconds > 0 ? `
            <div style="margin-top:12px; display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
              <button class="sp-sp-btn active" id="sp-coach-timer-btn">Запустити таймер (${m.seconds} сек)</button>
              <span id="sp-coach-timer-val" style="font-weight:900; font-size:1.05rem; color:#fde047;"></span>
            </div>
          ` : ''}
        </div>
        <div style="margin-top:14px; display:flex; gap:10px; flex-wrap:wrap;">
          <button class="sp-sp-btn primary" id="sp-coach-confirm" style="flex:1;">
            ${done ? 'Завдання вже зараховано! (Повторити)' : `Виконано! Підтвердження батьків (PIN) • +${m.coins} монет`}
          </button>
        </div>
        <div id="sp-coach-fb" style="min-height:24px; font-weight:800; margin-top:10px; text-align:center;"></div>
      `;
      if (m.seconds > 0) {
        const tBtn = body.querySelector('#sp-coach-timer-btn');
        const tVal = body.querySelector('#sp-coach-timer-val');
        tBtn.onclick = () => {
          this.clearTimer();
          let left = m.seconds;
          tVal.textContent = `Залишилось: ${left} сек`;
          this.timerId = setInterval(() => {
            left--;
            if (left <= 0) {
              this.clearTimer();
              tVal.textContent = 'Час вийшов — молодець!';
              if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
            } else {
              tVal.textContent = `Залишилось: ${left} сек`;
            }
          }, 1000);
        };
      }
      body.querySelector('#sp-coach-voice').onclick = () => {
        this.speakPaid(`${m.title}. ${m.desc}`, 'uk-UA');
      };
      body.querySelector('#sp-coach-confirm').onclick = () => {
        const approve = () => {
          const first = this.rewardOnce('coachDone', m.id, 'Фізкультура / Дім', m.title, m.coins, 30);
          const fb = document.getElementById('sp-coach-fb');
          if (fb) {
            fb.style.color = '#4ade80';
            fb.textContent = first
              ? `Ура! Батьки підтвердили завдання! +${m.coins} монет і +1 Зірка Знань!`
              : 'Супер! Ти справжня спортсменка та помічниця!';
          }
        };
        if (done) approve();
        else if (window.SPIRIT_GUARD) window.SPIRIT_GUARD.requireParentPin(`Фізрук: ${m.title}`, approve);
        else approve();
      };
    }

    // ========================================================================
    // 3. КЛУБ ЛОГІЧНИХ ЗАДАЧОК (10 КАРТИНОК У СУЧАСНОМУ КЛАСІ МАТЕМАТИКИ)
    // ========================================================================
    openLogicModal(startIdx) {
      if (typeof startIdx === 'number') {
        this.logicIdx = startIdx;
      } else {
        const firstUnsolved = LOGIC_PUZZLES.findIndex(p => !(this.state.logicDone && this.state.logicDone[p.id]));
        this.logicIdx = firstUnsolved >= 0 ? firstUnsolved : 0;
      }
      const doneCnt = LOGIC_PUZZLES.filter(p => this.state.logicDone && this.state.logicDone[p.id]).length;
      this.openOverlay('Клуб Логічних Задачок • Сучасний Клас Математики', `Розв’язано: ${doneCnt} з ${LOGIC_PUZZLES.length}`);
      this.renderLogicPuzzle();
    }

    renderLogicPuzzle() {
      const pz = LOGIC_PUZZLES[this.logicIdx] || LOGIC_PUZZLES[0];
      const doneCnt = LOGIC_PUZZLES.filter(p => this.state.logicDone && this.state.logicDone[p.id]).length;
      const subEl = document.getElementById('sp-sp-sub');
      if (subEl) subEl.textContent = `Розв’язано: ${doneCnt} з ${LOGIC_PUZZLES.length} • Обирай правильну відповідь!`;

      const body = document.getElementById('sp-sp-body');
      const solved = Boolean(this.state.logicDone && this.state.logicDone[pz.id]);
      const locked = Boolean(window.SPIRIT_GUARD && window.SPIRIT_GUARD.isLocked(pz.id));
      body.innerHTML = `
        <div class="sp-bf-dots" style="margin-top:0; margin-bottom:10px;">
          ${LOGIC_PUZZLES.map((p, i) => {
            const isD = Boolean(this.state.logicDone && this.state.logicDone[p.id]);
            return `<button class="sp-bf-dot ${i === this.logicIdx ? 'active' : (isD ? 'done' : '')}" onclick="window.SPIRIT_SCHOOL_PLUS.logicIdx=${i}; window.SPIRIT_SCHOOL_PLUS.renderLogicPuzzle()">${i + 1}</button>`;
          }).join('')}
        </div>
        <div style="font-weight:900; font-size:1.02rem; color:#7dd3fc;">${pz.title} ${solved ? '• РОЗВ’ЯЗАНО' : ''}</div>
        <div class="sp-logic-img-wrap">
          <img src="${pz.img}?v=20261208_3" alt="${pz.title}">
        </div>
        ${locked ? window.SPIRIT_GUARD.renderLockedHTML(pz.id) : `
          <div style="font-weight:900; font-size:0.96rem; color:#fef08a; margin-bottom:8px;">${pz.q}</div>
          <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:8px;">
            ${pz.options.map((opt, idx) => `
              <button class="sp-sp-opt" style="margin:0; text-align:center;" data-idx="${idx}">${opt}</button>
            `).join('')}
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-top:10px; flex-wrap:wrap;">
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button class="sp-sp-btn" id="sp-logic-hint-btn">Підказка</button>
              <button class="sp-sp-btn active" id="sp-logic-voice-btn" style="border-color:#facc15; color:#fef08a;">Озвучити задачу (−20 монет)</button>
            </div>
            <button class="sp-sp-btn active" onclick="window.SPIRIT_SCHOOL_PLUS.logicIdx=(window.SPIRIT_SCHOOL_PLUS.logicIdx+1)%${LOGIC_PUZZLES.length}; window.SPIRIT_SCHOOL_PLUS.renderLogicPuzzle()">Наступна задачка →</button>
          </div>
          <div id="sp-logic-fb" style="min-height:26px; font-weight:800; font-size:0.88rem; margin-top:8px; line-height:1.4;"></div>
        `}
      `;

      if (locked) return;
      const fb = document.getElementById('sp-logic-fb');
      body.querySelector('#sp-logic-hint-btn').onclick = () => {
        fb.style.color = '#bae6fd';
        fb.textContent = 'Підказка: ' + pz.hint;
      };
      body.querySelector('#sp-logic-voice-btn').onclick = () => {
        this.speakPaid(`${pz.title}. ${pz.q} Підказка: ${pz.hint}`, 'uk-UA');
      };
      body.querySelectorAll('.sp-sp-opt').forEach(btn => {
        btn.onclick = () => {
          const idx = Number(btn.dataset.idx);
          if (idx === pz.correct) {
            const first = this.rewardOnce('logicDone', pz.id, 'Логіка', pz.title, 30, 30);
            fb.style.color = '#4ade80';
            fb.textContent = (first ? 'Браво! +30 монет і +1 Зірка Знань! ' : 'Правильно! ') + pz.explain;
            const dots = body.querySelectorAll('.sp-bf-dot');
            if (dots[this.logicIdx]) dots[this.logicIdx].classList.add('done');
          } else {
            if (window.SPIRIT_GUARD) {
              window.SPIRIT_GUARD.applyWrongAnswerLock(pz.id, body, fb, '.sp-sp-opt');
              setTimeout(() => this.renderLogicPuzzle(), 950);
            }
          }
        };
      });
    }

    // ========================================================================
    // 4. УРОК «10 НАЙКРАСИВІШИХ МЕТЕЛИКІВ СВІТУ» (КЛАС БІОЛОГІЇ)
    // ========================================================================
    openButterfliesModal() {
      this.bfMode = 'study';
      const studiedCnt = BUTTERFLIES.filter(b => this.state.butterfliesStudied && this.state.butterfliesStudied[b.id]).length;
      this.openOverlay('Урок Біології • 10 найкрасивіших метеликів світу', `Вивчено: ${studiedCnt} з 10 • Вікторина знавця`);
      this.renderButterflies();
    }

    setButterflyMode(m) {
      this.bfMode = m;
      if (m === 'quiz') this.nextButterflyQuiz();
      else this.renderButterflies();
    }

    nextButterflyQuiz() {
      let next = BUTTERFLIES[Math.floor(Math.random() * BUTTERFLIES.length)];
      if (this.bfQuizTarget && next.id === this.bfQuizTarget.id) {
        next = BUTTERFLIES[(BUTTERFLIES.indexOf(next) + 3) % BUTTERFLIES.length];
      }
      this.bfQuizTarget = next;
      this.renderButterflies();
    }

    renderButterflies() {
      const body = document.getElementById('sp-sp-body');
      const studiedCnt = BUTTERFLIES.filter(b => this.state.butterfliesStudied && this.state.butterfliesStudied[b.id]).length;
      const subEl = document.getElementById('sp-sp-sub');
      if (subEl) subEl.textContent = `Вивчено метеликів: ${studiedCnt}/10 • Відгадано у вікторині: ${this.state.butterflyQuizScore || 0}`;

      const tabsHtml = `
        <div style="display:flex; gap:8px; justify-content:center; margin-bottom:10px; flex-wrap:wrap;">
          <button class="sp-sp-btn ${this.bfMode === 'study' ? 'active' : ''}" onclick="window.SPIRIT_SCHOOL_PLUS.setButterflyMode('study')">Вивчити 10 метеликів</button>
          <button class="sp-sp-btn ${this.bfMode === 'quiz' ? 'active' : ''}" onclick="window.SPIRIT_SCHOOL_PLUS.setButterflyMode('quiz')">Вікторина: Впізнай метелика!</button>
        </div>
      `;

      if (this.bfMode === 'study') {
        const bf = BUTTERFLIES[this.bfIndex] || BUTTERFLIES[0];
        const isDone = Boolean(this.state.butterfliesStudied && this.state.butterfliesStudied[bf.id]);
        body.innerHTML = `
          ${tabsHtml}
          <div class="sp-bf-plate">
            <img src="${bf.img}?v=20261208_3" alt="${bf.name}">
            <div>
              <div style="font-size:0.74rem; font-weight:800; color:#64748b; letter-spacing:0.04em;">ЕНЦИКЛОПЕДІЯ №${this.bfIndex + 1} / 10</div>
              <div style="font-size:1.3rem; font-weight:900; color:#0f172a; margin-top:2px;">${bf.name}</div>
              <div style="font-size:0.84rem; font-style:italic; color:#0284c7; font-weight:700;">${bf.latin}</div>
              <div style="font-size:0.8rem; color:#475569; margin:8px 0 4px;"><b>Де живе:</b> ${bf.region}</div>
              <div style="font-size:0.86rem; color:#1e293b; line-height:1.45; margin-top:6px;">${bf.power}</div>
            </div>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <button class="sp-sp-btn" onclick="window.SPIRIT_SCHOOL_PLUS.bfIndex=(window.SPIRIT_SCHOOL_PLUS.bfIndex+9)%10; window.SPIRIT_SCHOOL_PLUS.renderButterflies()">← Попередній</button>
            <button class="sp-sp-btn active" id="sp-bf-voice" style="border-color:#facc15; color:#fef08a;">Озвучити факт (−20 монет)</button>
            <button class="sp-sp-btn primary" id="sp-bf-learn">${isDone ? 'Запам’ятала!' : 'Запам’ятала! (PIN батьків)'}</button>
            <button class="sp-sp-btn" onclick="window.SPIRIT_SCHOOL_PLUS.bfIndex=(window.SPIRIT_SCHOOL_PLUS.bfIndex+1)%10; window.SPIRIT_SCHOOL_PLUS.renderButterflies()">Наступний →</button>
          </div>
          <div class="sp-bf-dots">
            ${BUTTERFLIES.map((b, i) => {
              const d = Boolean(this.state.butterfliesStudied && this.state.butterfliesStudied[b.id]);
              return `<button class="sp-bf-dot ${i === this.bfIndex ? 'active' : (d ? 'done' : '')}" onclick="window.SPIRIT_SCHOOL_PLUS.bfIndex=${i}; window.SPIRIT_SCHOOL_PLUS.renderButterflies()">${i + 1}</button>`;
            }).join('')}
          </div>
          <div id="sp-bf-fb" style="min-height:22px; text-align:center; font-weight:800; margin-top:8px;"></div>
        `;
        body.querySelector('#sp-bf-voice').onclick = () => this.speakPaid(`${bf.name}. Живе: ${bf.region}. ${bf.power}`, 'uk-UA');
        body.querySelector('#sp-bf-learn').onclick = () => {
          const confirmStudy = () => {
            this.state.butterfliesStudied = this.state.butterfliesStudied || {};
            const first = !this.state.butterfliesStudied[bf.id];
            this.state.butterfliesStudied[bf.id] = true;
            this.saveState();
            const newCnt = BUTTERFLIES.filter(b => this.state.butterfliesStudied[b.id]).length;
            if (first && window.roblox3D) {
              window.roblox3D.awardCoins(10);
              window.roblox3D.awardXP(10);
            }
            if (first && (newCnt === 5 || newCnt === 10) && window.SPIRIT_REWARDS) {
              window.SPIRIT_REWARDS.recordLearning('Біологія', `Вивчила ${newCnt} видів метеликів світу!`);
              if (window.confetti) window.confetti({ particleCount: 70, spread: 75 });
            }
            const fb = document.getElementById('sp-bf-fb');
            if (fb) {
              fb.style.color = '#4ade80';
              fb.textContent = (first && (newCnt === 5 || newCnt === 10))
                ? `Супер! Вивчено ${newCnt} метеликів — ти отримала +1 Зірку Знань!`
                : `Запам’ятали метелика «${bf.name}» (${newCnt}/10)!`;
            }
            setTimeout(() => this.renderButterflies(), 900);
          };
          if (isDone) confirmStudy();
          else if (window.SPIRIT_GUARD) window.SPIRIT_GUARD.requireParentPin(`Метелик: ${bf.name}`, confirmStudy);
          else confirmStudy();
        };
      } else {
        const bfLockKey = 'bf_quiz_round';
        if (window.SPIRIT_GUARD && window.SPIRIT_GUARD.isLocked(bfLockKey)) {
          body.innerHTML = `${tabsHtml}${window.SPIRIT_GUARD.renderLockedHTML(bfLockKey)}`;
          return;
        }
        const target = this.bfQuizTarget || BUTTERFLIES[0];
        const wrong = BUTTERFLIES.filter(b => b.id !== target.id).sort(() => Math.random() - 0.5).slice(0, 3);
        const opts = [target].concat(wrong).sort(() => Math.random() - 0.5);
        body.innerHTML = `
          ${tabsHtml}
          <div style="text-align:center; background:#ffffff; border-radius:18px; padding:14px; margin:8px 0;">
            <img src="${target.img}?v=20261208_3" alt="Метелик" style="max-width:100%; max-height:220px; object-fit:contain; border-radius:10px;">
            <div style="font-size:0.84rem; color:#334155; font-weight:800; margin-top:8px;">Підказка: ${target.clue}</div>
          </div>
          <div style="font-weight:900; font-size:0.96rem; color:#fef08a; text-align:center; margin:8px 0;">Як називається цей прекрасний метелик?</div>
          <div style="display:flex; justify-content:center; margin-bottom:8px;">
            <button class="sp-sp-btn active" id="sp-bf-quiz-voice" style="border-color:#facc15; color:#fef08a;">Озвучити підказку (−20 монет)</button>
          </div>
          <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:8px;">
            ${opts.map(o => `<button class="sp-sp-opt" style="margin:0; text-align:center;" data-ok="${o.id === target.id ? '1' : '0'}">${o.name}</button>`).join('')}
          </div>
          <div id="sp-bf-fb" style="min-height:24px; text-align:center; font-weight:800; margin-top:9px;"></div>
        `;
        body.querySelector('#sp-bf-quiz-voice').onclick = () => {
          const names = opts.map((o, i) => `Варіант ${i + 1}: ${o.name}`).join('. ');
          this.speakPaid(`Як називається цей метелик? Підказка: ${target.clue}. ${names}`, 'uk-UA');
        };
        body.querySelectorAll('.sp-sp-opt').forEach(btn => {
          btn.onclick = () => {
            const fb = document.getElementById('sp-bf-fb');
            if (btn.dataset.ok === '1') {
              this.state.butterflyQuizScore = (this.state.butterflyQuizScore || 0) + 1;
              this.saveState();
              if (window.roblox3D) { window.roblox3D.awardCoins(20); window.roblox3D.awardXP(20); }
              if (this.state.butterflyQuizScore % 2 === 1 && window.SPIRIT_REWARDS) {
                window.SPIRIT_REWARDS.recordLearning('Біологія: Метелики', `Впізнала метелика: ${target.name}`);
              }
              if (window.confetti) window.confetti({ particleCount: 55, spread: 70 });
              if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
              fb.style.color = '#4ade80';
              fb.textContent = `Браво! Це ${target.name} (${target.latin})! +20 монет!`;
              setTimeout(() => this.nextButterflyQuiz(), 1100);
            } else {
              if (window.SPIRIT_GUARD) {
                window.SPIRIT_GUARD.applyWrongAnswerLock(bfLockKey, body, fb, '.sp-sp-opt');
                setTimeout(() => this.renderButterflies(), 950);
              }
            }
          };
        });
      }
    }
  }

  window.SPIRIT_SCHOOL_PLUS = new SpiritSchoolPlus();
})();
