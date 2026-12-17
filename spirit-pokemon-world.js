// ============================================================================
// SPIRITFARER POKEMON WORLD v2: ПОКЕ-ДОЛИНА, ПОКЕ-МІСТЕЧКО, ГІМ ТА 6 ТАЄМНИХ КІМНАТ
// (v20261217_1)
// - 6 безшовних мальованих зон (14,400px) + 6 прихованих кімнат усередині будівель
//   (вхід через непомітні намальовані двері/арки без підсвіток і рамок!)
// - 12 мальованих покемонів для ловлі з анімацією Покеболу + Покедекс + Супутник
// - Багаторівневий вертикальний паркур: 2-й і 3-й поверхи, небесний міст,
//   вертикальні ліфти-хмарки, батути та точні сходи
// - 25+ прихованих активних предметів, інтегрованих прямо в малюнок фону!
// - БЕЗ платформ прискорення, комфортна швидкість ходьби, 0 емоджі!
// ============================================================================

(function () {
  const ZONE_W = 2400;
  const VER = '20261217_1';
  const POKE_SAVE_KEY = 'danika_pokemon_world_v2';

  // 12 МАЛЬОВАНИХ ПОКЕМОНІВ: 6 у великій долині + 6 рідкісних у 6 таємних кімнатах!
  const POKE_SPECIES = [
    // --- 6 диких покемонів у головному світі (mega_pokemon) ---
    {
      id: 'pika', room: 'mega_pokemon', name: 'Піка-Іскра', element: 'Електро', color: '#facc15',
      img: 'assets/pokemon/poke_pika.png', x: 1840, y: 720, minX: 1580, maxX: 2180,
      fact: 'Заряджає свої пухнасті щічки веселими іскорками та любить сидіти на високих балках Лабораторії!',
      q: 'Електро-загадка Піка-Іскри: Скільки буде 9 + 6?',
      options: ['14', '15', '16'], correct: 1
    },
    {
      id: 'bulba', room: 'mega_pokemon', name: 'Бульба-Лист', element: 'Трава', color: '#4ade80',
      img: 'assets/pokemon/poke_bulba.png', x: 3260, y: 1135, minX: 2980, maxX: 3600,
      fact: 'На спинці носить чарівну квіткову цибулинку, яка росте від сонячного світла!',
      q: 'Лісова загадка Бульба-Листа: Що потрібно зеленим рослинам, щоб рости?',
      options: ['Сонце і вода', 'Тільки сніг', 'Лише цукерки'], correct: 0
    },
    {
      id: 'char', room: 'mega_pokemon', name: 'Чар-Вогник', element: 'Вогонь', color: '#fb923c',
      img: 'assets/pokemon/poke_char.png', x: 2400 + 540, y: 682, minX: 2400 + 340, maxX: 2400 + 820,
      fact: 'Теплий вогник на його хвостику світиться ще яскравіше на 2-му поверсі будиночка на дереві!',
      q: 'Вогняна Англійська Чар-Вогника: Як англійською «Вогонь»?',
      options: ['Water', 'Fire', 'Tree'], correct: 1
    },
    {
      id: 'squirtle', room: 'mega_pokemon', name: 'Сквірт-Хвилька', element: 'Вода', color: '#38bdf8',
      img: 'assets/pokemon/poke_squirtle.png', x: 4800 + 2060, y: 745, minX: 4800 + 1950, maxX: 4800 + 2260,
      fact: 'Забрався аж на високий кришталевий виступ біля підземного водоспаду!',
      q: 'Водна задача Сквірт-Хвильки: У ставку плавало 12 рибок, 5 сховалися. Скільки видно?',
      options: ['6 рибок', '7 рибок', '8 рибок'], correct: 1
    },
    {
      id: 'eevee', room: 'mega_pokemon', name: 'Іві-Пухнастик', element: 'Природа', color: '#f59e0b',
      img: 'assets/pokemon/poke_eevee.png', x: 9600 + 1320, y: 662, minX: 9600 + 820, maxX: 9600 + 1960,
      fact: 'Любить бігати по підвісному небесному містку між Поке-Центром та Поке-Мартом!',
      q: 'Міська Англійська Іві: Як перекладається слово «Bridge»?',
      options: ['Міст', 'Хмара', 'Книга'], correct: 0
    },
    {
      id: 'jiggly', room: 'mega_pokemon', name: 'Джіглі-Нотка', element: 'Музика', color: '#f472b6',
      img: 'assets/pokemon/poke_jiggly.png', x: 12000 + 1780, y: 455, minX: 12000 + 1580, maxX: 12000 + 1960,
      fact: 'Співає свої ніжні мелодії на самій верхівці 3-го поверху Небесної Вежі Поке-Гіму!',
      q: 'Музична загадка Джіглі-Нотки: Скільки основних нот у музичній гамі (До..Сі)?',
      options: ['5 нот', '7 нот', '10 нот'], correct: 1
    },

    // --- 6 рідкісних покемонів усередині 6 прихованих кімнат! ---
    {
      id: 'togepi', room: 'poke_room_evo', name: 'Тогепі-Сюрприз', element: 'Казка', color: '#fde047',
      img: 'assets/pokemon/poke_togepi.png', x: 1940, y: 675, minX: 1580, maxX: 2220,
      fact: 'Вилупився у Таємній Лабораторії Еволюцій і дарує щастя всім добрим тренерам!',
      q: 'Загадка Тогепі: Яка фігура намальована на шкаралупці Тогепі?',
      options: ['Трикутники', 'Зірочки', 'Хвильки'], correct: 0
    },
    {
      id: 'snorlax', room: 'poke_room_treehouse', name: 'Снорлакс-Соня', element: 'Сон', color: '#60a5fa',
      img: 'assets/pokemon/poke_snorlax.png', x: 2020, y: 740, minX: 1800, maxX: 2240,
      fact: 'Затишно дрімає на 2-му поверсі Будиночка Тренерів, але прокидається від розумних загадок!',
      q: 'Сонна задача Снорлакса: Він з’їв 7 яблук вранці і 8 увечері. Скільки всього?',
      options: ['14 яблук', '15 яблук', '16 яблук'], correct: 1
    },
    {
      id: 'mew', room: 'poke_room_cave', name: 'М’ю-Зірочка', element: 'Космос', color: '#f9a8d4',
      img: 'assets/pokemon/poke_mew.png', x: 1920, y: 670, minX: 1580, maxX: 2210,
      fact: 'Легендарний рожевий покемон, що ховається на кришталевому мосту в глибині печери!',
      q: 'Легендарна Англійська М’ю: Як англійською «Таємна печера»?',
      options: ['Secret cave', 'Blue apple', 'Happy dog'], correct: 0
    },
    {
      id: 'psyduck', room: 'poke_room_hall', name: 'Псайдак-Кряк', element: 'Вода', color: '#facc15',
      img: 'assets/pokemon/poke_psyduck.png', x: 1740, y: 635, minX: 1460, maxX: 2040,
      fact: 'Заблукав на королівському балконі Зали Слави, розглядаючи золоті значки чемпіонів!',
      q: 'Смішна загадка Псайдака: У чемпіона було 20 монет, він купив покебол за 6. Скільки лишилось?',
      options: ['12', '14', '16'], correct: 1
    },
    {
      id: 'meowth', room: 'poke_room_mart', name: 'Мяут-Монетка', element: 'Скарб', color: '#fbbf24',
      img: 'assets/pokemon/poke_meowth.png', x: 1620, y: 635, minX: 1280, maxX: 2180,
      fact: 'Обожнює блискучі монетки та допомагає рахувати покеболи на 2-му поверсі Поке-Марту!',
      q: 'Магазинна задача Мяута: В одній коробці 5 покеболів. Скільки покеболів у 3 коробках?',
      options: ['12', '15', '18'], correct: 1
    },
    {
      id: 'dragonite', room: 'poke_room_gym', name: 'Драгонайт-Крило', element: 'Дракон', color: '#fb923c',
      img: 'assets/pokemon/poke_dragonite.png', x: 2010, y: 720, minX: 1460, maxX: 2260,
      fact: 'Доброзичливий крилатий дракон-поштар, який тренується на верхній галереї Поке-Гіму!',
      q: 'Чемпіонська Англійська Драгонайта: Як англійською «Крила»?',
      options: ['Wings', 'Boots', 'Stones'], correct: 0
    }
  ];

  // ==========================================================================
  // ПРИХОВАНІ ВХОДИ У 6 ТАЄМНИХ КІМНАТ (0 ПІДСВІТОК, 0 РАМОК — 100% У МАЛЮНКУ!)
  // Кожен портал — прямокутник точно по намальованих дверях, арках або будівлях!
  // ==========================================================================
  const HIDDEN_PORTALS = [
    // Головний світ mega_pokemon -> 6 таємних кімнат (+ бонус Поке-Центр!)
    {
      id: 'hp_lab_evo', fromRoom: 'mega_pokemon',
      x1: 1030, x2: 1215, y1: 495, y2: 965,
      targetRoom: 'poke_room_evo', targetX: 300, targetY: 1135,
      toast: 'Ти знайшла потаємний прохід у Лабораторію Еволюцій!'
    },
    {
      id: 'hp_tree_inside', fromRoom: 'mega_pokemon',
      x1: 2400 + 650, x2: 2400 + 870, y1: 390, y2: 688,
      needElevationY: 740, // Треба піднятися на 2-й поверх дерева!
      targetRoom: 'poke_room_treehouse', targetX: 310, targetY: 1135,
      toast: 'Ласкаво просимо всередину Будиночка Тренерів на Дереві!'
    },
    {
      id: 'hp_cave_deep', fromRoom: 'mega_pokemon',
      x1: 4800 + 1190, x2: 4800 + 1510, y1: 620, y2: 1140,
      targetRoom: 'poke_room_cave', targetX: 320, targetY: 1135,
      toast: 'Ти зайшла у Глибоку Печеру Легендарних Кристалів!'
    },
    {
      id: 'hp_arena_hall', fromRoom: 'mega_pokemon',
      x1: 7200 + 1110, x2: 7200 + 1295, y1: 920, y2: 1120,
      targetRoom: 'poke_room_hall', targetX: 320, targetY: 1135,
      toast: 'Тунель Арени привів тебе у Залу Слави Поке-Ліги!'
    },
    {
      id: 'hp_town_mart', fromRoom: 'mega_pokemon',
      x1: 9600 + 1765, x2: 9600 + 1930, y1: 940, y2: 1195,
      targetRoom: 'poke_room_mart', targetX: 310, targetY: 1135,
      toast: 'Ласкаво просимо в Магазин Поке-Март та Майстерню Покеболів!'
    },
    {
      id: 'hp_town_center_door', fromRoom: 'mega_pokemon',
      x1: 9600 + 475, x2: 9600 + 680, y1: 890, y2: 1195,
      action: 'pokecenter_heal',
      toast: 'Поке-Центр зарядив усіх твоїх покемонів енергією! Відкриваємо Покедекс!'
    },
    {
      id: 'hp_town_upper_door', fromRoom: 'mega_pokemon',
      x1: 9600 + 735, x2: 9600 + 855, y1: 485, y2: 668,
      needElevationY: 720, // Треба піднятися сходами і перейти Небесний Міст!
      targetRoom: 'poke_room_evo', targetX: 2100, targetY: 675,
      toast: 'Таємні двері на 2-му поверсі Поке-Центру ведуть на балкон Лабораторії!'
    },
    {
      id: 'hp_gym_sanctum', fromRoom: 'mega_pokemon',
      x1: 12000 + 1085, x2: 12000 + 1315, y1: 705, y2: 948,
      needElevationY: 990, // Треба піднятися сходами на терасу Поке-Гіму!
      targetRoom: 'poke_room_gym', targetX: 320, targetY: 1135,
      toast: 'Ти відчинила ворота Зали Гім-Лідера та Бойового Додзьо!'
    },

    // --- Намальовані двері ВИХОДУ всередині кожної з 6 таємних кімнат ---
    { id: 'hp_exit_evo',       fromRoom: 'poke_room_evo',       x1: 40, x2: 275, y1: 650, y2: 1200, targetRoom: 'mega_pokemon', targetX: 1120,  targetY: 1135, toast: 'Повертаємося до Поке-Лабораторії!' },
    { id: 'hp_exit_treehouse', fromRoom: 'poke_room_treehouse', x1: 60, x2: 345, y1: 540, y2: 1180, targetRoom: 'mega_pokemon', targetX: 3160,  targetY: 682,  toast: 'Виходимо на балкон Будиночка на Дереві!' },
    { id: 'hp_exit_cave',      fromRoom: 'poke_room_cave',      x1: 65, x2: 390, y1: 560, y2: 1180, targetRoom: 'mega_pokemon', targetX: 6150,  targetY: 1135, toast: 'Виходимо з Печери Кристалів!' },
    { id: 'hp_exit_hall',      fromRoom: 'poke_room_hall',      x1: 60, x2: 340, y1: 470, y2: 1180, targetRoom: 'mega_pokemon', targetX: 8400,  targetY: 1135, toast: 'Повертаємося на Сонячну Поке-Арену!' },
    { id: 'hp_exit_mart',      fromRoom: 'poke_room_mart',      x1: 70, x2: 265, y1: 550, y2: 1210, targetRoom: 'mega_pokemon', targetX: 11440, targetY: 1135, toast: 'Виходимо на вулицю Поке-Містечка!' },
    { id: 'hp_exit_gym',       fromRoom: 'poke_room_gym',       x1: 95, x2: 340, y1: 720, y2: 1190, targetRoom: 'mega_pokemon', targetX: 13200, targetY: 942,  toast: 'Виходимо на терасу Поке-Гіму!' }
  ];

  // ==========================================================================
  // 26 ПРИХОВАНИХ АКТИВНИХ ПРЕДМЕТІВ, ІНТЕГРОВАНИХ У МАЛЮНОК (0 ПІДСВІТКИ!)
  // ==========================================================================
  const HIDDEN_OBJECTS = [
    // Зона 1: Поке-Лабораторія
    { id: 'ho_z1_fire',   room: 'mega_pokemon', x1: 470,  x2: 615,  y1: 715, y2: 885, title: 'Вогняна Сфера Стартера', reward: 25,
      q: 'У лабораторії сяє червона сфера Вогню! Який стартовий покемон любить стихію Вогню?', options: ['Чар-Вогник', 'Сквірт-Хвилька', 'Бульба-Лист'], correct: 0 },
    { id: 'ho_z1_water',  room: 'mega_pokemon', x1: 640,  x2: 785,  y1: 715, y2: 885, title: 'Водна Сфера Стартера', reward: 25,
      q: 'У синій сфері плюскочуть хвильки! Як англійською буде «Вода»?', options: ['Fire', 'Water', 'Wind'], correct: 1 },
    { id: 'ho_z1_leaf',   room: 'mega_pokemon', x1: 810,  x2: 960,  y1: 715, y2: 885, title: 'Трав’яна Сфера Стартера', reward: 25,
      q: 'Зелена сфера пахне лісом! Як іспанською «Зелений»?', options: ['Rojo', 'Azul', 'Verde'], correct: 2 },
    { id: 'ho_z1_chart',  room: 'mega_pokemon', x1: 865,  x2: 1030, y1: 550, y2: 695, title: 'Плакат 4 Стихій Покемонів', reward: 30,
      q: 'На плакаті зображено Вогонь, Воду, Листя і Блискавку. Що перемагає Воду?', options: ['Блискавка і Трава', 'Тільки пісок', 'Скло'], correct: 0 },
    { id: 'ho_z1_flask',  room: 'mega_pokemon', x1: 1215, x2: 1360, y1: 690, y2: 850, title: 'Алхімічна Колба Професора', reward: 25,
      q: 'Професор змішав 6 крапель роси і 7 крапель меду для зілля. Скільки крапель разом?', options: ['12', '13', '14'], correct: 1 },

    // Зона 2: Смарагдовий Ліс
    { id: 'ho_z2_scope',  room: 'mega_pokemon', x1: 2400 + 1160, x2: 2400 + 1315, y1: 495, y2: 675, title: 'Лісовий Телескоп на Дереві', reward: 30,
      q: 'У телескоп видно літаючих покемонів серед хмар! Як англійською «Небо»?', options: ['Sky', 'Floor', 'Book'], correct: 0 },
    { id: 'ho_z2_bird',   room: 'mega_pokemon', x1: 2400 + 530,  x2: 2400 + 645,  y1: 485, y2: 655, title: 'Шпаківня Піка-Друзів', reward: 25,
      q: 'У будиночку сховалася записка: 15 − 7 = скільки?', options: ['7', '8', '9'], correct: 1 },

    // Зона 3: Поке-Центр і Печера
    { id: 'ho_z3_dome1',  room: 'mega_pokemon', x1: 4800 + 345,  x2: 4800 + 540,  y1: 660, y2: 925, title: 'Квітковий Купол Зцілення', reward: 25,
      q: 'Квіти в куполі лікують втомлених покемонів! Як англійською «Квітка»?', options: ['Flower', 'River', 'Cloud'], correct: 0 },
    { id: 'ho_z3_potions',room: 'mega_pokemon', x1: 4800 + 880,  x2: 4800 + 1025, y1: 635, y2: 810, title: 'Полиця Цілющих Зіль', reward: 30,
      q: 'На полиці стоїть 2 ряди по 4 пляшечки еліксиру. Скільки всього пляшечок?', options: ['6', '8', '10'], correct: 1 },
    { id: 'ho_z3_cryst',  room: 'mega_pokemon', x1: 4800 + 1965, x2: 4800 + 2175, y1: 460, y2: 695, title: 'Великий Кристал Еволюції', reward: 35,
      q: 'Ти дісталася до високого кристала! Який камінь допомагає електро-покемонам ставати сильнішими?', options: ['Громовий Камінь', 'Сніжка', 'Цукерка'], correct: 0 },

    // Зона 4: Поке-Арена
    { id: 'ho_z4_podium', room: 'mega_pokemon', x1: 7200 + 1935, x2: 7200 + 2325, y1: 970, y2: 1165, title: 'П’єдестал Чемпіона Ліги', reward: 30,
      q: 'Хто стоїть на найвищій сходинці п’єдесталу переможців?', options: ['1-ше місце (Чемпіон)', '3-тє місце', 'Глядач'], correct: 0 },

    // Зона 5: Поке-Містечко
    { id: 'ho_z5_dome',   room: 'mega_pokemon', x1: 9600 + 505,  x2: 9600 + 675,  y1: 335, y2: 495, title: 'Купол-Покебол Поке-Центру', reward: 30,
      q: 'Які два головні кольори має класичний Покебол?', options: ['Червоний і білий', 'Зелений і жовтий', 'Синій і рожевий'], correct: 0 },
    { id: 'ho_z5_potwin', room: 'mega_pokemon', x1: 9600 + 1545, x2: 9600 + 1720, y1: 950, y2: 1125, title: 'Вітрина Зіль Поке-Марту', reward: 25,
      q: 'У вітрині 5 рожевих зіль і 6 блакитних. Скільки всього зіль?', options: ['10', '11', '12'], correct: 1 },
    { id: 'ho_z5_ballwin',room: 'mega_pokemon', x1: 9600 + 1970, x2: 9600 + 2140, y1: 950, y2: 1125, title: 'Вітрина Покеболів', reward: 25,
      q: 'Як англійською «Магазин»?', options: ['Shop', 'Forest', 'Mountain'], correct: 0 },
    { id: 'ho_z5_berries',room: 'mega_pokemon', x1: 9600 + 180,  x2: 9600 + 445,  y1: 1065, y2: 1215, title: 'Ягідні Ящики Поке-Саду', reward: 25,
      q: 'У ящиках яблука, лимони й чорнички! Як англійською «Ягода»?', options: ['Berry', 'Stone', 'Chair'], correct: 0 },

    // Зона 6: Поке-Гім та Небесна Вежа
    { id: 'ho_z6_crest',  room: 'mega_pokemon', x1: 12000 + 1080, x2: 12000 + 1320, y1: 465, y2: 655, title: 'Кам’яний Герб Поке-Гіму', reward: 35,
      q: 'Що отримує тренер, коли перемагає у Поке-Гімі?', options: ['Значок Гіму (Badge)', 'Парасольку', 'Подушку'], correct: 0 },
    { id: 'ho_z6_eevee',  room: 'mega_pokemon', x1: 12000 + 860,  x2: 12000 + 985,  y1: 1050, y2: 1195, title: 'Статуя Хранителя Іві', reward: 30,
      q: 'Скільки вушок і скільки лапок разом у одного Іві (2 вушка + 4 лапки)?', options: ['5', '6', '7'], correct: 1 },
    { id: 'ho_z6_bulba',  room: 'mega_pokemon', x1: 12000 + 1365, x2: 12000 + 1500, y1: 1050, y2: 1195, title: 'Статуя Хранителя Бульба-Листа', reward: 30,
      q: 'Як іспанською «Сонце»?', options: ['Luna', 'Sol', 'Mar'], correct: 1 },

    // --- Приховані предмети всередині 6 таємних кімнат ---
    { id: 'ho_r_evo_stones', room: 'poke_room_evo', x1: 1295, x2: 1635, y1: 915, y2: 1185, title: 'Вітрина 4 Каменів Еволюції', reward: 35,
      q: 'У вітрині 4 камені: Червоний, Синій, Жовтий і Зелений. Який камінь відповідає Воді?', options: ['Синій камінь', 'Червоний камінь', 'Жовтий камінь'], correct: 0 },
    { id: 'ho_r_evo_inc',    room: 'poke_room_evo', x1: 370,  x2: 605,  y1: 845, y2: 1015, title: 'Скляні Інкубатори Покеболів', reward: 30,
      q: 'У кожному інкубаторі по 1 покеболу, а на полиці вище ще 5. Скільки всього (2 + 5)?', options: ['6', '7', '8'], correct: 1 },

    { id: 'ho_r_tree_plush', room: 'poke_room_treehouse', x1: 420,  x2: 650,  y1: 560, y2: 910, title: 'Полиця Іграшкових Покемонів', reward: 30,
      q: 'На полиці сидять Піка-Іскра, Чар-Вогник і Сквірт-Хвилька. Скільки їх разом?', options: ['2 друзів', '3 друзів', '4 друзів'], correct: 1 },
    { id: 'ho_r_tree_badge', room: 'poke_room_treehouse', x1: 750,  x2: 1015, y1: 495, y2: 665, title: 'Колекція 8 Значків Тренера', reward: 35,
      q: 'У рамці 2 ряди по 4 значки. Скільки всього значків у рамці?', options: ['6 значків', '8 значків', '10 значків'], correct: 1 },

    { id: 'ho_r_cave_shrine',room: 'poke_room_cave', x1: 610,  x2: 1085, y1: 430, y2: 885, title: 'Давній Вівтар Покеболу', reward: 40,
      q: 'Стародавня загадка печери: Яке число стоїть між 18 і 20?', options: ['17', '19', '21'], correct: 1 },
    { id: 'ho_r_cave_fossil',room: 'poke_room_cave', x1: 345,  x2: 470,  y1: 455, y2: 590, title: 'Скам’яніла Мушля-Спіраль', reward: 30,
      q: 'Де мільйони років тому жили давні мушлі-амоніти?', options: ['У морі / океані', 'На деревах', 'На хмарах'], correct: 0 },

    { id: 'ho_r_hall_case',  room: 'poke_room_hall', x1: 645,  x2: 1170, y1: 515, y2: 1055, title: 'Велика Вітрина 8 Значків Ліги', reward: 40,
      q: 'Щоб стати Чемпіоном Поке-Ліги, треба зібрати всі 8 значків. Якщо в тебе вже 5, скільки ще лишилось?', options: ['2 значки', '3 значки', '4 значки'], correct: 1 },
    { id: 'ho_r_hall_cup',   room: 'poke_room_hall', x1: 495,  x2: 645,  y1: 720, y2: 1050, title: 'Золотий Кубок Переможця', reward: 30,
      q: 'Як англійською «Переможець / Чемпіон»?', options: ['Champion', 'Table', 'Rain'], correct: 0 },

    { id: 'ho_r_mart_bench', room: 'poke_room_mart', x1: 795,  x2: 1175, y1: 760, y2: 1135, title: 'Майстерня Збірки Покеболів', reward: 35,
      q: 'Для одного Покеболу треба 2 половинки (червона і біла). Скільки половинок треба на 4 Покеболи?', options: ['6', '8', '10'], correct: 1 },
    { id: 'ho_r_mart_clock', room: 'poke_room_mart', x1: 910,  x2: 1085, y1: 505, y2: 675, title: 'Годинник-Покебол', reward: 30,
      q: 'Скільки годин на циферблаті годинника?', options: ['10 годин', '12 годин', '15 годин'], correct: 1 },

    { id: 'ho_r_gym_totems', room: 'poke_room_gym',  x1: 405,  x2: 1165, y1: 770, y2: 1060, title: '4 Тотеми Стихій Додзьо', reward: 40,
      q: 'У додзьо 4 кам’яні тотеми: Вогонь, Вода, Блискавка і Листя. Яка стихія гасить Вогонь?', options: ['Вода', 'Сухе листя', 'Папір'], correct: 0 },
    { id: 'ho_r_gym_sky',    room: 'poke_room_gym',  x1: 845,  x2: 1555, y1: 15,  y2: 315,  title: 'Вітражний Купол-Покебол', reward: 35,
      q: 'Крізь вітраж ллється сонячне світло! Як англійською «Світло»?', options: ['Light', 'Night', 'Dark'], correct: 0 }
  ];

  const ARENA_BOSS_QUESTIONS = [
    { q: 'Арена Чемпіонів №1: Скільки буде 8 + 7?', options: ['14', '15', '16'], correct: 1 },
    { q: 'Арена Чемпіонів №2: Як англійською «Блискавка / Грім»?', options: ['Thunder', 'Apple', 'Chair'], correct: 0 },
    { q: 'Арена Чемпіонів №3: Яка стихія сильніша проти Вогню?', options: ['Вода', 'Папір', 'Сухе листя'], correct: 0 },
    { q: 'Арена Чемпіонів №4: Скільки лапок у 4 покемонів, якщо в кожного по 4 лапки?', options: ['12', '16', '20'], correct: 1 },
    { q: 'Арена Чемпіонів №5: Як іспанською «Друг»?', options: ['Amigo', 'Casa', 'Gato'], correct: 0 },
    { q: 'Арена Чемпіонів №6: Скільки буде 18 − 9?', options: ['8', '9', '10'], correct: 1 }
  ];

  // ==========================================================================
  // 6 БЕЗШОВНИХ ЗОН ГОЛОВНОГО СВІТУ ПОКЕМОНІВ (14,400 px!)
  // ==========================================================================
  const POKE_ZONES = [
    'assets/pokemon/pokemon_z1_lab.jpg',
    'assets/pokemon/pokemon_z2_forest.jpg',
    'assets/pokemon/pokemon_z3_center.jpg',
    'assets/pokemon/pokemon_z4_arena.jpg',
    'assets/pokemon/pokemon_z5_town.jpg',
    'assets/pokemon/pokemon_z6_gym.jpg'
  ];

  const POKE_BIOMES = [
    { x1: 0,     x2: 2400,  name: '1/6 • Лабораторія Професора Оука' },
    { x1: 2400,  x2: 4800,  name: '2/6 • Смарагдовий Ліс і Будиночок на Дереві' },
    { x1: 4800,  x2: 7200,  name: '3/6 • Поке-Центр та Печера Кристалів' },
    { x1: 7200,  x2: 9600,  name: '4/6 • Сонячна Поке-Арена Чемпіонів' },
    { x1: 9600,  x2: 12000, name: '5/6 • Поке-Містечко, Поке-Март і Небесний Міст' },
    { x1: 12000, x2: 14400, name: '6/6 • Поке-Гім та Висока Вежа Чемпіонів' }
  ];

  // БАГАТОРІВНЕВІ ПЛАТФОРМИ ТА БАТУТИ (2-й і 3-й поверхи у КОЖНІЙ зоні!)
  const POKE_PLATFORMS = [
    // Зона 1: верхня дерев’яна галерея Лабораторії (доступ через батут + вертикальний ліфт!)
    { x1: 1520, x2: 2260, y: 720, invisible: true },
    { x1: 1380, x2: 1515, y: 1065, isTrampoline: true, style: 'cushion' },

    // Зона 2: 2-й поверх Будиночка на Дереві + 3-й поверх Гілка-Оглядовий майданчик!
    { x1: 2400 + 250, x2: 2400 + 1315, y: 682, invisible: true },
    { x1: 2400 + 520, x2: 2400 + 1140, y: 395, invisible: true },
    { x1: 4160, x2: 4300, y: 1065, isTrampoline: true, style: 'cushion' },

    // Зона 3: високий кришталевий виступ біля водоспаду + батут
    { x1: 4800 + 1930, x2: 4800 + 2330, y: 745, invisible: true },
    { x1: 6020, x2: 6160, y: 1065, isTrampoline: true, style: 'cushion' },

    // Зона 4: ліві та праві трибуни Сонячної Арени (2-й рівень!)
    { x1: 7200 + 60,   x2: 7200 + 640,  y: 840, invisible: true },
    { x1: 7200 + 1740, x2: 7200 + 2340, y: 840, invisible: true },

    // Зона 5: Поке-Містечко — 2-й поверх балкон Поке-Центру + Небесний Міст + дах Поке-Марту!
    { x1: 9600 + 700,  x2: 9600 + 2115, y: 662, invisible: true },
    // 3-й поверх: оглядова площадка над дахом Поке-Центру
    { x1: 9600 + 360,  x2: 9600 + 820,  y: 385, invisible: true },
    { x1: 9600 + 860,  x2: 9600 + 990,  y: 610, isTrampoline: true, style: 'cushion' },

    // Зона 6: Поке-Гім — 2-й поверх Бойова Тераса + 3-й поверх Балкон і Небесна Вежа!
    { x1: 12000 + 170,  x2: 12000 + 2020, y: 942, invisible: true },
    { x1: 12000 + 1980, x2: 12000 + 2310, y: 805, invisible: true },
    { x1: 12000 + 1530, x2: 12000 + 2020, y: 455, invisible: true }
  ];

  // ТОЧНІ НАМАЛЬОВАНІ СХОДИ В УСІХ БАГАТОПОВЕРХОВИХ ЗОНАХ!
  const POKE_STAIRS = [
    // Зона 2: Сходи на 2-й поверх Будиночка на Дереві (з проміжною площадкою)
    {
      id: 'pk_st_tree',
      points: [
        { x: 2400 + 1955, y: 1135 },
        { x: 2400 + 1645, y: 920 },
        { x: 2400 + 1572, y: 920 },
        { x: 2400 + 1296, y: 682 }
      ]
    },
    // Зона 4: Ліві та праві кам’яні сходи на трибуни Поке-Арени
    { id: 'pk_st_ar_l', points: [{ x: 7200 + 445, y: 1135 }, { x: 7200 + 615, y: 840 }] },
    { id: 'pk_st_ar_r', points: [{ x: 7200 + 1915, y: 1135 }, { x: 7200 + 1745, y: 840 }] },
    // Зона 5: Діагональні сходи в Поке-Містечку на 2-й поверх Небесного Мосту!
    {
      id: 'pk_st_town',
      points: [
        { x: 9600 + 1005, y: 1135 },
        { x: 9600 + 1060, y: 985 },
        { x: 9600 + 1565, y: 662 }
      ]
    },
    // Зона 6: Головні кам’яні сходи Поке-Гіму (1-й -> 2-й поверх) + сходи вежі (2-й -> 3-й балкон)
    { id: 'pk_st_gym_1', points: [{ x: 12000 + 295, y: 1135 }, { x: 12000 + 495, y: 942 }] },
    { id: 'pk_st_gym_2', points: [{ x: 12000 + 1785, y: 942 }, { x: 12000 + 2025, y: 805 }] }
  ];

  const POKE_HAZARDS = [
    { id: 'pkhz_1', type: 'boxes', x: 1160,  y: 1135, w: 96, cleanable: true, label: 'Прибрати порожні коробки Поке-пошти (+10 монет)' },
    { id: 'pkhz_2', type: 'trash', x: 3820,  y: 1135, w: 94, cleanable: true, label: 'Прибрати лісові гілочки зі стежки (+10 монет)' },
    { id: 'pkhz_3', type: 'juice', x: 5840,  y: 1135, w: 94, cleanable: true, label: 'Витерти пролитий ягідний сік (+10 монет)' },
    { id: 'pkhz_4', type: 'boxes', x: 10880, y: 1135, w: 96, cleanable: true, label: 'Прибрати коробки біля Поке-Марту (+10 монет)' }
  ];

  const POKE_PROPS = [
    { id: 'pkp_bell_1', type: 'bell',     x: 640,          y: 900,  label: 'Дзвіночок Поке-Лабораторії' },
    { id: 'pkp_bln_1',  type: 'balloons', x: 2120,         y: 910,  label: 'Святкові кульки Поке-Селища' },
    { id: 'pkp_gift_1', type: 'stargift', x: 2400 + 380,   y: 682,  label: 'Лісовий сюрприз на дереві' },
    { id: 'pkp_fnt_1',  type: 'fountain', x: 5360,         y: 1135, label: 'Цілющий фонтан Поке-Центру' },
    { id: 'pkp_vend_1', type: 'vending',  x: 11060,        y: 1135, label: 'Автомат Поке-наліпок!' },
    { id: 'pkp_bln_2',  type: 'balloons', x: 12840,        y: 780,  label: 'Святкові кульки Поке-Гіму' }
  ];

  const POKE_NPCS = [
    {
      id: 'pk_npc_prof', name: 'Професор Оук', role: 'Дослідник Покемонів',
      sprite: 'assets/characters/char_school_mateo.png',
      x: 780, y: 1135, patrolMin: 560, patrolMax: 980, speed: 50, facing: 1,
      questId: 'q_mpoke_1', needItem: 'thunder_stone', rewardItem: 'key_poke_arena',
      rewardCoins: 55, rewardXp: 65,
      dialogBefore: 'Вітаю у Світі Покемонів, Даніко! Тут заховано 6 потаємних кімнат усередині будівель, арок і дверей — пробуй натискати на двері, вітрини, сфери й статуї! І принеси мені Громовий Камінь із Печери Кристалів (Зона 3)!',
      dialogReady: 'Неймовірно! Громовий Камінь Еволюції вже у твоєму Рюкзачку! Тримай Золотий Значок Поке-Ліги — він відкриває Таємний Портал Чемпіонів біля Поке-Гіму!',
      dialogAfter: 'Спробуй зайти в усі 6 прихованих кімнат і зібрати всіх 12 покемонів у Покедекс!'
    },
    {
      id: 'pk_npc_misty', name: 'Тренерка Місті', role: 'Спостерігачка Лісу',
      sprite: 'assets/characters/char_park_sofia.png',
      x: 2400 + 960, y: 682, patrolMin: 2400 + 840, patrolMax: 2400 + 1210, speed: 54, facing: -1,
      questId: 'q_mpoke_2', isPuzzle: true, enSpeak: 'Catch them all',
      puzzle: { q: 'Англійська Тренера: Що означає веселий девіз «Catch them all»?', options: ['Злови їх усіх!', 'Час спати', 'Йдемо обідати'], correct: 0 },
      rewardCoins: 45, rewardXp: 55,
      dialogBefore: 'Круто, ти піднялася на 2-й поверх! Спробуй зайти у дерев’яні двері цього будиночка або піднятися ще вище на 3-й рівень крони! А спочатку розгадай девіз тренерів!',
      dialogAfter: 'Браво! Зазирни всередину Будиночка на Дереві — там дрімає рідкісний Снорлакс-Соня!'
    },
    {
      id: 'pk_npc_joy', name: 'Медсестра Джой', role: 'Поке-Центр і Покедекс',
      sprite: 'assets/characters/char_mall_chloe.png',
      x: 5520, y: 1135, patrolMin: 5380, patrolMax: 5720, speed: 48, facing: -1,
      openPokedex: true,
      questId: 'q_mpoke_joy',
      dialogBefore: 'Ласкаво прошу в Поке-Центр! Тут ти можеш відкрити Покедекс (усього 12 покемонів!) і обрати Покемона-супутника. А праворуч — темна арка в Глибоку Печеру Легендарних Кристалів!',
      dialogAfter: 'Твої покемони сповнені сил! Відкрий Покедекс у будь-який момент!'
    },
    {
      id: 'pk_npc_ash', name: 'Тренер Еш', role: 'Капітан Поке-Арени',
      sprite: 'assets/characters/char_beach_lucas.png',
      x: 7740, y: 1135, patrolMin: 7560, patrolMax: 7940, speed: 56, facing: 1,
      questId: 'q_mpoke_3', isPuzzle: true, enSpeak: 'Pokemon Champion',
      puzzle: { q: 'Загадка Арени: У тренера було 3 покеболи, а Професор подарував ще 9. Скільки стало разом?', options: ['11', '12', '13'], correct: 1 },
      rewardCoins: 50, rewardXp: 60,
      dialogBefore: 'Привіт на Сонячній Поке-Арені! Попереду Бос Мега-Вогнекрил, а за аркою посередині трибун ховається Зала Слави! Спочатку розімнись на моїй загадці!',
      dialogAfter: 'Уперед! А далі праворуч за Ареною — ціле Поке-Містечко та високий Поке-Гім!'
    },
    {
      id: 'pk_npc_brock', name: 'Гім-Лідер Брок', role: 'Майстер Поке-Гіму',
      sprite: 'assets/characters/char_cafe_nico.png',
      x: 12000 + 780, y: 942, patrolMin: 12000 + 560, patrolMax: 12000 + 1010, speed: 52, facing: 1,
      questId: 'q_mpoke_4', isPuzzle: true, enSpeak: 'Gym Leader',
      puzzle: { q: 'Випробування Гім-Лідера: Скільки значків потрібно зібрати, якщо вже є 3, а мета — 8?', options: ['4 значки', '5 значків', '6 значків'], correct: 1 },
      rewardCoins: 65, rewardXp: 75,
      dialogBefore: 'Ого, ти дісталася до тераси Поке-Гіму! За великими дверима з Покеболом — моє Бойове Додзьо, а ліфт веде на 3-й поверх Вежі до Джіглі-Нотки! Розв’яжи мою задачу!',
      dialogAfter: 'Ти справжня майстриня! Обов’язково зайди в Додзьо Гіму та піднімися на верхівку Вежі!'
    }
  ];

  const POKE_STATIONS = [
    { id: 'pk_grand_chest', x: 12000 + 1880, y: 455, title: 'Небесний Кубок Поке-Ліги', prompt: 'Відкрити Небесний Скарб Вежі (+140 монет)', chestId: 'ch_megapokemon', bonus: 140 }
  ];

  const POKE_SECRETS = [
    { id: 'pk_sec_stone',   x: 6430,          y: 1030, giveItem: 'thunder_stone', label: 'Громовий Камінь Еволюції (для Професора Оука!)', coins: 35, xp: 30 },
    { id: 'pk_sec_tree3',   x: 2400 + 820,    y: 350,  invisible: true, enWord: 'Treetop', label: 'Скарб на 3-му поверсі дерева (Treetop)', coins: 35, xp: 25 },
    { id: 'pk_sec_roof5',   x: 9600 + 590,    y: 345,  invisible: true, enWord: 'Pokecenter', label: 'Схованка на куполі Поке-Центру!', coins: 40, xp: 30 }
  ];

  const POKE_DOORS = [
    { id: 'pk_d_left',   x: 150,          y: 1135, label: 'Повернутися до Мега-Школи',     targetRoom: 'mega_school', targetX: 460, targetY: 1135, needKey: null },
    { id: 'pk_d_secret', x: 12000 + 2210, y: 1135, label: 'Таємний Портал Ліги (у Віллу)', targetRoom: 'villa',       targetX: 900, targetY: 1135, needKey: 'key_poke_arena' }
  ];

  // ==========================================================================
  // 6 ПОТАЄМНИХ ВНУТРІШНІХ КІМНАТ (реєструються в SPIRIT_LOCATIONS як isSubRoom!)
  // ==========================================================================
  window.POKE_SECRET_ROOMS = {
    poke_room_evo: {
      id: 'poke_room_evo', isSubRoom: true, parentRoom: 'mega_pokemon',
      name: 'Таємна Лабораторія Еволюцій Професора', shortName: 'Лабораторія Еволюцій',
      unlockedByDefault: true, unlockReq: null,
      bgSrc: 'assets/pokemon/poke_room_evo.jpg', groundY: 1135,
      platforms: [
        { x1: 1470, x2: 2350, y: 675, invisible: true }
      ],
      stairPaths: [
        { id: 'pr_evo_st', points: [{ x: 1180, y: 1135 }, { x: 1265, y: 915 }, { x: 1525, y: 675 }] }
      ],
      npcs: [],
      doors: [
        { id: 'pr_evo_exit', x: 165, y: 1135, hidden: true, label: 'Вийти у Поке-Лабораторію', targetRoom: 'mega_pokemon', targetX: 1120, targetY: 1135, needKey: null }
      ],
      secrets: [
        { id: 'sec_pr_evo_1', x: 2180, y: 635, invisible: true, enWord: 'Evolution', label: 'Записка Еволюції на 2-му поверсі', coins: 35, xp: 25 }
      ],
      stations: [
        { id: 'st_pr_evo_chest', x: 2210, y: 675, title: 'Скриня Еволюцій', prompt: 'Відкрити Скриню Еволюцій (+55 монет)', chestId: 'ch_pr_evo', bonus: 55 }
      ]
    },
    poke_room_treehouse: {
      id: 'poke_room_treehouse', isSubRoom: true, parentRoom: 'mega_pokemon',
      name: 'Таємний Будиночок Тренерів на Дереві', shortName: 'Будиночок Тренерів',
      unlockedByDefault: true, unlockReq: null,
      bgSrc: 'assets/pokemon/poke_room_treehouse.jpg', groundY: 1135,
      platforms: [
        { x1: 1730, x2: 2360, y: 740, invisible: true }
      ],
      stairPaths: [
        { id: 'pr_tree_st', points: [{ x: 1320, y: 1135 }, { x: 1755, y: 740 }] }
      ],
      npcs: [],
      doors: [
        { id: 'pr_tree_exit', x: 195, y: 1135, hidden: true, label: 'Вийти на балкон Дерева', targetRoom: 'mega_pokemon', targetX: 3160, targetY: 682, needKey: null }
      ],
      secrets: [
        { id: 'sec_pr_tree_1', x: 1680, y: 1030, invisible: true, enWord: 'Lantern', label: 'Ліхтарик-Покебол у скрині під сходами', coins: 35, xp: 25 }
      ],
      stations: [
        { id: 'st_pr_tree_chest', x: 1840, y: 740, title: 'Скриня Тренерів', prompt: 'Відкрити Скриню Будиночка (+55 монет)', chestId: 'ch_pr_tree', bonus: 55 }
      ]
    },
    poke_room_cave: {
      id: 'poke_room_cave', isSubRoom: true, parentRoom: 'mega_pokemon',
      name: 'Глибока Печера Легендарних Кристалів', shortName: 'Печера Кристалів',
      unlockedByDefault: true, unlockReq: null,
      bgSrc: 'assets/pokemon/poke_room_cave.jpg', groundY: 1135,
      platforms: [
        { x1: 1510, x2: 2290, y: 670, invisible: true }
      ],
      stairPaths: [
        { id: 'pr_cave_st', points: [{ x: 1135, y: 1135 }, { x: 1550, y: 670 }] }
      ],
      npcs: [],
      doors: [
        { id: 'pr_cave_exit', x: 220, y: 1135, hidden: true, label: 'Вийти з Печери', targetRoom: 'mega_pokemon', targetX: 6150, targetY: 1135, needKey: null }
      ],
      secrets: [
        { id: 'sec_pr_cave_1', x: 2150, y: 625, invisible: true, enWord: 'Crystal', label: 'Сяючий Самоцвіт М’ю', coins: 40, xp: 30 }
      ],
      stations: [
        { id: 'st_pr_cave_chest', x: 2195, y: 670, title: 'Кришталева Скриня', prompt: 'Відкрити Скарб Печери (+65 монет)', chestId: 'ch_pr_cave', bonus: 65 }
      ]
    },
    poke_room_hall: {
      id: 'poke_room_hall', isSubRoom: true, parentRoom: 'mega_pokemon',
      name: 'Зала Слави та Значків Поке-Ліги', shortName: 'Зала Слави',
      unlockedByDefault: true, unlockReq: null,
      bgSrc: 'assets/pokemon/poke_room_hall.jpg', groundY: 1135,
      platforms: [
        { x1: 1380, x2: 2160, y: 635, invisible: true }
      ],
      stairPaths: [
        { id: 'pr_hall_st', points: [{ x: 1560, y: 1135 }, { x: 2110, y: 635 }] }
      ],
      npcs: [],
      doors: [
        { id: 'pr_hall_exit', x: 205, y: 1135, hidden: true, label: 'Вийти на Поке-Арену', targetRoom: 'mega_pokemon', targetX: 8400, targetY: 1135, needKey: null }
      ],
      secrets: [
        { id: 'sec_pr_hall_1', x: 1475, y: 590, invisible: true, enWord: 'Trophy', label: 'Секретна Медаль Зали Слави', coins: 40, xp: 30 }
      ],
      stations: [
        { id: 'st_pr_hall_chest', x: 1960, y: 635, title: 'Кубок Зали Слави', prompt: 'Відкрити Чемпіонську Скриню (+65 монет)', chestId: 'ch_pr_hall', bonus: 65 }
      ]
    },
    poke_room_mart: {
      id: 'poke_room_mart', isSubRoom: true, parentRoom: 'mega_pokemon',
      name: 'Магазин Поке-Март та Майстерня Покеболів', shortName: 'Поке-Март',
      unlockedByDefault: true, unlockReq: null,
      bgSrc: 'assets/pokemon/poke_room_mart.jpg', groundY: 1135,
      platforms: [
        { x1: 1190, x2: 2370, y: 635, invisible: true }
      ],
      stairPaths: [
        { id: 'pr_mart_st', points: [{ x: 1410, y: 1135 }, { x: 2050, y: 635 }] }
      ],
      npcs: [],
      doors: [
        { id: 'pr_mart_exit', x: 165, y: 1135, hidden: true, label: 'Вийти в Поке-Містечко', targetRoom: 'mega_pokemon', targetX: 11440, targetY: 1135, needKey: null }
      ],
      secrets: [
        { id: 'sec_pr_mart_1', x: 2230, y: 590, invisible: true, enWord: 'Potion', label: 'Рідкісний Супер-Покебол на складі', coins: 40, xp: 30 }
      ],
      stations: [
        { id: 'st_pr_mart_chest', x: 1320, y: 635, title: 'Коробка Майстра Покеболів', prompt: 'Відкрити Подарунок Поке-Марту (+60 монет)', chestId: 'ch_pr_mart', bonus: 60 }
      ]
    },
    poke_room_gym: {
      id: 'poke_room_gym', isSubRoom: true, parentRoom: 'mega_pokemon',
      name: 'Таємна Зала Гім-Лідера та Бойове Додзьо', shortName: 'Додзьо Гіму',
      unlockedByDefault: true, unlockReq: null,
      bgSrc: 'assets/pokemon/poke_room_gym.jpg', groundY: 1135,
      platforms: [
        { x1: 1200, x2: 2370, y: 720, invisible: true }
      ],
      stairPaths: [
        { id: 'pr_gym_st', points: [{ x: 1215, y: 1135 }, { x: 1665, y: 720 }] }
      ],
      npcs: [],
      doors: [
        { id: 'pr_gym_exit', x: 215, y: 1135, hidden: true, label: 'Вийти на терасу Поке-Гіму', targetRoom: 'mega_pokemon', targetX: 13200, targetY: 942, needKey: null }
      ],
      secrets: [
        { id: 'sec_pr_gym_1', x: 1350, y: 680, invisible: true, enWord: 'Victory', label: 'Значок Майстра Стихії', coins: 45, xp: 35 }
      ],
      stations: [
        { id: 'st_pr_gym_chest', x: 2210, y: 720, title: 'Скарбниця Гім-Лідера', prompt: 'Відкрити Скарбницю Додзьо (+75 монет)', chestId: 'ch_pr_gym', bonus: 75 }
      ]
    }
  };

  // ==========================================================================
  // РЕНДЕРЕР 6 ЗОН ГОЛОВНОГО СВІТУ ПОКЕМОНІВ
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
    WORLD_W: ZONE_W * POKE_ZONES.length, GROUND_Y: 1135, BIOMES: POKE_BIOMES, PLATFORMS: POKE_PLATFORMS,
    STAIR_PATHS: POKE_STAIRS, HAZARDS: POKE_HAZARDS, LEVERS: [], MOVING_NPCS: POKE_NPCS,
    SECRETS: POKE_SECRETS, STATIONS: POKE_STATIONS, DOORS: POKE_DOORS, INTERACT_PROPS: POKE_PROPS,
    getBiomeAt: (x) => POKE_BIOMES.find(b => x >= b.x1 && x < b.x2) || POKE_BIOMES[POKE_BIOMES.length - 1],
    renderWorld: renderPokemonWorld
  };

  // ==========================================================================
  // ІГРОВА ЛОГІКА: 12 ПОКЕМОНІВ, 6 ТАЄМНИХ КІМНАТ, 26 ПРИХОВАНИХ ОБ’ЄКТІВ,
  // ВЕРТИКАЛЬНІ ЛІФТИ-ХМАРКИ, ПОКЕ-ЗАБІГ ТА БОС АРЕНИ «МЕГА-ВОГНЕКРИЛ»!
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
      this.raceGate = { x: 2580, y: 1135, title: 'Поке-Забіг за Зірками (42с)' };
      this.activeRace = null;
      this.boostTimer = 0; // Платформи прискорення повністю прибрано!

      this.boss = null;
      this.bossFireballs = [];
      this.bossStar = null;
      this.bossBeamTimer = 0;
      this.bossQIdx = 0;

      this.ensureDOM();
    }

    isPokeRoom(roomId) {
      return roomId === 'mega_pokemon' || Boolean(window.POKE_SECRET_ROOMS[roomId]);
    }

    loadState() {
      try {
        const raw = localStorage.getItem(POKE_SAVE_KEY) || localStorage.getItem('danika_pokemon_world_v1');
        if (raw) {
          const s = JSON.parse(raw);
          return Object.assign({ caught: [], activePartner: null, bossDefeated: false, solvedObjects: {}, visitedRooms: {} }, s);
        }
      } catch (e) {}
      return { caught: [], activePartner: null, bossDefeated: false, solvedObjects: {}, visitedRooms: {} };
    }

    saveState() {
      try { localStorage.setItem(POKE_SAVE_KEY, JSON.stringify(this.state)); } catch (e) {}
    }

    loadSprites() {
      const list = {
        pokeball: 'assets/pokemon/pokeball.png',
        thunderstone: 'assets/pokemon/thunder_stone.png',
        boss_battle: 'assets/pokemon/boss_dragon_battle.png',
        boss_happy: 'assets/pokemon/boss_dragon_happy.png'
      };
      POKE_SPECIES.forEach(s => { list['poke_' + s.id] = s.img; });
      Object.entries(list).forEach(([k, src]) => {
        const im = new Image();
        im.src = src + '?v=' + VER;
        im.onload = () => { this.sprites[k] = im; };
      });
    }

    drawFit(ctx, img, cx, cy, maxW, maxH, rot = 0, sx = 1, sy = 1, bottomAnchor = false) {
      if (!img || !img.naturalWidth) return false;
      const ratio = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
      const dw = img.naturalWidth * ratio, dh = img.naturalHeight * ratio;
      ctx.save();
      ctx.translate(cx, cy);
      if (rot) ctx.rotate(rot);
      ctx.scale(sx, sy);
      ctx.drawImage(img, -dw * 0.5, bottomAnchor ? -dh : -dh * 0.5, dw, dh);
      ctx.restore();
      return true;
    }

    ensureDOM() {
      if (document.getElementById('sp-poke-modal')) return;
      const wrap = document.createElement('div');
      wrap.innerHTML = `
        <style>
          #sp-poke-modal {
            position: fixed; inset: 0; z-index: 100040;
            background: rgba(6, 12, 26, 0.88);
            display: none; align-items: center; justify-content: center; padding: 14px;
            font-family: 'Nunito', -apple-system, sans-serif; color: #f8fafc;
            -webkit-tap-highlight-color: transparent;
          }
          .sp-poke-card {
            background: linear-gradient(165deg, rgba(22, 34, 62, 0.99), rgba(11, 18, 34, 0.99));
            border: 2px solid rgba(250, 204, 21, 0.65);
            border-radius: 22px; max-width: 580px; width: 100%; max-height: 92vh; overflow-y: auto;
            padding: 18px 20px; box-shadow: 0 28px 75px rgba(0,0,0,0.82); text-align: center;
          }
          .sp-poke-opt {
            display: block; width: 100%; text-align: left; padding: 12px 15px; margin: 8px 0;
            border-radius: 13px; border: 1.5px solid rgba(255,255,255,0.22);
            background: rgba(255,255,255,0.08); color: #f8fafc;
            font-weight: 800; font-size: 0.96rem; cursor: pointer;
          }
          .sp-poke-opt:hover { border-color: #fde047; background: rgba(250,204,21,0.18); }
          .sp-poke-btn {
            background: linear-gradient(135deg, #f59e0b, #ea580c);
            border: 1.5px solid #fef08a; color: #fff; font-weight: 900; font-size: 0.9rem;
            border-radius: 12px; padding: 9px 16px; cursor: pointer;
          }
          .sp-poke-btn.sec {
            background: rgba(255,255,255,0.1); border-color: rgba(255,255,255,0.28); color: #e2e8f0;
          }
          .sp-dex-grid {
            display: grid; grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));
            gap: 10px; margin-top: 12px; text-align: center;
          }
          .sp-dex-tile {
            background: rgba(255,255,255,0.06); border: 1.5px solid rgba(255,255,255,0.16);
            border-radius: 16px; padding: 10px 8px;
          }
          .sp-dex-tile.caught { border-color: rgba(74,222,128,0.65); background: rgba(16,185,129,0.14); }
          .sp-dex-tile.active { border-color: #fde047; box-shadow: 0 0 18px rgba(250,204,21,0.32); }
          @keyframes spBallWiggle {
            0%, 100% { transform: rotate(0deg) scale(1); }
            20% { transform: rotate(-22deg) scale(1.06); }
            45% { transform: rotate(22deg) scale(1.06); }
            70% { transform: rotate(-14deg) scale(1.02); }
          }
          .sp-ball-wiggle { animation: spBallWiggle 0.65s ease-in-out infinite; }
          #sp-poke-banner {
            position: fixed; left: 50%; top: 58px; transform: translateX(-50%);
            z-index: 100018; display: none; align-items: center; gap: 10px;
            background: linear-gradient(135deg, rgba(15,23,42,0.92), rgba(30,41,59,0.92));
            border: 1.5px solid rgba(250,204,21,0.75); border-radius: 999px;
            padding: 6px 14px; color: #fef9c3; font-family: 'Nunito', sans-serif;
            font-weight: 900; font-size: 0.84rem; box-shadow: 0 10px 28px rgba(0,0,0,0.45);
          }
        </style>
        <div id="sp-poke-banner">
          <span id="sp-poke-banner-txt">Поке-Арена</span>
          <button class="sp-poke-btn sec" style="padding:3px 9px; font-size:0.74rem;" onclick="window.SPIRIT_POKEMON.openPokedex()">Покедекс</button>
        </div>
        <div id="sp-poke-modal">
          <div class="sp-poke-card">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px;">
              <div id="sp-poke-title" style="font-weight:900; font-size:1.05rem; color:#fde047; text-align:left;">Світ Покемонів</div>
              <button class="sp-poke-btn sec" style="padding:4px 10px;" onclick="window.SPIRIT_POKEMON.closeModal()">&times;</button>
            </div>
            <div id="sp-poke-body"></div>
          </div>
        </div>
      `;
      document.body.appendChild(wrap);
    }

    closeModal() {
      const m = document.getElementById('sp-poke-modal');
      if (m) m.style.display = 'none';
      this.isModalOpen = false;
    }

    initForRoom(roomId) {
      this.activeRace = null;
      this.boostTimer = 0;
      this.bossFireballs = [];
      this.bossStar = null;
      this.bossBeamTimer = 0;
      this.updateBanner();

      if (window.roblox3D) {
        this.partner.x = Math.max(120, window.roblox3D.player.x - 190);
        this.partner.y = window.roblox3D.player.y;
      }

      if (!this.isPokeRoom(roomId)) {
        this.wildList = [];
        this.floatingPlats = [];
        this.arcCoins = [];
        this.energyBalls = [];
        this.boss = null;
        return;
      }

      // Відмічаємо відкриту таємну кімнату (+бонус за перше відкриття!)
      if (window.POKE_SECRET_ROOMS[roomId] && !this.state.visitedRooms[roomId]) {
        this.state.visitedRooms[roomId] = true;
        this.saveState();
        if (window.roblox3D) {
          window.roblox3D.awardCoins(30);
          window.roblox3D.awardXP(30);
          const count = Object.keys(this.state.visitedRooms).length;
          window.roblox3D.showToast(`Знайдено таємну кімнату (${count}/6)! +30 монет!`);
        }
      }

      // Дикі покемони саме для ЦІЄЇ кімнати (або головного світу)
      this.wildList = POKE_SPECIES.filter(s => s.room === roomId).map((s, idx) => Object.assign({
        vx: (idx % 2 === 0 ? 64 : -64),
        hopPhase: idx * 1.1,
        baseY: s.y,
        facing: idx % 2 === 0 ? 1 : -1
      }, s));

      if (roomId !== 'mega_pokemon') {
        // Усередині 6 таємних кімнат: затишне дослідження, сходи, рідкісний покемон + одна хмарка-підйомник!
        this.floatingPlats = [
          { id: 'pr_lift_' + roomId, baseX: 780, baseY: 910, x: 780, y: 910, w: 205, ampX: 35, ampY: 120, spd: 1.15, phase: 0, dipY: 0, dipV: 0, hadPlayer: false }
        ];
        this.arcCoins = [];
        this.energyBalls = [];
        this.boss = null;
        return;
      }

      // БАГАТОРІВНЕВІ ХМАРНІ ПЛАТФОРМИ І ВЕРТИКАЛЬНІ ЛІФТИ ПО ВСЬОМУ СВІТУ ПОКЕМОНІВ!
      this.floatingPlats = [
        // Зона 1: вертикальний ліфт на верхні балки Лабораторії до Піка-Іскри!
        { id: 'pkfp_z1', baseX: 1410, baseY: 880, x: 1410, y: 880, w: 215, ampX: 28, ampY: 145, spd: 1.25, phase: 0, dipY: 0, dipV: 0, hadPlayer: false },
        // Зона 2: вертикальний ліфт із 2-го поверху Будиночка на 3-й поверх крони дерева!
        { id: 'pkfp_z2_up', baseX: 2400 + 1390, baseY: 540, x: 2400 + 1390, y: 540, w: 205, ampX: 40, ampY: 135, spd: 1.3, phase: 0.7, dipY: 0, dipV: 0, hadPlayer: false },
        // Зона 2: горизонтальна лісова хмарка
        { id: 'pkfp_z2_m', baseX: 3980, baseY: 855, x: 3980, y: 855, w: 225, ampX: 125, ampY: 18, spd: 1.35, phase: 0, dipY: 0, dipV: 0, hadPlayer: false },
        // Зона 3: вертикальний ліфт до високого Кришталевого Виступу (Сквірт-Хвилька!)
        { id: 'pkfp_z3_up', baseX: 4800 + 1780, baseY: 910, x: 4800 + 1780, y: 910, w: 215, ampX: 30, ampY: 155, spd: 1.2, phase: 1.2, dipY: 0, dipV: 0, hadPlayer: false },
        // Зона 4: висока хмарка над Сонячною Ареною між трибунами!
        { id: 'pkfp_z4_sky', baseX: 7200 + 1200, baseY: 645, x: 7200 + 1200, y: 645, w: 240, ampX: 220, ampY: 20, spd: 1.25, phase: 0.4, dipY: 0, dipV: 0, hadPlayer: false },
        // Зона 5: вертикальний ліфт на 3-й поверх над куполом Поке-Центру!
        { id: 'pkfp_z5_up', baseX: 9600 + 960, baseY: 525, x: 9600 + 960, y: 525, w: 205, ampX: 30, ampY: 130, spd: 1.2, phase: 1.5, dipY: 0, dipV: 0, hadPlayer: false },
        // Зона 6: вертикальний Небесний Ліфт Поке-Гіму (з 2-го поверху аж на 3-й поверх до Джіглі-Нотки й Скарбу!)
        { id: 'pkfp_z6_tower', baseX: 12000 + 1640, baseY: 695, x: 12000 + 1640, y: 695, w: 220, ampX: 26, ampY: 220, spd: 1.15, phase: 0.9, dipY: 0, dipV: 0, hadPlayer: false }
      ];

      this.arcCoins = [];
      this.floatingPlats.forEach(fp => {
        for (let k = -2; k <= 2; k++) {
          this.arcCoins.push({ x: fp.baseX + k * 54, y: fp.baseY - 76 - (2 - Math.abs(k)) * 18, collected: false });
        }
      });

      this.energyBalls = [
        { id: 'pkeb_1', minX: 3100, maxX: 4380, x: 3650, y: 1102, vx: 195, vy: 0, r: 28, rot: 0, sx: 1, sy: 1, hitCd: 0, jumpRewardCd: 0 },
        { id: 'pkeb_2', minX: 5720, maxX: 6880, x: 6300, y: 1102, vx: -205, vy: 0, r: 28, rot: 0, sx: 1, sy: 1, hitCd: 0, jumpRewardCd: 0 },
        { id: 'pkeb_3', minX: 10200, maxX: 11260, x: 10700, y: 1102, vx: 195, vy: 0, r: 28, rot: 0, sx: 1, sy: 1, hitCd: 0, jumpRewardCd: 0 }
      ];

      this.boss = {
        x: 8540, y: 865, baseY: 860, minX: 8140, maxX: 8920,
        vx: -165, hp: 3, maxHp: 3,
        state: this.state.bossDefeated ? 'friendly' : 'idle',
        hurtTimer: 0, orbCd: 2.1, starCd: 2.6,
        speech: this.state.bossDefeated ? 'Привіт, Чемпіонко Поке-Арени!' : 'Р-р-р! Я Мега-Вогнекрил! Перевір свою сміливість на Арені!',
        speechTimer: 4.5
      };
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
        t.textContent = `Поке-Забіг: ${this.activeRace.score}/${this.activeRace.goal} зірок • ${Math.ceil(this.activeRace.timeLeft)}с`;
      } else if (this.boss && this.boss.state === 'active') {
        b.style.display = 'flex';
        t.textContent = `Бос Арени «Мега-Вогнекрил» • Сердечка: ${this.boss.hp}/${this.boss.maxHp} • Лови Золоту Зірку!`;
      } else {
        b.style.display = 'none';
      }
    }

    // ------------------------------------------------------------------------
    // ВІКНО ПРИХОВАНОГО АКТИВНОГО ПРЕДМЕТА З МАЛЮНКУ (0 ПІДСВІТКИ!)
    // ------------------------------------------------------------------------
    openHiddenObjectModal(obj) {
      const game = window.roblox3D;
      if (!game) return;
      if (this.state.solvedObjects[obj.id]) {
        game.showToast(`${obj.title} — вже досліджено!`);
        if (window.soundFX && window.soundFX.playSparkle) window.soundFX.playSparkle();
        return;
      }
      if (window.SPIRIT_GUARD && window.SPIRIT_GUARD.isBlocked('poke_obj_' + obj.id)) {
        window.SPIRIT_GUARD.showCooldownModal('poke_obj_' + obj.id, obj.title);
        return;
      }

      const m = document.getElementById('sp-poke-modal');
      const title = document.getElementById('sp-poke-title');
      const body = document.getElementById('sp-poke-body');
      if (!m || !body) return;
      this.isModalOpen = true;
      m.style.display = 'flex';
      title.textContent = `Таємна знахідка: ${obj.title}`;

      const voiceBtn = window.roblox3D.makePaidVoiceButtonHTML(obj.q, 'uk-UA');
      body.innerHTML = `
        <div style="margin-bottom:10px;">${voiceBtn}</div>
        <div style="font-weight:800; font-size:1rem; color:#f8fafc; margin-bottom:12px;">${obj.q}</div>
        <div id="sp-poke-opts">
          ${obj.options.map((opt, idx) => `<button class="sp-poke-opt" data-idx="${idx}">${opt}</button>`).join('')}
        </div>
      `;
      body.querySelectorAll('.sp-poke-opt').forEach(btn => {
        btn.onclick = () => {
          const idx = Number(btn.getAttribute('data-idx'));
          if (idx === obj.correct) {
            this.state.solvedObjects[obj.id] = true;
            this.saveState();
            this.closeModal();
            game.awardCoins(obj.reward || 25);
            game.awardXP(25);
            game.spawnSparkleBurst(game.player.x, game.player.y - 90, '#fde047', 22);
            game.showToast(`Знайдено секрет «${obj.title}»! +${obj.reward || 25} монет!`);
            if (window.SPIRIT_REWARDS) window.SPIRIT_REWARDS.recordLearning('Світ Покемонів', `Розгадала секрет: ${obj.title}!`);
            if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
          } else {
            if (window.SPIRIT_GUARD) window.SPIRIT_GUARD.recordWrong('poke_obj_' + obj.id);
            if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
            this.closeModal();
            if (window.SPIRIT_GUARD) window.SPIRIT_GUARD.showCooldownModal('poke_obj_' + obj.id, obj.title);
          }
        };
      });
    }

    // ------------------------------------------------------------------------
    // ЛОВЛЯ ПОКЕМОНА + АНІМАЦІЯ ПОКЕБОЛУ + ПОКЕДЕКС (12 ПОКЕМОНІВ!)
    // ------------------------------------------------------------------------
    openCatchModal(species) {
      if (!species || !window.roblox3D) return;
      if (this.state.caught.includes(species.id)) { this.openPokedex(); return; }
      if (window.SPIRIT_GUARD && window.SPIRIT_GUARD.isBlocked('poke_catch_' + species.id)) {
        window.SPIRIT_GUARD.showCooldownModal('poke_catch_' + species.id, `Ловля: ${species.name}`);
        return;
      }

      const m = document.getElementById('sp-poke-modal');
      const title = document.getElementById('sp-poke-title');
      const body = document.getElementById('sp-poke-body');
      if (!m || !body) return;
      this.isModalOpen = true;
      m.style.display = 'flex';
      title.textContent = `Дикий Покемон: ${species.name} (${species.element})`;

      const voiceBtn = window.roblox3D.makePaidVoiceButtonHTML(`${species.name}. ${species.q}`, 'uk-UA');
      body.innerHTML = `
        <div style="display:flex; flex-direction:column; align-items:center; gap:8px; margin-bottom:12px;">
          <img src="${species.img}?v=${VER}" style="width:136px; height:136px; object-fit:contain; filter:drop-shadow(0 10px 18px rgba(0,0,0,0.45));" alt="">
          <div style="font-size:0.84rem; color:#cbd5e1; max-width:440px;">${species.fact}</div>
          <div style="margin-top:4px;">${voiceBtn}</div>
        </div>
        <div style="font-weight:800; font-size:0.98rem; color:#f8fafc; margin-bottom:10px;">${species.q}</div>
        <div id="sp-poke-opts">
          ${species.options.map((opt, idx) => `<button class="sp-poke-opt" data-idx="${idx}">${opt}</button>`).join('')}
        </div>
      `;

      body.querySelectorAll('.sp-poke-opt').forEach(btn => {
        btn.onclick = () => {
          const idx = Number(btn.getAttribute('data-idx'));
          if (idx === species.correct) {
            if (window.soundFX && window.soundFX.playWhoosh) window.soundFX.playWhoosh();
            body.innerHTML = `
              <div style="padding:20px 10px;">
                <img src="assets/pokemon/pokeball.png?v=${VER}" class="sp-ball-wiggle" style="width:108px; height:108px; object-fit:contain; margin:0 auto 14px; display:block;" alt="">
                <div style="font-weight:900; font-size:1.1rem; color:#fde047;">Кидаємо Покебол...</div>
                <div style="font-size:0.86rem; color:#cbd5e1; margin-top:4px;">Раз... Два... Три...</div>
              </div>
            `;
            setTimeout(() => {
              if (!this.state.caught.includes(species.id)) this.state.caught.push(species.id);
              if (!this.state.activePartner) this.state.activePartner = species.id;
              this.saveState();
              if (window.roblox3D) {
                window.roblox3D.awardCoins(45);
                window.roblox3D.awardXP(50);
                window.roblox3D.spawnCoinFountain(window.roblox3D.player.x, window.roblox3D.player.y - 120, 8);
              }
              if (window.SPIRIT_REWARDS) window.SPIRIT_REWARDS.recordLearning('Світ Покемонів', `Зловила покемона ${species.name}!`);
              if (window.confetti) window.confetti({ particleCount: 95, spread: 75 });
              if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
              body.innerHTML = `
                <div style="padding:12px 6px;">
                  <img src="${species.img}?v=${VER}" style="width:130px; height:130px; object-fit:contain; margin:0 auto 10px; display:block;" alt="">
                  <div style="font-weight:900; font-size:1.18rem; color:#4ade80;">Ура! ${species.name} спійманий!</div>
                  <div style="font-size:0.88rem; color:#e2e8f0; margin:8px 0 14px;">+45 монет і +1 Зірка Знань! Тепер ти можеш узяти його з собою як друга у Покедексі!</div>
                  <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
                    <button class="sp-poke-btn" onclick="window.SPIRIT_POKEMON.setPartner('${species.id}'); window.SPIRIT_POKEMON.closeModal();">Взяти супутником!</button>
                    <button class="sp-poke-btn sec" onclick="window.SPIRIT_POKEMON.openPokedex()">Покедекс (${this.state.caught.length}/${POKE_SPECIES.length})</button>
                  </div>
                </div>
              `;
            }, 1350);
          } else {
            if (window.SPIRIT_GUARD) window.SPIRIT_GUARD.recordWrong('poke_catch_' + species.id);
            if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
            this.closeModal();
            if (window.SPIRIT_GUARD) window.SPIRIT_GUARD.showCooldownModal('poke_catch_' + species.id, `Ловля: ${species.name}`);
          }
        };
      });
    }

    setPartner(id) {
      if (!this.state.caught.includes(id)) return;
      this.state.activePartner = id;
      this.saveState();
      const sp = POKE_SPECIES.find(s => s.id === id);
      if (window.roblox3D && sp) window.roblox3D.showToast(`Твій активний Покемон-супутник: ${sp.name}!`);
    }

    openPokedex() {
      const m = document.getElementById('sp-poke-modal');
      const title = document.getElementById('sp-poke-title');
      const body = document.getElementById('sp-poke-body');
      if (!m || !body) return;
      this.isModalOpen = true;
      m.style.display = 'flex';
      const roomsFound = Object.keys(this.state.visitedRooms || {}).length;
      const objFound = Object.keys(this.state.solvedObjects || {}).length;
      title.textContent = `Покедекс Даніки (${this.state.caught.length}/${POKE_SPECIES.length})`;
      body.innerHTML = `
        <div style="font-size:0.82rem; color:#cbd5e1; margin-bottom:10px;">
          Таємних кімнат знайдено: <b style="color:#fde047;">${roomsFound}/6</b> •
          Схованих секретів: <b style="color:#7dd3fc;">${objFound}/${HIDDEN_OBJECTS.length}</b>
        </div>
        <div class="sp-dex-grid">
          ${POKE_SPECIES.map(s => {
            const got = this.state.caught.includes(s.id);
            const act = this.state.activePartner === s.id;
            const locHint = s.room === 'mega_pokemon' ? 'Поке-Долина' : 'У таємній кімнаті';
            return `
              <div class="sp-dex-tile ${got ? 'caught' : ''} ${act ? 'active' : ''}">
                <img src="${s.img}?v=${VER}" style="width:76px; height:76px; object-fit:contain; ${got ? '' : 'filter:brightness(0.18) opacity(0.55);'}" alt="">
                <div style="font-weight:900; font-size:0.86rem; color:${got ? '#f8fafc' : '#94a3b8'}; margin-top:3px;">${got ? s.name : '???'}</div>
                <div style="font-size:0.72rem; color:${s.color};">${got ? s.element : locHint}</div>
                ${got ? `<button class="sp-poke-btn ${act ? '' : 'sec'}" style="margin-top:6px; padding:4px 9px; font-size:0.72rem;" onclick="window.SPIRIT_POKEMON.setPartner('${s.id}'); window.SPIRIT_POKEMON.openPokedex();">${act ? 'Поруч!' : 'Обрати'}</button>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    // ------------------------------------------------------------------------
    // ПОКЕ-ЗАБІГ ЗА ЗІРКАМИ (42с) ТА БОС АРЕНИ «МЕГА-ВОГНЕКРИЛ»
    // ------------------------------------------------------------------------
    startRace() {
      const game = window.roblox3D;
      if (!game) return;
      const rings = [];
      for (let i = 0; i < 10; i++) {
        rings.push({ x: 2760 + i * 330, y: (i % 2 === 0) ? 1020 : 880, got: false });
      }
      this.activeRace = { timeLeft: 42, score: 0, goal: 10, rings };
      this.updateBanner();
      game.showToast('ПОКЕ-ЗАБІГ! Збери 10 золотих зірок за 42 секунди!');
      if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
    }

    startBossBattle() {
      if (!this.boss || !window.roblox3D) return;
      this.boss.state = 'active';
      this.boss.hp = this.boss.maxHp;
      this.boss.orbCd = 1.6;
      this.boss.starCd = 2.1;
      this.boss.speech = 'Вперед на бій чемпіонів! Перестрибуй вогники й лови Золоту Зірку!';
      this.boss.speechTimer = 4.5;
      this.bossFireballs = [];
      this.bossStar = null;
      this.updateBanner();
      window.roblox3D.triggerShake(7, 0.25);
      window.roblox3D.showToast('БІЙ З БОСОМ АРЕНИ «МЕГА-ВОГНЕКРИЛ»! Лови Золоту Зірку!');
      if (window.soundFX && window.soundFX.playWhoosh) window.soundFX.playWhoosh();
    }

    openBossQuestion() {
      const qObj = ARENA_BOSS_QUESTIONS[this.bossQIdx % ARENA_BOSS_QUESTIONS.length];
      this.bossQIdx++;
      const m = document.getElementById('sp-poke-modal');
      const title = document.getElementById('sp-poke-title');
      const body = document.getElementById('sp-poke-body');
      if (!m || !body) return;
      this.isModalOpen = true;
      m.style.display = 'flex';
      title.textContent = `Атака Зіркою по Мега-Вогнекрилу! (Залишилось: ${this.boss.hp})`;
      const voiceBtn = window.roblox3D ? window.roblox3D.makePaidVoiceButtonHTML(qObj.q, 'uk-UA') : '';
      body.innerHTML = `
        <div style="margin-bottom:8px;">${voiceBtn}</div>
        <div style="font-weight:800; font-size:1.02rem; margin-bottom:12px;">${qObj.q}</div>
        ${qObj.options.map((opt, idx) => `<button class="sp-poke-opt" data-idx="${idx}">${opt}</button>`).join('')}
      `;
      body.querySelectorAll('.sp-poke-opt').forEach(btn => {
        btn.onclick = () => {
          const idx = Number(btn.getAttribute('data-idx'));
          this.closeModal();
          if (idx === qObj.correct) {
            this.damageBoss();
          } else if (window.roblox3D) {
            window.roblox3D.showToast('Майже! Лови наступну Золоту Зірку та спробуй ще!');
            if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
          }
        };
      });
    }

    damageBoss() {
      const game = window.roblox3D;
      if (!this.boss || !game) return;
      this.boss.hp = Math.max(0, this.boss.hp - 1);
      this.boss.hurtTimer = 0.85;
      this.bossBeamTimer = 0.65;
      this.bossFireballs = [];
      game.triggerShake(11, 0.3);
      game.spawnSparkleBurst(this.boss.x, this.boss.y, '#fde047', 30);
      game.addFloatingText(this.boss.x, this.boss.y - 120, 'СУПЕР-УДАР ЗНАНЬ!', '#4ade80');
      if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();

      if (this.boss.hp <= 0) {
        this.boss.state = 'friendly';
        this.boss.speech = 'Ти перемогла мене чесно! Тримай Золоту Медаль Арени!';
        this.boss.speechTimer = 6.5;
        this.state.bossDefeated = true;
        this.saveState();
        game.awardCoins(120);
        game.awardXP(110);
        game.spawnCoinFountain(this.boss.x, this.boss.y - 60, 14);
        game.showToast('ПЕРЕМОГА НА ПОКЕ-АРЕНІ! +120 монет і +1 Зірка Знань!');
        if (window.SPIRIT_REWARDS) window.SPIRIT_REWARDS.recordLearning('Поке-Арена', 'Перемогла Боса Мега-Вогнекрила!');
        if (window.confetti) window.confetti({ particleCount: 150, spread: 100 });
      } else {
        this.boss.speech = 'Ого, яка ти розумна! Лови ще одну Золоту Зірку!';
        this.boss.speechTimer = 3.2;
      }
      this.updateBanner();
    }

    // ------------------------------------------------------------------------
    // КЛІКИ ПО ПОКЕМОНАХ, ТАЄМНИХ ДВЕРЯХ, ПРИХОВАНИХ ОБ’ЄКТАХ ТА БОСУ
    // ------------------------------------------------------------------------
    handlePointerClick(wx, wy) {
      const game = window.roblox3D;
      if (!game) return false;
      const room = game.currentRoom;

      // 1. Клік по своєму Покемону-супутнику у будь-якій локації відкриває Покедекс!
      if (this.state.activePartner && Math.hypot(wx - this.partner.x, wy - (this.partner.y - 52)) < 68) {
        this.openPokedex();
        return true;
      }

      if (!this.isPokeRoom(room)) return false;

      // 2. Клік по дикому покемону (у долині або у таємній кімнаті!) -> Ловля!
      for (const w of this.wildList) {
        if (this.state.caught.includes(w.id)) continue;
        if (Math.hypot(wx - w.x, wy - (w.y - 52)) < 88) {
          this.openCatchModal(w);
          return true;
        }
      }

      // 3. Клік по ПРИХОВАНИХ НАМАЛЬОВАНИХ ДВЕРЯХ / АРКАХ (0 підсвіток!)
      for (const hp of HIDDEN_PORTALS) {
        if (hp.fromRoom !== room) continue;
        if (wx >= hp.x1 && wx <= hp.x2 && wy >= hp.y1 && wy <= hp.y2) {
          const cx = (hp.x1 + hp.x2) * 0.5;
          const cy = (hp.y1 + hp.y2) * 0.5;
          if (hp.needElevationY && game.player.y > hp.needElevationY) {
            game.showToast('Піднімися вище, щоб дістатися до цих дверей!');
            game.spawnSparkleBurst(wx, wy, '#7dd3fc', 10);
            if (window.soundFX && window.soundFX.playClick) window.soundFX.playClick();
            return true;
          }
          if (Math.hypot(game.player.x - cx, game.player.y - Math.max(cy, hp.y2 - 40)) > 520) {
            game.player.navTarget = { x: cx, y: hp.y2 };
            game.showToast('Підійди ближче до цих дверей!');
            return true;
          }
          game.spawnSparkleBurst(wx, wy, '#fde047', 18);
          if (hp.action === 'pokecenter_heal') {
            if (window.soundFX && window.soundFX.playVictory) window.soundFX.playVictory();
            game.showToast(hp.toast);
            this.openPokedex();
            return true;
          }
          if (hp.toast) game.showToast(hp.toast);
          game.switchRoom(hp.targetRoom, hp.targetX, hp.targetY, false);
          return true;
        }
      }

      // 4. Клік по ПРИХОВАНИХ АКТИВНИХ ПРЕДМЕТАХ, інтегрованих у малюнок фону!
      for (const ho of HIDDEN_OBJECTS) {
        if (ho.room !== room) continue;
        if (wx >= ho.x1 && wx <= ho.x2 && wy >= ho.y1 && wy <= ho.y2) {
          game.spawnSparkleBurst(wx, wy, '#fde047', 16);
          this.openHiddenObjectModal(ho);
          return true;
        }
      }

      if (room !== 'mega_pokemon') return false;

      // 5. Прапорець Поке-Забігу та Бос Арени
      if (Math.hypot(wx - this.raceGate.x, wy - (this.raceGate.y - 80)) < 90) {
        this.startRace();
        return true;
      }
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
          this.partner.x += Math.sign(dx) * Math.min(Math.abs(dx), 340 * dt);
          this.partner.facing = dx > 0 ? 1 : -1;
          this.partner.hopPhase += dt * 9.5;
        } else {
          this.partner.hopPhase = 0;
        }
        this.partner.y += (ty - this.partner.y) * Math.min(1, 9 * dt);
      }

      if (!this.isPokeRoom(game.currentRoom)) return;
      const t = performance.now() * 0.001;
      if (this.bossBeamTimer > 0) this.bossBeamTimer = Math.max(0, this.bossBeamTimer - dt);

      // 1. Дикі покемони (у долині та в таємних кімнатах)
      this.wildList.forEach(w => {
        if (this.state.caught.includes(w.id)) return;
        w.x += w.vx * dt;
        w.hopPhase += dt * 7.2;
        if (w.x < w.minX) { w.x = w.minX; w.vx = Math.abs(w.vx); w.facing = 1; }
        if (w.x > w.maxX) { w.x = w.maxX; w.vx = -Math.abs(w.vx); w.facing = -1; }
      });

      // 2. Вертикальні та горизонтальні хмарні ліфти-платформи (м’яке пружинне прогинання!)
      this.floatingPlats.forEach(fp => {
        const oldX = fp.x;
        fp.x = fp.baseX + Math.sin(t * fp.spd + fp.phase) * fp.ampX;
        fp.y = fp.baseY + Math.cos(t * fp.spd + fp.phase) * fp.ampY;
        fp.dipV += (-140 * fp.dipY - 14 * fp.dipV) * dt;
        fp.dipY += fp.dipV * dt;
        const onThis = p.onGround && Math.abs(p.y - (fp.y + fp.dipY)) < 28 && p.x >= fp.x - fp.w * 0.54 && p.x <= fp.x + fp.w * 0.54;
        if (onThis) {
          if (!fp.hadPlayer) { fp.dipV = 150; game.spawnSparkleBurst(p.x, fp.y + 12, '#fef9c3', 8); }
          p.x += (fp.x - oldX);
          p.y = fp.y + fp.dipY;
        }
        fp.hadPlayer = onThis;
      });

      if (game.currentRoom !== 'mega_pokemon') return;

      this.arcCoins.forEach(c => {
        if (!c.collected && Math.hypot(c.x - p.x, c.y - (p.y - 95)) < 85) {
          c.collected = true; game.collectCoinWithCombo(c.x, c.y, 5);
        }
      });

      // 3. Стрибучі Поке-кулі
      this.energyBalls.forEach(db => {
        if (db.hitCd > 0) db.hitCd = Math.max(0, db.hitCd - dt);
        if (db.jumpRewardCd > 0) db.jumpRewardCd = Math.max(0, db.jumpRewardCd - dt);
        db.x += db.vx * dt; db.vy += 1200 * dt; db.y += db.vy * dt;
        db.rot += (db.vx * dt) / db.r;
        db.sx += (1 - db.sx) * Math.min(1, dt * 11);
        db.sy += (1 - db.sy) * Math.min(1, dt * 11);
        if (db.y >= 1102) { db.y = 1102; db.vy = -440; db.sx = 1.24; db.sy = 0.78; }
        if (db.x < db.minX) { db.x = db.minX; db.vx = Math.abs(db.vx); }
        if (db.x > db.maxX) { db.x = db.maxX; db.vx = -Math.abs(db.vx); }
        if (Math.abs(p.x - db.x) < 52 && !p.onGround && p.y < db.y - 34 && db.jumpRewardCd <= 0) {
          db.jumpRewardCd = 2.8; game.collectCoinWithCombo(p.x, p.y - 30, 5, 'Класний стрибок! +5');
        } else if (Math.hypot(p.x - db.x, (p.y - 55) - db.y) < 50 && db.hitCd <= 0 && game.hurtCooldown <= 0) {
          db.hitCd = 1.6; game.hurtCooldown = 1.1; p.vy = -510; p.onGround = false;
          game.triggerShake(6, 0.16);
          game.addFloatingText(p.x, p.y - 150, 'Перестрибуй Поке-кулю!', '#fdba74');
          if (window.soundFX && window.soundFX.playPop) window.soundFX.playPop();
        }
      });

      // 4. Поке-Забіг за Зірками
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

      // 5. Бос Поке-Арени «Мега-Вогнекрил»
      if (this.boss) {
        const b = this.boss;
        if (b.speechTimer > 0) b.speechTimer = Math.max(0, b.speechTimer - dt);
        if (b.hurtTimer > 0) b.hurtTimer = Math.max(0, b.hurtTimer - dt);
        b.y = b.baseY + Math.sin(t * 2.6) * 24;
        if (b.state === 'idle' && Math.abs(p.x - b.x) < 420 && Math.abs(p.y - 1135) < 180) this.startBossBattle();

        if (b.state === 'active') {
          const spd = b.hp === 1 ? 235 : (b.hp === 2 ? 195 : 160);
          b.x += Math.sign(b.vx) * spd * dt;
          if (b.x < b.minX) { b.x = b.minX; b.vx = 1; }
          if (b.x > b.maxX) { b.x = b.maxX; b.vx = -1; }
          b.orbCd -= dt;
          if (b.orbCd <= 0 && b.hurtTimer <= 0) {
            b.orbCd = b.hp === 1 ? 1.95 : 2.45;
            const dir = p.x < b.x ? -1 : 1;
            this.bossFireballs.push({ x: b.x + dir * 50, y: b.y + 20, vx: dir * 265, vy: -240, sx: 1, sy: 1, life: 4.5 });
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
          if (p.x < 7350 || p.x > 9550) { b.state = 'idle'; this.bossFireballs = []; this.bossStar = null; this.updateBanner(); }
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

      // Обраний Покемон-супутник поруч із Данікою та Бруно у БУДЬ-ЯКІЙ локації!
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

      if (!this.isPokeRoom(game.currentRoom)) return;
      const arcSp = (window.SPIRIT_ARCADE && window.SPIRIT_ARCADE.sprites) || {};

      // 1. Хмарні платформи та вертикальні ліфти (і в долині, і в таємних кімнатах!)
      this.floatingPlats.forEach(fp => {
        if (fp.x < camX - 260 || fp.x > camX + viewW + 260) return;
        this.drawFit(ctx, arcSp.platform, fp.x, fp.y + (fp.dipY || 0) + 24, fp.w + 24, 112, 0, 1, 1, false);
      });

      // 2. Дикі покемони (у долині та в таємних кімнатах!)
      this.wildList.forEach(w => {
        if (this.state.caught.includes(w.id)) return;
        if (w.x < camX - 160 || w.x > camX + viewW + 160) return;
        const hop = Math.abs(Math.sin(w.hopPhase)) * 20;
        const sqX = hop < 4 ? 1.09 : 0.96;
        const sqY = hop < 4 ? 0.91 : 1.04;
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

      if (game.currentRoom !== 'mega_pokemon') return;

      // 3. Золоті монети на дугах платформ
      this.arcCoins.forEach((c, idx) => {
        if (c.collected || c.x < camX - 100 || c.x > camX + viewW + 100) return;
        ctx.save();
        ctx.translate(c.x, c.y + Math.sin(t * 2 + idx) * 5);
        ctx.scale(0.74 + 0.26 * Math.abs(Math.cos(t * 1.5 + idx)), 1);
        ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fillStyle = '#fde047'; ctx.fill();
        ctx.lineWidth = 2.2; ctx.strokeStyle = '#b45309'; ctx.stroke();
        ctx.restore();
      });

      // 4. Прапорець Поке-Забігу + Зірки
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

      // 5. Громовий Камінь Еволюції у Кришталевій Печері
      if (!game.progress.foundSecrets['pk_sec_stone'] && 6430 > camX - 140 && 6430 < camX + viewW + 140) {
        const sy = 1030 + Math.sin(t * 2.5) * 9;
        this.drawFit(ctx, this.sprites.thunderstone, 6430, sy, 86, 86, 0, 1, 1, false);
      }

      // 6. Стрибучі Поке-кулі
      this.energyBalls.forEach(db => {
        if (db.x < camX - 120 || db.x > camX + viewW + 120) return;
        const shSc = Math.max(0.42, 1 - Math.max(0, 1102 - db.y) / 260);
        ctx.save();
        ctx.beginPath(); ctx.ellipse(db.x, 1134, db.r * 0.95 * shSc, 8 * shSc, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(15,23,42,${(0.28 * shSc).toFixed(2)})`; ctx.fill();
        ctx.restore();
        this.drawFit(ctx, this.sprites.pokeball || arcSp.dodgeball, db.x, db.y, db.r * 2.15, db.r * 2.15, db.rot, db.sx, db.sy, false);
      });

      // 7. БОС ПОКЕ-АРЕНИ: МЕГА-ВОГНЕКРИЛ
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
