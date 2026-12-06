// Режим работы с сервером: "auto" (пробует API и бесшовно переходит в локальный режим), true или false
const USE_BACKEND = "auto";
const API_URL = "http://127.0.0.1:8000";

// Данные для входа в админку (Ctrl + B)
const ADMIN_LOGIN = "Admin";
const ADMIN_PASSWORD = "vhyt57FG";

// Промокоды для корзины
const PROMO_CODES = {
  "READ2026": 0.15,
  "START10": 0.10,
  "LIBRARY20": 0.20
};

const EXTRA_BOOKS = [
  // --- КЛАССИЧЕСКИЕ КНИГИ ---
  { id_books: 101, name: "Мастер и Маргарита", aftors: ["Михаил Булгаков"], dgarnu: ["Классика", "Фантастика"], data: "1967", price: 690, color: "#3b82f6", type: "Книга", rating: 4.8, artTheme: "cat_moon", description: "Культовый роман о визите дьявола в Москву 1930-х годов, вечной любви и силе творчества." },
  { id_books: 102, name: "1984", aftors: ["Джордж Оруэлл"], dgarnu: ["Антиутопия", "Классика"], data: "1949", price: 580, color: "#ef4444", type: "Книга", rating: 4.9, artTheme: "big_brother", description: "Роман-предупреждение о тоталитарном обществе, Большом Брате и контроле над сознанием." },
  { id_books: 103, name: "Преступление и наказание", aftors: ["Фёдор Достоевский"], dgarnu: ["Классика", "Психология"], data: "1866", price: 620, color: "#8b5cf6", type: "Книга", rating: 4.7, artTheme: "petersburg_lantern", description: "Глубокий психологический триллер о теории Родиона Раскольникова и цене человеческой жизни." },
  { id_books: 104, name: "Дюна", aftors: ["Фрэнк Герберт"], dgarnu: ["Научная фантастика", "Приключения"], data: "1965", price: 950, color: "#d97706", type: "Книга", rating: 4.6, artTheme: "desert_moons", description: "Эпическая сага о пустынной планете Арракис, политических интригах и борьбе за ценнейший ресурс Вселенной." },
  { id_books: 105, name: "Гарри Поттер и философский камень", aftors: ["Дж. К. Роулинг"], dgarnu: ["Фэнтези", "Приключения"], data: "1997", price: 840, color: "#10b981", type: "Книга", rating: 4.9, artTheme: "magic_castle", description: "Первая книга о мальчике-волшебнике, который открывает для себя мир магии в школе Хогвартс." },
  { id_books: 106, name: "Три товарища", aftors: ["Эрих Мария Ремарк"], dgarnu: ["Классика", "Драма"], data: "1936", price: 650, color: "#6366f1", type: "Книга", rating: 4.8, artTheme: "vintage_car", description: "Пронзительная история о настоящей мужской дружбе и любви на фоне послевоенной Германии." },
  { id_books: 107, name: "Ведьмак. Последнее желание", aftors: ["Анджей Сапковский"], dgarnu: ["Фэнтези"], data: "1993", price: 780, color: "#475569", type: "Книга", rating: 4.8, artTheme: "witcher_wolf", description: "Приключения Геральта из Ривии — профессионального охотника на чудовищ в мрачном славянском мире." },
  { id_books: 108, name: "Чистый код", aftors: ["Роберт Мартин"], dgarnu: ["Программирование", "IT"], data: "2008", price: 1450, color: "#0284c7", type: "Книга", rating: 4.5, artTheme: "clean_code", description: "Настольная книга разработчика о том, как писать понятный, поддерживаемый и качественный программный код." },
  { id_books: 109, name: "Маленький принц", aftors: ["Антуан де Сент-Экзюпери"], dgarnu: ["Сказка", "Философия"], data: "1943", price: 490, color: "#eab308", type: "Книга", rating: 5.0, artTheme: "little_prince", description: "Мудрая притча о дружбе, ответственности, любви и умении видеть сердцем." },
  { id_books: 110, name: "Граф Монте-Кристо", aftors: ["Александр Дюма"], dgarnu: ["Приключения", "Классика"], data: "1844", price: 890, color: "#0d9488", type: "Книга", rating: 4.9, artTheme: "chateau_if", description: "Захватывающая история несправедливо осуждённого моряка Эдмона Дантеса и его виртуозной мести." },
  { id_books: 111, name: "Автостопом по галактике", aftors: ["Дуглас Адамс"], dgarnu: ["Фантастика", "Юмор"], data: "1979", price: 610, color: "#ec4899", type: "Книга", rating: 4.7, artTheme: "galaxy_42", description: "Ироничное космическое путешествие последнего выжившего землянина с полотенцем в руках." },
  { id_books: 112, name: "Атомные привычки", aftors: ["Джеймс Клир"], dgarnu: ["Саморазвитие", "Психология"], data: "2018", price: 790, color: "#16a34a", type: "Книга", rating: 4.8, artTheme: "atomic_orbit", description: "Практическое руководство о том, как маленькие ежедневные изменения приводят к большим результатам." },

  // --- АВТОРСКАЯ КНИГА ---
  { id_books: 200, name: "Моя кочалка", aftors: ["Даниил Попов"], dgarnu: ["Современная проза", "Юмор"], data: "2026", price: 999, color: "#f43f5e", type: "Книга", rating: 5.0, artTheme: "iron_gym", description: "Остросюжетный роман о приключениях, неожиданных поворотах судьбы и... кочалке. Премьера 2026 года!" },

  // --- МАНГА ---
  { id_books: 201, name: "Наруто", aftors: ["Масаси Кисимото"], dgarnu: ["Манга", "Сёнэн", "Приключения"], data: "1999", price: 750, color: "#f97316", type: "Манга", rating: 4.8, artTheme: "shinobi_spiral", description: "История о молодом ниндзя Наруто Узумаки, который мечтает стать Хокаге." },
  { id_books: 202, name: "Атака Титанов", aftors: ["Хадзимэ Исаяма"], dgarnu: ["Манга", "Сэйнэн", "Тёмное фэнтези"], data: "2009", price: 890, color: "#78350f", type: "Манга", rating: 4.9, artTheme: "titan_wall", description: "Человечество сражается за выживание против гигантских титанов за стенами." },
  { id_books: 203, name: "Тетрадь смерти", aftors: ["Цугуми Оба"], dgarnu: ["Манга", "Триллер", "Детектив"], data: "2003", price: 820, color: "#1e293b", type: "Манга", rating: 4.9, artTheme: "shinigami_apple", description: "Школьник находит тетрадь, способную убивать людей, и вступает в битву с гением-детективом L." },
  { id_books: 204, name: "Ван-Пис", aftors: ["Эйитиро Ода"], dgarnu: ["Манга", "Сёнэн", "Приключения"], data: "1997", price: 790, color: "#0284c7", type: "Манга", rating: 4.9, artTheme: "pirate_waves", description: "Пират Монки Д. Луффи и его команда ищут легендарное сокровище Ван-Пис." },
  { id_books: 205, name: "Моя геройская академия", aftors: ["Кохэй Хорикоси"], dgarnu: ["Манга", "Сёнэн", "Супергерои"], data: "2014", price: 710, color: "#eab308", type: "Манга", rating: 4.7, artTheme: "hero_burst", description: "Мидория мечтает стать героем, несмотря на отсутствие суперспособностей." },
  { id_books: 206, name: "Клинок, рассекающий демонов", aftors: ["Коёхару Готогэ"], dgarnu: ["Манга", "Сёнэн", "Мистика"], data: "2016", price: 830, color: "#15803d", type: "Манга", rating: 4.8, artTheme: "demon_blade", description: "Танджиро становится истребителем демонов, чтобы спасти сестру." },
  { id_books: 207, name: "Магическая битва", aftors: ["Гэгэ Акутами"], dgarnu: ["Манга", "Сёнэн", "Фэнтези"], data: "2018", price: 780, color: "#4c1d95", type: "Манга", rating: 4.6, artTheme: "cursed_domain", description: "Юдзи Итадори поглощает палец демона и попадает в мир магов." },
  { id_books: 208, name: "Берсерк", aftors: ["Кэнтаро Миура"], dgarnu: ["Манга", "Сэйнэн", "Тёмное фэнтези"], data: "1989", price: 990, color: "#7f1d1d", type: "Манга", rating: 4.9, artTheme: "eclipse_sword", description: "Мрачная история наёмника Гатса и его борьбы с демонами." },
  { id_books: 209, name: "Евангелион", aftors: ["Ёсиюки Садамото"], dgarnu: ["Манга", "Сэйнэн", "Меха"], data: "1994", price: 870, color: "#6d28d9", type: "Манга", rating: 4.7, artTheme: "mecha_horizon", description: "Синдзи Икари пилотирует биомеханического робота для защиты Земли." },
  { id_books: 210, name: "Токийский гуль", aftors: ["Суи Исида"], dgarnu: ["Манга", "Сэйнэн", "Ужасы"], data: "2011", price: 760, color: "#111827", type: "Манга", rating: 4.6, artTheme: "crimson_eye", description: "Кэн Канэки становится полугулем после операции и пытается выжить." },
  { id_books: 228, name: "Человек-бензопила", aftors: ["Тацуки Фудзимото"], dgarnu: ["Манга", "Сэйнэн", "Ужасы"], data: "2018", price: 820, color: "#ca8a04", type: "Манга", rating: 4.8, artTheme: "chainsaw_spark", description: "Дэндзи сливается с демоном-бензопилой и становится охотником на демонов." },

  // --- АНИМЕ / РАНОБЭ ---
  { id_books: 211, name: "Ранобэ: О моём перерождении в слизь", aftors: ["Фусэ"], dgarnu: ["Ранобэ", "Аниме", "Исекай"], data: "2013", price: 850, color: "#0ea5e9", type: "Аниме", rating: 4.7, artTheme: "slime_crown", description: "Сансай перерождается в слизь и строит свою страну монстров." },
  { id_books: 212, name: "Ранобэ: Re:Zero", aftors: ["Таппэй Нагацуки"], dgarnu: ["Ранобэ", "Аниме", "Фэнтези"], data: "2012", price: 920, color: "#9d174d", type: "Аниме", rating: 4.8, artTheme: "crystal_loop", description: "Субару Нацуки попадает в другой мир и получает способность возвращаться после смерти." },
  { id_books: 213, name: "Ранобэ: Sword Art Online", aftors: ["Рэки Кавахара"], dgarnu: ["Ранобэ", "Аниме", "VRMMO"], data: "2009", price: 880, color: "#1d4ed8", type: "Аниме", rating: 4.5, artTheme: "aincrad_swords", description: "Кирито и другие игроки оказываются в ловушке внутри виртуальной игры." },
  { id_books: 214, name: "Ранобэ: Стальной алхимик", aftors: ["Хирому Аракава"], dgarnu: ["Ранобэ", "Аниме", "Сёнэн"], data: "2001", price: 810, color: "#b45309", type: "Аниме", rating: 4.9, artTheme: "alchemy_circle", description: "Братья Элрики ищут философский камень, чтобы вернуть свои тела." },
  { id_books: 215, name: "Ранобэ: Ванпанчмен", aftors: ["ONE"], dgarnu: ["Ранобэ", "Аниме", "Супергерои"], data: "2012", price: 730, color: "#ca8a04", type: "Аниме", rating: 4.8, artTheme: "one_punch", description: "Сайтама — герой, который может победить любого врага одним ударом." },
  { id_books: 216, name: "Ранобэ: Доктор Стоун", aftors: ["Риитиро Инагаки"], dgarnu: ["Ранобэ", "Аниме", "Научный"], data: "2017", price: 790, color: "#15803d", type: "Аниме", rating: 4.7, artTheme: "science_formula", description: "Человечество окаменело, и Сэнку пытается возродить цивилизацию." },
  { id_books: 217, name: "Ранобэ: Класс превосходства", aftors: ["Сёго Кинугаса"], dgarnu: ["Ранобэ", "Аниме", "Психология"], data: "2015", price: 840, color: "#312e81", type: "Аниме", rating: 4.6, artTheme: "chess_king", description: "Киётака Аянокодзи скрывает свой гений в элитной школе." },
  { id_books: 218, name: "Ранобэ: Коносуба", aftors: ["Нацумэ Акацуки"], dgarnu: ["Ранобэ", "Аниме", "Исекай"], data: "2013", price: 770, color: "#be185d", type: "Аниме", rating: 4.5, artTheme: "explosion_staff", description: "Кадзума Сато перерождается в фэнтези-мире с богиней Аквой." },
  { id_books: 223, name: "Аниме: Твое имя", aftors: ["Макото Синкай"], dgarnu: ["Аниме", "Романтика", "Драма"], data: "2016", price: 1200, color: "#831843", type: "Аниме", rating: 4.9, artTheme: "comet_twilight", description: "Двое подростков обнаруживают, что могут меняться телами, и ищут друг друга." },
  { id_books: 224, name: "Аниме: Унесенные призраками", aftors: ["Хаяо Миядзаки"], dgarnu: ["Аниме", "Фэнтези", "Приключения"], data: "2001", price: 1100, color: "#a21caf", type: "Аниме", rating: 5.0, artTheme: "spirit_lanterns", description: "Тихиро попадает в мир духов и должна работать в бане, чтобы спасти родителей." },
  { id_books: 227, name: "Аниме: Ковбой Бибоп", aftors: ["Синъитиро Ватанабэ"], dgarnu: ["Аниме", "Космос", "Джаз"], data: "1998", price: 980, color: "#b91c1c", type: "Аниме", rating: 4.9, artTheme: "space_jazz", description: "Экипаж корабля «Бибоп» охотится за головами преступников в космосе." }
];

let allBooks = [];
let catalogInitialized = false;
let activeQuickChip = "all";
let activePromoCode = null;
let readerFontSize = 16;
let uploadedAdminImageDataUrl = "";

/* ================= ГЕНЕРАТОР УНИКАЛЬНЫХ ИЛЛЮСТРАЦИЙ ОБЛОЖЕК ================= */

function adjustHexColor(hex, amount) {
  let col = (hex || "#4f46e5").replace("#", "");
  if (col.length === 3) col = col.split("").map(c => c + c).join("");
  const num = parseInt(col, 16);
  if (isNaN(num)) return "#312e81";
  const r = Math.min(255, Math.max(0, (num >> 16) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + amount));
  const b = Math.min(255, Math.max(0, (num & 0x0000FF) + amount));
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

function getThemeArtworkMarkup(theme, c1, c2) {
  switch (theme) {
    case "cat_moon":
      return `
        <circle cx="235" cy="78" r="34" fill="#fef08a" opacity="0.9"/>
        <circle cx="248" cy="70" r="28" fill="${c1}"/>
        <path d="M25 220 L55 155 L75 180 L95 140 L120 220 Z" fill="#0f172a" opacity="0.55"/>
        <ellipse cx="165" cy="185" rx="34" ry="44" fill="#090d16"/>
        <circle cx="165" cy="135" r="24" fill="#090d16"/>
        <polygon points="145,122 150,96 162,115" fill="#090d16"/>
        <polygon points="185,122 180,96 168,115" fill="#090d16"/>
        <ellipse cx="157" cy="133" rx="4" ry="6" fill="#facc15"/>
        <ellipse cx="173" cy="133" rx="4" ry="6" fill="#facc15"/>
        <path d="M196 198 Q232 175 218 145" stroke="#090d16" stroke-width="8" fill="none" stroke-linecap="round"/>
      `;
    case "big_brother":
      return `
        <polygon points="150,35 265,130 150,225 35,130" fill="none" stroke="#fca5a5" stroke-width="3" opacity="0.5"/>
        <path d="M55 130 Q150 55 245 130 Q150 205 55 130 Z" fill="#fff1f2" opacity="0.92"/>
        <circle cx="150" cy="130" r="34" fill="#991b1b"/>
        <circle cx="150" cy="130" r="15" fill="#090d16"/>
        <circle cx="160" cy="120" r="6" fill="#ffffff"/>
        <rect x="40" y="210" width="220" height="8" fill="#fecdd3" opacity="0.4"/>
      `;
    case "petersburg_lantern":
      return `
        <path d="M0 190 L45 145 L90 190 L135 130 L185 190 L240 140 L300 195 L300 320 L0 320 Z" fill="#1e1b4b" opacity="0.75"/>
        <rect x="146" y="105" width="8" height="145" fill="#0f172a"/>
        <polygon points="134,105 166,105 159,75 141,75" fill="#fef08a"/>
        <circle cx="150" cy="92" r="46" fill="#fef08a" opacity="0.22"/>
        <path d="M60 65 Q150 30 240 65" stroke="#ddd6fe" stroke-width="2" fill="none" opacity="0.45"/>
      `;
    case "desert_moons":
      return `
        <circle cx="215" cy="70" r="32" fill="#fed7aa" opacity="0.88"/>
        <circle cx="165" cy="96" r="16" fill="#fdba74" opacity="0.75"/>
        <path d="M0 185 Q90 140 175 182 T300 172 L300 320 L0 320 Z" fill="#92400e" opacity="0.8"/>
        <path d="M0 215 Q120 175 215 210 T300 205 L300 320 L0 320 Z" fill="#451a03" opacity="0.85"/>
        <circle cx="95" cy="135" r="22" fill="none" stroke="#fef3c7" stroke-width="3" opacity="0.55"/>
      `;
    case "magic_castle":
      return `
        <path d="M60 220 L60 145 L75 120 L90 145 L90 220 Z" fill="#064e3b" opacity="0.8"/>
        <path d="M125 220 L125 105 L150 68 L175 105 L175 220 Z" fill="#022c22" opacity="0.9"/>
        <path d="M205 220 L205 140 L220 115 L235 140 L235 220 Z" fill="#064e3b" opacity="0.8"/>
        <polygon points="155,42 135,88 153,88 140,126 172,78 153,78" fill="#facc15"/>
        <circle cx="225" cy="68" r="10" fill="#fde047"/>
        <path d="M195 62 Q212 52 218 66" stroke="#fef9c3" stroke-width="2.5" fill="none"/>
        <path d="M255 62 Q238 52 232 66" stroke="#fef9c3" stroke-width="2.5" fill="none"/>
      `;
    case "vintage_car":
      return `
        <circle cx="150" cy="105" r="55" fill="#e0e7ff" opacity="0.22"/>
        <rect x="65" y="152" width="170" height="36" rx="14" fill="#1e1b4b"/>
        <path d="M95 152 L115 118 L185 118 L205 152 Z" fill="#312e81"/>
        <circle cx="105" cy="190" r="20" fill="#0f172a" stroke="#cbd5e1" stroke-width="4"/>
        <circle cx="195" cy="190" r="20" fill="#0f172a" stroke="#cbd5e1" stroke-width="4"/>
        <circle cx="232" cy="166" r="6" fill="#fef08a"/>
      `;
    case "witcher_wolf":
      return `
        <circle cx="150" cy="128" r="58" fill="none" stroke="#e2e8f0" stroke-width="3" opacity="0.45"/>
        <line x1="85" y1="55" x2="215" y2="205" stroke="#cbd5e1" stroke-width="6" stroke-linecap="round"/>
        <line x1="215" y1="55" x2="85" y2="205" stroke="#cbd5e1" stroke-width="6" stroke-linecap="round"/>
        <polygon points="150,82 115,125 130,175 150,188 170,175 185,125" fill="#1e293b" stroke="#94a3b8" stroke-width="3"/>
        <polygon points="135,126 144,132 135,136" fill="#ef4444"/>
        <polygon points="165,126 156,132 165,136" fill="#ef4444"/>
      `;
    case "clean_code":
      return `
        <rect x="42" y="54" width="216" height="156" rx="14" fill="#0f172a" opacity="0.88" stroke="#38bdf8" stroke-width="2"/>
        <circle cx="62" cy="72" r="5" fill="#ef4444"/>
        <circle cx="78" cy="72" r="5" fill="#facc15"/>
        <circle cx="94" cy="72" r="5" fill="#22c55e"/>
        <text x="150" y="138" text-anchor="middle" fill="#38bdf8" font-family="monospace" font-size="38" font-weight="bold">&lt;/&gt;</text>
        <rect x="70" y="162" width="95" height="7" rx="3" fill="#7dd3fc" opacity="0.65"/>
        <rect x="70" y="176" width="145" height="7" rx="3" fill="#38bdf8" opacity="0.4"/>
      `;
    case "little_prince":
      return `
        <circle cx="150" cy="215" r="68" fill="#fef08a" opacity="0.92"/>
        <circle cx="122" cy="195" r="8" fill="#eab308" opacity="0.45"/>
        <circle cx="182" cy="202" r="10" fill="#eab308" opacity="0.45"/>
        <line x1="150" y1="147" x2="150" y2="112" stroke="#15803d" stroke-width="4"/>
        <circle cx="150" cy="105" r="13" fill="#f43f5e"/>
        <polygon points="75,55 78,63 86,63 80,68 82,76 75,71 68,76 70,68 64,63 72,63" fill="#fef9c3"/>
        <polygon points="225,75 228,83 236,83 230,88 232,96 225,91 218,96 220,88 214,83 222,83" fill="#fef9c3"/>
      `;
    case "chateau_if":
      return `
        <path d="M0 195 Q75 180 150 195 T300 195 L300 320 L0 320 Z" fill="#134e4a" opacity="0.85"/>
        <polygon points="95,195 115,125 185,125 205,195" fill="#0f172a" opacity="0.85"/>
        <rect x="132" y="82" width="36" height="45" fill="#1e293b"/>
        <circle cx="228" cy="72" r="24" fill="#ccfbf1" opacity="0.8"/>
      `;
    case "galaxy_42":
      return `
        <ellipse cx="150" cy="132" rx="95" ry="30" transform="rotate(-18 150 132)" fill="none" stroke="#fbcfe8" stroke-width="4" opacity="0.7"/>
        <circle cx="150" cy="132" r="42" fill="#831843"/>
        <text x="150" y="145" text-anchor="middle" fill="#fef08a" font-family="sans-serif" font-size="36" font-weight="900">42</text>
        <circle cx="62" cy="68" r="4" fill="#ffffff"/>
        <circle cx="238" cy="184" r="5" fill="#fef08a"/>
      `;
    case "atomic_orbit":
      return `
        <circle cx="150" cy="130" r="16" fill="#fef08a"/>
        <ellipse cx="150" cy="130" rx="84" ry="30" fill="none" stroke="#dcfce7" stroke-width="3"/>
        <ellipse cx="150" cy="130" rx="84" ry="30" transform="rotate(60 150 130)" fill="none" stroke="#dcfce7" stroke-width="3"/>
        <ellipse cx="150" cy="130" rx="84" ry="30" transform="rotate(120 150 130)" fill="none" stroke="#dcfce7" stroke-width="3"/>
        <circle cx="234" cy="130" r="7" fill="#ffffff"/>
      `;
    case "iron_gym":
      return `
        <circle cx="150" cy="130" r="68" fill="#ffe4e6" opacity="0.18"/>
        <rect x="65" y="124" width="170" height="12" rx="6" fill="#f8fafc"/>
        <rect x="52" y="92" width="18" height="76" rx="5" fill="#1e293b"/>
        <rect x="74" y="102" width="14" height="56" rx="4" fill="#334155"/>
        <rect x="230" y="92" width="18" height="76" rx="5" fill="#1e293b"/>
        <rect x="212" y="102" width="14" height="56" rx="4" fill="#334155"/>
        <polygon points="150,56 156,72 173,72 159,82 164,98 150,88 136,98 141,82 127,72 144,72" fill="#facc15"/>
      `;
    case "shinobi_spiral":
      return `
        <circle cx="150" cy="128" r="64" fill="#ffedd5" opacity="0.22"/>
        <path d="M150 128 m0 -42 a42 42 0 1 1 -30 12 a28 28 0 1 0 22 -8 a14 14 0 1 1 -10 4" fill="none" stroke="#fff7ed" stroke-width="7" stroke-linecap="round"/>
        <polygon points="150,55 158,72 142,72" fill="#fff7ed"/>
      `;
    case "titan_wall":
      return `
        <rect x="0" y="155" width="300" height="165" fill="#292524"/>
        <line x1="0" y1="180" x2="300" y2="180" stroke="#44403c" stroke-width="3"/>
        <line x1="0" y1="205" x2="300" y2="205" stroke="#44403c" stroke-width="3"/>
        <path d="M92 155 Q92 68 150 68 Q208 68 208 155 Z" fill="#dc2626"/>
        <ellipse cx="130" cy="112" rx="11" ry="6" fill="#fef08a"/>
        <ellipse cx="170" cy="112" rx="11" ry="6" fill="#fef08a"/>
      `;
    case "shinigami_apple":
      return `
        <circle cx="150" cy="138" r="46" fill="#dc2626"/>
        <path d="M150 92 Q155 68 172 64" stroke="#a3e635" stroke-width="5" fill="none" stroke-linecap="round"/>
        <ellipse cx="168" cy="76" rx="14" ry="7" transform="rotate(-25 168 76)" fill="#65a30d"/>
        <path d="M40 110 Q95 70 110 125" stroke="#94a3b8" stroke-width="4" fill="none" opacity="0.55"/>
        <path d="M260 110 Q205 70 190 125" stroke="#94a3b8" stroke-width="4" fill="none" opacity="0.55"/>
      `;
    case "pirate_waves":
      return `
        <circle cx="150" cy="115" r="50" fill="#fde047"/>
        <rect x="75" y="112" width="150" height="14" rx="7" fill="#fef08a"/>
        <rect x="102" y="96" width="96" height="14" fill="#dc2626"/>
        <path d="M0 185 Q75 160 150 185 T300 185 L300 320 L0 320 Z" fill="#0369a1" opacity="0.9"/>
      `;
    case "hero_burst":
      return `
        <polygon points="150,42 175,98 238,85 196,134 242,182 178,175 150,228 122,175 58,182 104,134 62,85 125,98" fill="#fef08a" opacity="0.9"/>
        <circle cx="150" cy="135" r="34" fill="#ef4444"/>
      `;
    case "demon_blade":
      return `
        <line x1="65" y1="205" x2="235" y2="55" stroke="#f8fafc" stroke-width="10" stroke-linecap="round"/>
        <line x1="100" y1="150" x2="132" y2="182" stroke="#1e293b" stroke-width="8" stroke-linecap="round"/>
        <path d="M55 150 Q125 85 195 140 T265 95" stroke="#38bdf8" stroke-width="6" fill="none" opacity="0.8"/>
      `;
    case "cursed_domain":
      return `
        <circle cx="150" cy="130" r="62" fill="#090d16" stroke="#c084fc" stroke-width="4"/>
        <circle cx="150" cy="130" r="38" fill="none" stroke="#e879f9" stroke-width="2" stroke-dasharray="8 6"/>
        <circle cx="150" cy="130" r="14" fill="#a855f7"/>
      `;
    case "eclipse_sword":
      return `
        <circle cx="150" cy="112" r="46" fill="#090d16" stroke="#fca5a5" stroke-width="4"/>
        <polygon points="142,48 158,48 164,205 150,222 136,205" fill="#cbd5e1"/>
        <rect x="122" y="185" width="56" height="8" rx="3" fill="#475569"/>
      `;
    case "mecha_horizon":
      return `
        <polygon points="150,55 215,175 85,175" fill="none" stroke="#a3e635" stroke-width="5"/>
        <polygon points="150,195 215,85 85,85" fill="none" stroke="#c084fc" stroke-width="3" opacity="0.7"/>
        <circle cx="150" cy="130" r="16" fill="#ef4444"/>
      `;
    case "crimson_eye":
      return `
        <circle cx="150" cy="130" r="56" fill="#1f2937" stroke="#4b5563" stroke-width="4"/>
        <circle cx="150" cy="130" r="32" fill="#dc2626"/>
        <circle cx="150" cy="130" r="14" fill="#090d16"/>
      `;
    case "chainsaw_spark":
      return `
        <rect x="75" y="102" width="150" height="56" rx="24" fill="#f97316"/>
        <polygon points="105,102 115,84 125,102" fill="#e2e8f0"/>
        <polygon points="140,102 150,84 160,102" fill="#e2e8f0"/>
        <polygon points="175,102 185,84 195,102" fill="#e2e8f0"/>
        <polygon points="155,112 135,134 152,134 142,154 168,128 150,128" fill="#fef08a"/>
      `;
    case "slime_crown":
      return `
        <path d="M82 175 Q82 108 150 108 Q218 108 218 175 Q218 195 150 195 Q82 195 82 175 Z" fill="#38bdf8"/>
        <polygon points="122,108 130,84 150,98 170,84 178,108" fill="#facc15"/>
        <line x1="126" y1="148" x2="140" y2="148" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/>
        <line x1="160" y1="148" x2="174" y2="148" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/>
      `;
    case "crystal_loop":
      return `
        <polygon points="150,55 205,130 150,205 95,130" fill="#fbcfe8" opacity="0.88"/>
        <polygon points="150,78 184,130 150,182 116,130" fill="#be185d"/>
        <circle cx="150" cy="130" r="14" fill="#ffffff"/>
      `;
    case "aincrad_swords":
      return `
        <line x1="88" y1="62" x2="212" y2="198" stroke="#38bdf8" stroke-width="9" stroke-linecap="round"/>
        <line x1="212" y1="62" x2="88" y2="198" stroke="#f8fafc" stroke-width="9" stroke-linecap="round"/>
        <circle cx="150" cy="130" r="22" fill="#1e3a8a" stroke="#93c5fd" stroke-width="3"/>
      `;
    case "alchemy_circle":
      return `
        <circle cx="150" cy="130" r="64" fill="none" stroke="#fef08a" stroke-width="3"/>
        <polygon points="150,68 204,162 96,162" fill="none" stroke="#fde047" stroke-width="3"/>
        <polygon points="150,192 204,98 96,98" fill="none" stroke="#fde047" stroke-width="3"/>
      `;
    case "one_punch":
      return `
        <circle cx="150" cy="130" r="64" fill="#fef08a" opacity="0.25"/>
        <rect x="114" y="96" width="72" height="68" rx="18" fill="#dc2626"/>
        <line x1="132" y1="96" x2="132" y2="124" stroke="#7f1d1d" stroke-width="3"/>
        <line x1="150" y1="96" x2="150" y2="124" stroke="#7f1d1d" stroke-width="3"/>
        <line x1="168" y1="96" x2="168" y2="124" stroke="#7f1d1d" stroke-width="3"/>
      `;
    case "science_formula":
      return `
        <circle cx="150" cy="128" r="54" fill="#dcfce7" opacity="0.22"/>
        <text x="150" y="138" text-anchor="middle" fill="#fef08a" font-family="serif" font-size="30" font-weight="bold">E = mc²</text>
        <path d="M95 178 Q150 155 205 178" stroke="#86efac" stroke-width="4" fill="none"/>
      `;
    case "chess_king":
      return `
        <rect x="118" y="176" width="64" height="16" rx="4" fill="#e0e7ff"/>
        <polygon points="128,176 138,105 162,105 172,176" fill="#c7d2fe"/>
        <rect x="146" y="64" width="8" height="32" fill="#facc15"/>
        <rect x="136" y="74" width="28" height="8" fill="#facc15"/>
      `;
    case "explosion_staff":
      return `
        <circle cx="150" cy="108" r="48" fill="#fde047" opacity="0.35"/>
        <circle cx="150" cy="108" r="24" fill="#f97316"/>
        <line x1="150" y1="132" x2="150" y2="210" stroke="#78350f" stroke-width="8" stroke-linecap="round"/>
      `;
    case "comet_twilight":
      return `
        <path d="M45 72 Q155 95 245 162" stroke="#bae6fd" stroke-width="8" fill="none" stroke-linecap="round"/>
        <circle cx="245" cy="162" r="14" fill="#ffffff"/>
        <path d="M45 86 Q150 112 232 174" stroke="#fbcfe8" stroke-width="4" fill="none" opacity="0.8"/>
        <path d="M0 205 Q150 175 300 205 L300 320 L0 320 Z" fill="#1e1b4b" opacity="0.85"/>
      `;
    case "spirit_lanterns":
      return `
        <ellipse cx="105" cy="122" rx="24" ry="32" fill="#fecdd3" stroke="#be123c" stroke-width="3"/>
        <ellipse cx="195" cy="138" rx="24" ry="32" fill="#fecdd3" stroke="#be123c" stroke-width="3"/>
        <line x1="105" y1="60" x2="105" y2="90" stroke="#fef08a" stroke-width="3"/>
        <line x1="195" y1="60" x2="195" y2="106" stroke="#fef08a" stroke-width="3"/>
      `;
    case "space_jazz":
      return `
        <circle cx="150" cy="126" r="56" fill="#fef08a" opacity="0.22"/>
        <polygon points="85,152 165,112 225,126 160,158" fill="#e2e8f0"/>
        <circle cx="72" cy="76" r="4" fill="#ffffff"/>
        <circle cx="228" cy="72" r="5" fill="#fde047"/>
        <circle cx="215" cy="182" r="4" fill="#ffffff"/>
      `;
    default:
      return `
        <circle cx="150" cy="124" r="56" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.35"/>
        <polygon points="150,74 196,124 150,174 104,124" fill="#ffffff" opacity="0.18"/>
        <circle cx="150" cy="124" r="18" fill="#ffffff" opacity="0.75"/>
      `;
  }
}

function generateBookSvgDataUrl(book) {
  const c1 = book.color || "#4f46e5";
  const c2 = adjustHexColor(c1, -48);
  const art = getThemeArtworkMarkup(book.artTheme || "default", c1, c2);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 320" width="300" height="320">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="300" height="320" fill="url(#bg)"/>
    <circle cx="48" cy="48" r="2" fill="#ffffff" opacity="0.65"/>
    <circle cx="255" cy="42" r="2.5" fill="#ffffff" opacity="0.7"/>
    <circle cx="42" cy="145" r="2" fill="#ffffff" opacity="0.5"/>
    <circle cx="262" cy="148" r="2" fill="#ffffff" opacity="0.55"/>
    <rect x="14" y="14" width="272" height="292" rx="14" fill="none" stroke="#ffffff" stroke-width="1.5" opacity="0.22"/>
    ${art}
  </svg>`;

  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function getBookCoverUrl(book) {
  if (!book) return generateBookSvgDataUrl({});
  if (book.imageUrl && String(book.imageUrl).trim()) {
    return String(book.imageUrl).trim();
  }
  return generateBookSvgDataUrl(book);
}

/* ================= УТИЛИТЫ ================= */

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str == null ? "" : String(str);
  return div.innerHTML;
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("elibrary_user") || "null");
  } catch {
    return null;
  }
}

function setUser(user) {
  localStorage.setItem("elibrary_user", JSON.stringify(user));
}

function getOrders() {
  try {
    return JSON.parse(localStorage.getItem("elibrary_orders") || "[]");
  } catch {
    return [];
  }
}

function setOrders(orders) {
  localStorage.setItem("elibrary_orders", JSON.stringify(orders));
}

function getUserOrders() {
  const user = getUser();
  if (!user) return [];
  return getOrders().filter(o => o.userEmail === user.email);
}

function getCart() {
  try {
    return JSON.parse(localStorage.getItem("elibrary_cart") || "[]");
  } catch {
    return [];
  }
}

function setCart(cart) {
  localStorage.setItem("elibrary_cart", JSON.stringify(cart));
  updateCartBadge();
}

function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem("elibrary_favorites") || "[]");
  } catch {
    return [];
  }
}

function setFavorites(favs) {
  localStorage.setItem("elibrary_favorites", JSON.stringify(favs));
  updateFavoritesBadges();
}

function getReviewsMap() {
  try {
    return JSON.parse(localStorage.getItem("elibrary_reviews") || "{}");
  } catch {
    return {};
  }
}

function setReviewsMap(map) {
  localStorage.setItem("elibrary_reviews", JSON.stringify(map));
}

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
}

function closeModals() {
  document.querySelectorAll(".modal-backdrop").forEach(m => m.classList.remove("open"));
}

window.handleBackdropClick = function(e) {
  if (e.target && e.target.classList.contains("modal-backdrop")) {
    closeModals();
  }
};

/* ================= ТЕМА ОФОРМЛЕНИЯ ================= */

window.toggleTheme = function() {
  const isDark = document.body.classList.toggle("dark-theme");
  localStorage.setItem("elibrary_theme", isDark ? "dark" : "light");
  const btn = document.getElementById("themeToggle");
  if (btn) btn.textContent = isDark ? "☀️" : "🌙";
};

function initTheme() {
  const saved = localStorage.getItem("elibrary_theme");
  if (saved === "dark") {
    document.body.classList.add("dark-theme");
    const btn = document.getElementById("themeToggle");
    if (btn) btn.textContent = "☀️";
  }
}

/* ================= АВТОРИЗАЦИЯ ================= */

window.toggleAuthMode = function(mode) {
  const isRegister = mode === "register";
  const regForm = document.getElementById("registerForm");
  const loginForm = document.getElementById("loginForm");
  const btnReg = document.getElementById("btnShowReg");
  const btnLogin = document.getElementById("btnShowLogin");

  if (regForm && loginForm) {
    regForm.style.display = isRegister ? "block" : "none";
    loginForm.style.display = isRegister ? "none" : "block";
  }
  if (btnReg && btnLogin) {
    btnReg.classList.toggle("active", isRegister);
    btnLogin.classList.toggle("active", !isRegister);
  }
};

window.quickDemoLogin = function() {
  setUser({ name: "Читатель Демо", email: "demo@elibrary.ru" });
  showToast("Выполнен быстрый демо-вход!");
  checkAuth();
};

window.checkAuth = function() {
  const user = getUser();
  if (user) {
    document.getElementById("authScreen").style.display = "none";
    document.getElementById("appScreen").style.display = "block";
    document.getElementById("userNameDisplay").textContent = "👤 " + (user.name || user.email);

    if (!catalogInitialized) {
      initCatalog();
      catalogInitialized = true;
    }
    updateMyBooksBadge();
    updateCartBadge();
    updateFavoritesBadges();
  } else {
    document.getElementById("authScreen").style.display = "flex";
    document.getElementById("appScreen").style.display = "none";
  }
};

window.handleRegister = async function(e) {
  e.preventDefault();
  const name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim();
  const password = document.getElementById("regPassword").value;

  if (!name || !email || !password) {
    showToast("Пожалуйста, заполните все поля");
    return;
  }

  setUser({ name, email });
  showToast("Добро пожаловать, " + name + "!");
  checkAuth();
};

window.handleLogin = async function(e) {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  if (!email || !password) {
    showToast("Введите email и пароль");
    return;
  }

  const shortName = email.split("@")[0];
  setUser({ name: shortName, email });
  showToast("Вы успешно вошли в систему!");
  checkAuth();
};

window.logout = function() {
  localStorage.removeItem("elibrary_user");
  catalogInitialized = false;
  closeModals();
  checkAuth();
  showToast("Вы вышли из аккаунта");
};

/* ================= ПРОФИЛЬ ================= */

window.openProfileModal = function() {
  const user = getUser();
  if (!user) return;

  document.getElementById("profileName").value = user.name || "";
  document.getElementById("profileEmail").value = user.email || "";
  document.getElementById("profilePassword").value = "";

  const orders = getUserOrders().filter(o => o.status !== "Возвращена");
  const totalSpent = orders.reduce((sum, o) => sum + (Number(o.price) || 0), 0);
  const favCount = getFavorites().length;

  document.getElementById("profileSummaryPills").innerHTML = `
    <div class="profile-pill">📚 Куплено книг: ${orders.length}</div>
    <div class="profile-pill">❤️ В избранном: ${favCount}</div>
    <div class="profile-pill">💳 Сумма покупок: ${totalSpent} ₽</div>
  `;

  document.getElementById("profileModal").classList.add("open");
};

window.submitProfile = function(e) {
  e.preventDefault();
  const newName = document.getElementById("profileName").value.trim();
  const newEmail = document.getElementById("profileEmail").value.trim();

  if (!newName || !newEmail) {
    showToast("Имя и email не могут быть пустыми");
    return;
  }

  const oldUser = getUser();
  setUser({ name: newName, email: newEmail });

  if (oldUser && oldUser.email !== newEmail) {
    const orders = getOrders();
    orders.forEach(order => {
      if (order.userEmail === oldUser.email) order.userEmail = newEmail;
    });
    setOrders(orders);
  }

  document.getElementById("userNameDisplay").textContent = "👤 " + newName;
  closeModals();
  showToast("Профиль успешно обновлен!");
};

/* ================= НАВИГАЦИЯ ================= */

window.switchTab = function(tabName) {
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  const activeTab = document.querySelector(`.tab[data-tab="${tabName}"]`);
  if (activeTab) activeTab.classList.add("active");

  document.getElementById("catalogView").style.display = tabName === "catalog" ? "block" : "none";
  document.getElementById("favoritesView").style.display = tabName === "favorites" ? "block" : "none";
  document.getElementById("myBooksView").style.display = tabName === "my-books" ? "block" : "none";

  if (tabName === "favorites") renderFavorites();
  if (tabName === "my-books") renderMyBooks();
};

window.resetAndGoHome = function() {
  switchTab("catalog");
  resetFilters();
};

/* ================= КАТАЛОГ И РЕКОМЕНДАЦИЯ ДНЯ ================= */

async function initCatalog() {
  const savedAdminBooks = JSON.parse(localStorage.getItem("elibrary_custom_books") || "[]");
  allBooks = [...EXTRA_BOOKS, ...savedAdminBooks];

  if (USE_BACKEND === true || USE_BACKEND === "auto") {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1500);
      const res = await fetch(API_URL + "/books/", { signal: controller.signal });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        const apiBooks = data.map((b, i) => ({
          ...b,
          id_books: Number(b.id_books),
          price: b.price || (550 + i * 70),
          color: "#2563eb",
          type: b.book_type || "Книга",
          rating: b.rating || 4.7
        }));
        const existingIds = new Set(allBooks.map(b => b.id_books));
        const uniqueApi = apiBooks.filter(b => !existingIds.has(b.id_books));
        allBooks = [...uniqueApi, ...allBooks];
      }
    } catch (e) {
      // Локальный автономный режим
    }
  }

  renderSpotlightBanner();
  updateGenres();
  filterBooks();
}

function renderSpotlightBanner() {
  const banner = document.getElementById("spotlightBanner");
  if (!banner || !allBooks.length) return;

  const topBooks = allBooks.filter(b => (b.rating || 0) >= 4.8);
  const pool = topBooks.length ? topBooks : allBooks;
  const dayIndex = new Date().getDate() % pool.length;
  const featured = pool[dayIndex];
  const coverUrl = getBookCoverUrl(featured);

  banner.innerHTML = `
    <div>
      <span class="spotlight-badge">✨ Книга дня • Рейтинг ★ ${featured.rating}</span>
      <h2 class="spotlight-title">${escapeHtml(featured.name)} — ${escapeHtml((featured.aftors || [])[0] || "")}</h2>
      <p class="spotlight-desc">${escapeHtml(featured.description)}</p>
      <div class="spotlight-actions">
        <button type="button" class="btn-primary" onclick="addToCart(${featured.id_books})">🛒 В корзину за ${featured.price} ₽</button>
        <button type="button" class="btn-outline" onclick="openBookDetails(${featured.id_books}, 'reader')">📖 Читать отрывок</button>
        <button type="button" class="btn-ghost-sm" onclick="pickRandomBook()">🎲 Мне повезёт</button>
      </div>
    </div>
    <div class="spotlight-cover-card" onclick="openBookDetails(${featured.id_books}, 'info')">
      <img src="${coverUrl}" class="book-cover-img" alt="${escapeHtml(featured.name)}" />
      <div class="book-cover-overlay"></div>
      <span class="cover-type-badge">${escapeHtml(featured.type)}</span>
      <strong class="cover-title" style="font-size: 0.95rem;">${escapeHtml(featured.name)}</strong>
      <span class="cover-author">${featured.price} ₽</span>
    </div>
  `;
}

window.pickRandomBook = function() {
  if (!allBooks.length) return;
  const randomBook = allBooks[Math.floor(Math.random() * allBooks.length)];
  showToast(`🎲 Выпала книга: «${randomBook.name}»`);
  openBookDetails(randomBook.id_books, "info");
};

window.applyQuickChip = function(chipKey, btnEl) {
  activeQuickChip = chipKey;
  document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
  if (btnEl) btnEl.classList.add("active");

  const typeSelect = document.getElementById("typeFilter");
  const ratingSelect = document.getElementById("ratingFilter");

  if (chipKey === "Книга" || chipKey === "Манга" || chipKey === "Аниме") {
    typeSelect.value = chipKey;
    ratingSelect.value = "";
  } else if (chipKey === "top") {
    typeSelect.value = "";
    ratingSelect.value = "4.9";
  } else {
    typeSelect.value = "";
    ratingSelect.value = "";
  }

  filterBooks();
};

function updateGenres() {
  const genres = new Set();
  allBooks.forEach(b => (b.dgarnu || []).forEach(g => genres.add(g)));

  const genreSelect = document.getElementById("genreFilter");
  if (genreSelect) {
    const current = genreSelect.value;
    genreSelect.innerHTML = '<option value="">Все жанры</option>' +
      Array.from(genres).sort().map(g => `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join("");
    genreSelect.value = current;
  }
}

window.clearSearch = function() {
  document.getElementById("searchInput").value = "";
  filterBooks();
};

window.resetFilters = function() {
  document.getElementById("searchInput").value = "";
  document.getElementById("genreFilter").value = "";
  document.getElementById("typeFilter").value = "";
  document.getElementById("ratingFilter").value = "";
  document.getElementById("priceSort").value = "";
  activeQuickChip = "all";
  document.querySelectorAll(".chip").forEach(c => c.classList.toggle("active", c.dataset.chip === "all"));
  filterBooks();
};

window.filterBooks = function() {
  const query = document.getElementById("searchInput").value.trim().toLowerCase();
  const genre = document.getElementById("genreFilter").value;
  const type = document.getElementById("typeFilter").value;
  const minRating = parseFloat(document.getElementById("ratingFilter").value) || 0;
  const sortType = document.getElementById("priceSort").value;

  const clearBtn = document.getElementById("clearSearchBtn");
  if (clearBtn) clearBtn.style.display = query ? "block" : "none";

  const hasAnyFilter = Boolean(query || genre || type || minRating || sortType || activeQuickChip === "budget");
  const resetBtn = document.getElementById("resetFiltersBtn");
  if (resetBtn) resetBtn.style.display = hasAnyFilter ? "inline-block" : "none";

  let filtered = allBooks.filter(book => {
    const matchesText = !query ||
      book.name.toLowerCase().includes(query) ||
      (book.aftors || []).join(" ").toLowerCase().includes(query) ||
      (book.dgarnu || []).join(" ").toLowerCase().includes(query);
    const matchesGenre = !genre || (book.dgarnu || []).includes(genre);
    const matchesType = !type || book.type === type;
    const matchesRating = (book.rating || 0) >= minRating;
    const matchesBudget = activeQuickChip !== "budget" || Number(book.price) <= 800;

    return matchesText && matchesGenre && matchesType && matchesRating && matchesBudget;
  });

  if (sortType === "asc") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortType === "desc") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sortType === "rating") {
    filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  } else if (sortType === "newest") {
    filtered.sort((a, b) => Number(b.data || 0) - Number(a.data || 0));
  }

  const counter = document.getElementById("catalogCounter");
  if (counter) counter.textContent = `Найдено изданий: ${filtered.length}`;

  renderBooksGrid(filtered, "booksGrid", "По вашему запросу книги не найдены. Попробуйте сбросить фильтры.");
};

function renderBooksGrid(books, containerId, emptyMessage) {
  const grid = document.getElementById(containerId);
  if (!grid) return;

  if (!books.length) {
    grid.innerHTML = `<div class="empty-state">${escapeHtml(emptyMessage)}</div>`;
    return;
  }

  const favSet = new Set(getFavorites());
  const cartMap = new Map(getCart().map(item => [Number(item.bookId), item.qty]));

  grid.innerHTML = books.map((book, index) => {
    const isFav = favSet.has(Number(book.id_books));
    const inCartQty = cartMap.get(Number(book.id_books)) || 0;
    const coverUrl = getBookCoverUrl(book);
    const delay = Math.min(index * 25, 320);

    return `
    <div class="card" style="animation-delay: ${delay}ms;">
      <div>
        <div class="book-cover" onclick="openBookDetails(${book.id_books}, 'info')">
          <img src="${coverUrl}" class="book-cover-img" alt="${escapeHtml(book.name)}" loading="lazy" />
          <div class="book-cover-overlay"></div>
          <button type="button" class="fav-toggle-btn" onclick="event.stopPropagation(); toggleFavorite(${book.id_books})" title="${isFav ? 'Убрать из избранного' : 'В избранное'}">
            ${isFav ? '❤️' : '🤍'}
          </button>
          <span class="cover-type-badge">${escapeHtml(book.type || 'Книга')}</span>
          <span class="cover-title">${escapeHtml(book.name)}</span>
          <span class="cover-author">${escapeHtml((book.aftors || [])[0] || "Автор")}</span>
          <span class="cover-hover-hint">📖 Отрывок и отзывы</span>
        </div>

        <h3 onclick="openBookDetails(${book.id_books}, 'info')">
          <span>${escapeHtml(book.name)}</span>
          <span style="color: #f59e0b; font-size: 14px; white-space: nowrap;">★ ${book.rating || '4.5'}</span>
        </h3>
        <div class="meta">${escapeHtml((book.aftors || []).join(", ") || "Автор не указан")} • ${escapeHtml(book.data)} г.</div>
        <div class="tags">${(book.dgarnu || []).map(g => `<span class="tag">${escapeHtml(g)}</span>`).join("")}</div>
        <p class="desc">${escapeHtml(book.description)}</p>
      </div>

      <div class="card-footer">
        <span class="price">${book.price} ₽</span>
        <div class="card-actions-group">
          <button type="button" class="btn-outline btn-sm" onclick="openBookDetails(${book.id_books}, 'reader')" title="Читать отрывок">📖</button>
          <button type="button" class="${inCartQty ? 'btn-success' : 'btn-primary'} btn-sm" onclick="addToCart(${book.id_books})">
            ${inCartQty ? `✓ В корзине (${inCartQty})` : 'В корзину'}
          </button>
        </div>
      </div>
    </div>
  `;
  }).join("");
}

/* ================= ИЗБРАННОЕ ================= */

window.toggleFavorite = function(bookId) {
  const id = Number(bookId);
  let favs = getFavorites();
  const exists = favs.includes(id);

  if (exists) {
    favs = favs.filter(x => x !== id);
    showToast("Убрано из избранного");
  } else {
    favs.push(id);
    showToast("❤️ Добавлено в избранное!");
  }

  setFavorites(favs);
  filterBooks();
  if (document.getElementById("favoritesView").style.display !== "none") {
    renderFavorites();
  }
};

function updateFavoritesBadges() {
  const count = getFavorites().length;
  const b1 = document.getElementById("favBooksCount");
  const b2 = document.getElementById("headerFavCount");
  if (b1) b1.textContent = count;
  if (b2) b2.textContent = count;
}

function renderFavorites() {
  const favIds = new Set(getFavorites());
  const favBooks = allBooks.filter(b => favIds.has(Number(b.id_books)));
  renderBooksGrid(favBooks, "favoritesGrid", "В избранном пока пусто. Нажмите ❤️ на обложке понравившейся книги!");
}

/* ================= КОРЗИНА (CART DRAWER) ================= */

window.addToCart = function(bookId) {
  const id = Number(bookId);
  const book = allBooks.find(b => Number(b.id_books) === id);
  if (!book) return;

  const cart = getCart();
  const existing = cart.find(item => Number(item.bookId) === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ bookId: id, qty: 1 });
  }

  setCart(cart);
  filterBooks();
  if (document.getElementById("favoritesView").style.display !== "none") {
    renderFavorites();
  }
  showToast(`🛒 «${book.name}» добавлена в корзину`);
};

window.changeCartQty = function(bookId, delta) {
  const id = Number(bookId);
  let cart = getCart();
  const idx = cart.findIndex(item => Number(item.bookId) === id);
  if (idx === -1) return;

  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) {
    cart.splice(idx, 1);
  }

  setCart(cart);
  renderCartDrawer();
  filterBooks();
};

function updateCartBadge() {
  const totalQty = getCart().reduce((sum, item) => sum + item.qty, 0);
  const badge = document.getElementById("cartCount");
  if (badge) badge.textContent = totalQty;
}

window.openCartDrawer = function() {
  renderCartDrawer();
  document.getElementById("cartBackdrop").classList.add("open");
  document.getElementById("cartDrawer").classList.add("open");
};

window.closeCartDrawer = function() {
  document.getElementById("cartBackdrop").classList.remove("open");
  document.getElementById("cartDrawer").classList.remove("open");
};

window.applyPromoCode = function() {
  const code = document.getElementById("promoInput").value.trim().toUpperCase();
  const statusEl = document.getElementById("promoStatus");

  if (PROMO_CODES[code]) {
    activePromoCode = code;
    const pct = Math.round(PROMO_CODES[code] * 100);
    statusEl.style.color = "var(--success)";
    statusEl.textContent = `✓ Промокод ${code} активирован: скидка ${pct}%`;
    renderCartDrawer();
  } else {
    activePromoCode = null;
    statusEl.style.color = "var(--danger)";
    statusEl.textContent = "Неверный промокод. Попробуйте READ2026 или START10";
    renderCartDrawer();
  }
};

function calculateCartTotals() {
  const cart = getCart();
  let totalItems = 0;
  let subtotal = 0;

  cart.forEach(item => {
    const book = allBooks.find(b => Number(b.id_books) === Number(item.bookId));
    if (book) {
      totalItems += item.qty;
      subtotal += book.price * item.qty;
    }
  });

  const discountRate = activePromoCode ? (PROMO_CODES[activePromoCode] || 0) : 0;
  const discountAmount = Math.round(subtotal * discountRate);
  const finalTotal = subtotal - discountAmount;

  return { totalItems, subtotal, discountAmount, finalTotal };
}

function renderCartDrawer() {
  const container = document.getElementById("cartItemsList");
  const footer = document.getElementById("cartFooter");
  const cart = getCart();

  if (!cart.length) {
    container.innerHTML = '<div class="empty-state" style="padding: 2.5rem 1rem;">Ваша корзина пока пуста. Добавьте книги из каталога!</div>';
    footer.style.display = "none";
    return;
  }

  footer.style.display = "block";
  container.innerHTML = cart.map(item => {
    const book = allBooks.find(b => Number(b.id_books) === Number(item.bookId));
    if (!book) return "";
    const coverUrl = getBookCoverUrl(book);
    return `
      <div class="cart-item">
        <img src="${coverUrl}" class="cart-item-img" alt="${escapeHtml(book.name)}" />
        <div class="cart-item-info">
          <div class="cart-item-title">${escapeHtml(book.name)}</div>
          <div class="cart-item-price">${book.price} ₽ × ${item.qty} = <strong>${book.price * item.qty} ₽</strong></div>
        </div>
        <div class="qty-controls">
          <button type="button" class="qty-btn" onclick="changeCartQty(${book.id_books}, -1)">−</button>
          <span style="min-width: 18px; text-align: center; font-weight: 700;">${item.qty}</span>
          <button type="button" class="qty-btn" onclick="changeCartQty(${book.id_books}, 1)">+</button>
        </div>
      </div>
    `;
  }).join("");

  const { totalItems, subtotal, discountAmount, finalTotal } = calculateCartTotals();
  document.getElementById("cartTotalItems").textContent = totalItems;
  document.getElementById("cartSubtotal").textContent = `${subtotal} ₽`;

  const discountRow = document.getElementById("cartDiscountRow");
  if (discountAmount > 0) {
    discountRow.style.display = "flex";
    document.getElementById("cartDiscount").textContent = `-${discountAmount} ₽`;
  } else {
    discountRow.style.display = "none";
  }

  document.getElementById("cartFinalTotal").textContent = `${finalTotal} ₽`;
}

/* ================= ПОДРОБНЕЕ, ОТЗЫВЫ И ЧИТАЛКА ================= */

window.openBookDetails = function(bookId, initialTab = "info") {
  const book = allBooks.find(b => Number(b.id_books) === Number(bookId));
  if (!book) return;

  document.getElementById("reviewBookId").value = book.id_books;
  const coverUrl = getBookCoverUrl(book);
  const isFav = getFavorites().includes(Number(book.id_books));

  document.getElementById("bookDetailsHero").innerHTML = `
    <div class="book-cover" style="margin-bottom: 0; height: 255px; cursor: default;">
      <img src="${coverUrl}" class="book-cover-img" alt="${escapeHtml(book.name)}" />
      <div class="book-cover-overlay"></div>
      <span class="cover-type-badge">${escapeHtml(book.type)}</span>
      <span class="cover-title">${escapeHtml(book.name)}</span>
      <span class="cover-author">${escapeHtml((book.aftors || [])[0] || "")}</span>
    </div>
    <div>
      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.75rem;">
        <h2 style="margin-bottom: 0.25rem;">${escapeHtml(book.name)}</h2>
        <span style="color: #f59e0b; font-weight: 800; font-size: 1.05rem;">★ ${book.rating}</span>
      </div>
      <div class="meta">${escapeHtml((book.aftors || []).join(", "))} • ${escapeHtml(book.data)} г.</div>
      <div class="tags">${(book.dgarnu || []).map(g => `<span class="tag">${escapeHtml(g)}</span>`).join("")}</div>
      <p style="font-size: 0.93rem; color: var(--text); margin-bottom: 1.25rem;">${escapeHtml(book.description)}</p>
      <div style="display: flex; flex-wrap: wrap; gap: 0.65rem; align-items: center;">
        <span class="price" style="margin-right: 0.5rem;">${book.price} ₽</span>
        <button type="button" class="btn-primary" onclick="addToCart(${book.id_books})">🛒 В корзину</button>
        <button type="button" class="btn-outline" onclick="toggleFavorite(${book.id_books}); openBookDetails(${book.id_books}, 'info')">
          ${isFav ? '❤️ В избранном' : '🤍 В избранное'}
        </button>
      </div>
    </div>
  `;

  renderBookReviews(book.id_books);
  renderBookExcerpt(book);
  switchDetailsTab(initialTab);

  document.getElementById("bookDetailsModal").classList.add("open");
};

window.switchDetailsTab = function(tab) {
  const isInfo = tab === "info";
  document.getElementById("detailsInfoPane").style.display = isInfo ? "block" : "none";
  document.getElementById("detailsReaderPane").style.display = isInfo ? "none" : "block";
  document.getElementById("tabBtnInfo").classList.toggle("active", isInfo);
  document.getElementById("tabBtnReader").classList.toggle("active", !isInfo);
};

function renderBookReviews(bookId) {
  const map = getReviewsMap();
  const reviews = map[bookId] || [
    { author: "Елена К.", rating: 5, text: "Потрясающее издание! Качественный перевод и захватывающий сюжет с первых страниц.", date: "12.11.2026" }
  ];

  document.getElementById("reviewsCount").textContent = reviews.length;
  const list = document.getElementById("bookReviewsList");

  list.innerHTML = reviews.map(r => `
    <div class="review-item">
      <div class="review-item-header">
        <span>👤 ${escapeHtml(r.author)}</span>
        <span style="color: #f59e0b;">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</span>
      </div>
      <div>${escapeHtml(r.text)}</div>
    </div>
  `).join("");
}

window.submitBookReview = function(e) {
  e.preventDefault();
  const bookId = Number(document.getElementById("reviewBookId").value);
  const rating = Number(document.getElementById("reviewRating").value);
  const text = document.getElementById("reviewText").value.trim();
  if (!text) return;

  const user = getUser() || { name: "Читатель" };
  const map = getReviewsMap();
  if (!map[bookId]) map[bookId] = [];
  map[bookId].unshift({
    author: user.name || "Читатель",
    rating,
    text,
    date: new Date().toLocaleDateString("ru-RU")
  });
  setReviewsMap(map);

  document.getElementById("reviewText").value = "";
  renderBookReviews(bookId);
  showToast("Спасибо за ваш отзыв!");
};

function renderBookExcerpt(book) {
  const canvas = document.getElementById("readerCanvas");
  const author = (book.aftors || [])[0] || "Неизвестный автор";
  const genre = (book.dgarnu || [])[0] || "Литература";

  canvas.style.fontSize = readerFontSize + "px";
  canvas.innerHTML = `
    <h3>Глава 1. Начало пути — «${escapeHtml(book.name)}»</h3>
    <p><em>Автор: ${escapeHtml(author)} • Жанр: ${escapeHtml(genre)} (${escapeHtml(book.data)} г.)</em></p>
    <p>Вечерний воздух был наполнен предчувствием перемен. Каждый, кто хотя бы раз открывал первую страницу этой истории, знал: прежний мир уже никогда не останется таким, каким казался вначале.</p>
    <p>${escapeHtml(book.description)}</p>
    <p>Герои стояли на пороге выбора, где каждое слово имело вес, а каждая тень скрывала тайну, способную изменить ход событий. Впереди ждали испытания, неожиданные союзники и ответы на вопросы, которые долгое время оставались безмолвными.</p>
    <p style="opacity: 0.7; font-style: italic; margin-top: 1.5rem;">— Конец ознакомительного фрагмента. Добавьте книгу в корзину, чтобы получить полную версию! —</p>
  `;
}

window.setReaderTheme = function(theme, btnEl) {
  const canvas = document.getElementById("readerCanvas");
  canvas.classList.remove("theme-light", "theme-sepia", "theme-dark");
  canvas.classList.add("theme-" + theme);

  document.querySelectorAll(".reader-theme-btn").forEach(b => b.classList.remove("active"));
  if (btnEl) btnEl.classList.add("active");
};

window.changeReaderFont = function(delta) {
  readerFontSize = Math.min(22, Math.max(13, readerFontSize + delta));
  document.getElementById("readerFontLabel").textContent = readerFontSize + "px";
  document.getElementById("readerCanvas").style.fontSize = readerFontSize + "px";
};

/* ================= ВАЛИДАЦИЯ ТЕЛЕФОНА И ОФОРМЛЕНИЕ ЗАКАЗА ================= */

window.handlePhoneInput = function(input) {
  // Оставляем только цифры
  let digits = input.value.replace(/\D/g, "");

  if (!digits) {
    input.value = "";
    validatePhoneField(false);
    return;
  }

  // Если пользователь начал ввод с 8 или 9, приводим к формату РФ +7
  if (digits[0] === "8") {
    digits = "7" + digits.slice(1);
  } else if (digits[0] === "9") {
    digits = "7" + digits;
  }

  digits = digits.slice(0, 11);

  let formatted = "+7";
  if (digits.length > 1) {
    formatted += " (" + digits.slice(1, 4);
  }
  if (digits.length >= 4) {
    formatted += ")";
  }
  if (digits.length > 4) {
    formatted += " " + digits.slice(4, 7);
  }
  if (digits.length > 7) {
    formatted += "-" + digits.slice(7, 9);
  }
  if (digits.length > 9) {
    formatted += "-" + digits.slice(9, 11);
  }

  input.value = formatted;
  validatePhoneField(false);
};

window.validatePhoneField = function(strict = false) {
  const input = document.getElementById("orderPhone");
  const hint = document.getElementById("phoneHint");
  if (!input || !hint) return false;

  const digits = input.value.replace(/\D/g, "");
  const isAllSame = digits.length >= 10 && /^(\d)\1+$/.test(digits.slice(1));

  if (digits.length === 11 && digits[0] === "7" && !isAllSame) {
    input.classList.remove("input-error");
    input.classList.add("input-valid");
    hint.className = "field-hint success";
    hint.textContent = "✓ Номер телефона корректный";
    return true;
  }

  if (strict || digits.length > 0) {
    input.classList.remove("input-valid");
    input.classList.add("input-error");
    hint.className = "field-hint error";
    if (!digits.length) {
      hint.textContent = "Укажите номер телефона";
    } else if (isAllSame) {
      hint.textContent = "Введите реальный номер телефона";
    } else {
      hint.textContent = `Введено ${digits.length} из 11 цифр (+7 (999) 123-45-67)`;
    }
  } else {
    input.classList.remove("input-error", "input-valid");
    hint.className = "field-hint";
    hint.textContent = "Введите 11 цифр номера РФ";
  }

  return false;
};

function triggerShake(el) {
  if (!el) return;
  el.classList.remove("shake");
  void el.offsetWidth;
  el.classList.add("shake");
}

window.proceedToCheckout = function() {
  const cart = getCart();
  if (!cart.length) return;

  closeCartDrawer();
  const user = getUser() || {};
  const { totalItems, finalTotal } = calculateCartTotals();

  document.getElementById("orderMode").value = "cart";
  document.getElementById("orderBookTitle").textContent = `В заказе: ${totalItems} шт. на сумму ${finalTotal} ₽`;
  document.getElementById("submitOrderBtn").textContent = `Оплатить и заказать (${finalTotal} ₽)`;

  const fullNameInput = document.getElementById("orderFullName");
  if (user.name && !fullNameInput.value) fullNameInput.value = user.name;

  validatePhoneField(false);
  document.getElementById("orderModal").classList.add("open");
};

window.submitOrder = async function(e) {
  e.preventDefault();
  const user = getUser() || {};
  const cart = getCart();
  if (!cart.length) return;

  const fullNameEl = document.getElementById("orderFullName");
  const phoneEl = document.getElementById("orderPhone");
  const cityEl = document.getElementById("orderCity");
  const addressEl = document.getElementById("orderAddress");

  const fullName = fullNameEl.value.trim();
  const city = cityEl.value.trim();
  const address = addressEl.value.trim();

  // Проверка ФИО
  if (fullName.length < 2) {
    fullNameEl.classList.add("input-error");
    document.getElementById("fullNameHint").className = "field-hint error";
    document.getElementById("fullNameHint").textContent = "Введите ФИО получателя";
    triggerShake(fullNameEl);
    fullNameEl.focus();
    showToast("⚠️ Проверьте ФИО получателя");
    return;
  } else {
    fullNameEl.classList.remove("input-error");
    document.getElementById("fullNameHint").textContent = "";
  }

  // Строгая проверка телефона
  if (!validatePhoneField(true)) {
    triggerShake(phoneEl);
    phoneEl.focus();
    showToast("⚠️ Введите корректный номер телефона: +7 (999) 123-45-67");
    return;
  }

  // Проверка города
  if (city.length < 2) {
    cityEl.classList.add("input-error");
    document.getElementById("cityHint").className = "field-hint error";
    document.getElementById("cityHint").textContent = "Укажите город доставки";
    triggerShake(cityEl);
    cityEl.focus();
    showToast("⚠️ Укажите город доставки");
    return;
  } else {
    cityEl.classList.remove("input-error");
    document.getElementById("cityHint").textContent = "";
  }

  // Проверка адреса
  if (address.length < 5) {
    addressEl.classList.add("input-error");
    document.getElementById("addressHint").className = "field-hint error";
    document.getElementById("addressHint").textContent = "Укажите полный адрес (улица, дом, кв.)";
    triggerShake(addressEl);
    addressEl.focus();
    showToast("⚠️ Укажите полный адрес доставки");
    return;
  } else {
    addressEl.classList.remove("input-error");
    document.getElementById("addressHint").textContent = "";
  }

  const discountRate = activePromoCode ? (PROMO_CODES[activePromoCode] || 0) : 0;
  const orders = getOrders();
  const baseTime = Date.now();

  const phone = phoneEl.value.trim();
  const delivery = document.getElementById("orderDelivery").value;
  const payment = document.getElementById("orderPayment").value;
  const comment = document.getElementById("orderComment").value.trim();

  let createdCount = 0;
  cart.forEach((item, idx) => {
    const book = allBooks.find(b => Number(b.id_books) === Number(item.bookId));
    if (!book) return;

    const unitPrice = Math.round(book.price * (1 - discountRate));
    for (let q = 0; q < item.qty; q++) {
      orders.unshift({
        orderId: baseTime + idx * 100 + q,
        userEmail: user.email,
        bookId: book.id_books,
        bookName: book.name,
        authors: (book.aftors || []).join(", "),
        price: unitPrice,
        fullName,
        phone,
        city,
        address,
        delivery,
        payment,
        comment,
        date: new Date().toLocaleDateString("ru-RU"),
        status: "Куплена / В доставке",
        readingStatus: "В планах",
        readingProgress: 0
      });
      createdCount++;
    }
  });

  setOrders(orders);
  setCart([]);
  activePromoCode = null;
  const promoInput = document.getElementById("promoInput");
  if (promoInput) promoInput.value = "";

  closeModals();
  filterBooks();
  updateMyBooksBadge();
  showToast(`🎉 Заказ успешно оформлен (${createdCount} кн.)!`);
  switchTab("my-books");
};

/* ================= МОИ КНИГИ И ТРЕКЕР ЧТЕНИЯ ================= */

function updateMyBooksBadge() {
  const activeCount = getUserOrders().filter(o => o.status !== "Возвращена").length;
  const badge = document.getElementById("myBooksCount");
  if (badge) badge.textContent = activeCount;
}

window.updateReadingProgress = function(orderId, progressVal) {
  const allOrders = getOrders();
  const idx = allOrders.findIndex(o => o.orderId === orderId);
  if (idx === -1) return;

  const pct = Number(progressVal);
  allOrders[idx].readingProgress = pct;
  if (pct === 100) {
    allOrders[idx].readingStatus = "Прочитано";
  } else if (pct > 0 && allOrders[idx].readingStatus === "В планах") {
    allOrders[idx].readingStatus = "Читаю";
  }
  setOrders(allOrders);
  renderMyBooks();
};

window.updateReadingStatus = function(orderId, newStatus) {
  const allOrders = getOrders();
  const idx = allOrders.findIndex(o => o.orderId === orderId);
  if (idx === -1) return;

  allOrders[idx].readingStatus = newStatus;
  if (newStatus === "Прочитано") allOrders[idx].readingProgress = 100;
  if (newStatus === "В планах") allOrders[idx].readingProgress = 0;
  setOrders(allOrders);
  renderMyBooks();
};

function renderMyBooks() {
  const grid = document.getElementById("myBooksGrid");
  const statsBar = document.getElementById("readingStatsBar");
  if (!grid) return;

  const orders = getUserOrders();
  const activeOrders = orders.filter(o => o.status !== "Возвращена");
  const completedCount = activeOrders.filter(o => o.readingStatus === "Прочитано" || (o.readingProgress || 0) === 100).length;
  const avgProgress = activeOrders.length
    ? Math.round(activeOrders.reduce((s, o) => s + (o.readingProgress || 0), 0) / activeOrders.length)
    : 0;

  if (statsBar) {
    statsBar.innerHTML = `
      <div class="stat-pill-card">
        <div class="stat-pill-label">Активных книг</div>
        <div class="stat-pill-value">${activeOrders.length}</div>
      </div>
      <div class="stat-pill-card">
        <div class="stat-pill-label">Прочитано</div>
        <div class="stat-pill-value">${completedCount}</div>
      </div>
      <div class="stat-pill-card">
        <div class="stat-pill-label">Средний прогресс</div>
        <div class="stat-pill-value">${avgProgress}%</div>
      </div>
    `;
  }

  if (!orders.length) {
    grid.innerHTML = '<div class="empty-state">У вас пока нет купленных книг. Перейдите в «Каталог книг», чтобы оформить первый заказ!</div>';
    return;
  }

  grid.innerHTML = orders.map(o => {
    const isReturned = o.status === "Возвращена";
    const statusClass = isReturned ? "order-status returned" : "order-status";
    const progress = o.readingProgress || 0;
    const rStatus = o.readingStatus || "В планах";
    const matchedBook = allBooks.find(b => Number(b.id_books) === Number(o.bookId)) || { name: o.bookName, color: "#4f46e5" };
    const coverUrl = getBookCoverUrl(matchedBook);

    return `
      <div class="order-card">
        <div>
          <div class="order-card-header">
            <img src="${coverUrl}" class="order-book-thumb" alt="${escapeHtml(o.bookName)}"
                 onclick="${o.bookId ? `openBookDetails(${o.bookId}, 'info')` : ''}" />
            <div class="order-card-head-info">
              <div class="${statusClass}">${escapeHtml(o.status)}</div>
              <h3>${escapeHtml(o.bookName)}</h3>
              <div class="meta" style="margin-bottom: 0;">${escapeHtml(o.authors)} • ${o.price} ₽</div>
            </div>
          </div>

          <div class="order-details-list" style="margin-top: 0.75rem;">
            <div><strong>Заказ от:</strong> ${escapeHtml(o.date)}</div>
            <div><strong>Получатель:</strong> ${escapeHtml(o.fullName)} (${escapeHtml(o.phone)})</div>
            <div><strong>Адрес:</strong> г. ${escapeHtml(o.city)}, ${escapeHtml(o.address)}</div>
            <div><strong>Доставка:</strong> ${escapeHtml(o.delivery)} (${escapeHtml(o.payment)})</div>
          </div>
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.65rem; margin-top: auto;">
          ${!isReturned ? `
            <div class="reading-tracker-box">
              <div class="tracker-header">
                <span>📈 Прогресс чтения</span>
                <span>${progress}%</span>
              </div>
              <div class="progress-bar-bg">
                <div class="progress-bar-fill" style="width: ${progress}%;"></div>
              </div>
              <div class="tracker-controls">
                <select onchange="updateReadingStatus(${o.orderId}, this.value)">
                  <option value="В планах" ${rStatus === "В планах" ? "selected" : ""}>В планах</option>
                  <option value="Читаю" ${rStatus === "Читаю" ? "selected" : ""}>Читаю</option>
                  <option value="Прочитано" ${rStatus === "Прочитано" ? "selected" : ""}>Прочитано</option>
                </select>
                <input type="range" min="0" max="100" step="5" value="${progress}" onchange="updateReadingProgress(${o.orderId}, this.value)" />
              </div>
            </div>
          ` : ""}

          ${o.returnReason
            ? `<p style="color: var(--danger); font-size: 0.82rem;"><strong>Причина возврата:</strong> ${escapeHtml(o.returnReason)}</p>`
            : ""}

          <div class="order-actions-row">
            ${o.bookId ? `<button type="button" class="btn-outline btn-sm" onclick="openBookDetails(${o.bookId}, 'reader')">📖 Читать</button>` : ""}
            ${!isReturned
              ? `<button type="button" class="btn-danger btn-sm" style="flex: 1;" onclick="openReturnModal(${o.orderId})">Вернуть книгу</button>`
              : `<button type="button" class="btn-outline btn-sm" disabled style="flex: 1; opacity: 0.6; cursor: default;">Возврат оформлен</button>`}
          </div>
        </div>
      </div>
    `;
  }).join("");
}

/* ================= ВОЗВРАТ ================= */

window.openReturnModal = function(orderId) {
  const order = getUserOrders().find(o => o.orderId === orderId);
  if (!order) return;

  document.getElementById("returnOrderId").value = order.orderId;
  document.getElementById("returnBookTitle").textContent =
    `Книга: «${order.bookName}» (заказ от ${order.date})`;
  document.getElementById("returnModal").classList.add("open");
};

window.submitReturn = function(e) {
  e.preventDefault();
  const orderId = Number(document.getElementById("returnOrderId").value);
  const reason = document.getElementById("returnReason").value;
  const method = document.getElementById("returnMethod").value;

  const allOrders = getOrders();
  const idx = allOrders.findIndex(o => o.orderId === orderId);

  if (idx !== -1) {
    allOrders[idx].status = "Возвращена";
    allOrders[idx].returnReason = `${reason} (${method})`;
    setOrders(allOrders);
  }

  closeModals();
  updateMyBooksBadge();
  renderMyBooks();
  showToast("Заявка на возврат книги успешно оформлена!");
};

/* ================= АДМИН-ПАНЕЛЬ ================= */

window.openAdminLogin = function() {
  const adminScreen = document.getElementById("adminScreen");
  if (adminScreen && adminScreen.style.display === "none") {
    document.getElementById("adminLoginModal").classList.add("open");
  }
};

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeModals();
    closeCartDrawer();
  }
  if ((e.ctrlKey && e.key.toLowerCase() === 'b') || (e.ctrlKey && e.key.toLowerCase() === 'и')) {
    e.preventDefault();
    openAdminLogin();
  }
});

window.handleAdminLogin = function(e) {
  e.preventDefault();
  const login = document.getElementById("adminLogin").value.trim();
  const password = document.getElementById("adminPassword").value;

  if (login === ADMIN_LOGIN && password === ADMIN_PASSWORD) {
    closeModals();
    document.getElementById("authScreen").style.display = "none";
    document.getElementById("appScreen").style.display = "none";
    document.getElementById("adminScreen").style.display = "block";

    updateAdminCoverPreview();
    renderAdminDashboard();
    document.getElementById("adminLogin").value = "";
    document.getElementById("adminPassword").value = "";
    showToast("Добро пожаловать в админ-панель!");
  } else {
    showToast("Неверный логин или пароль!");
  }
};

window.logoutAdmin = function() {
  document.getElementById("adminScreen").style.display = "none";
  checkAuth();
  showToast("Вы вышли из админ-панели");
};

window.handleAdminImageUpload = function(input) {
  const file = input.files && input.files[0];
  if (!file) {
    uploadedAdminImageDataUrl = "";
    updateAdminCoverPreview();
    return;
  }
  const reader = new FileReader();
  reader.onload = function(ev) {
    uploadedAdminImageDataUrl = ev.target.result || "";
    updateAdminCoverPreview();
  };
  reader.readAsDataURL(file);
};

window.updateAdminCoverPreview = function() {
  const title = document.getElementById("newBookName").value.trim() || "Название книги";
  const author = document.getElementById("newBookAuthor").value.trim() || "Имя автора";
  const type = document.getElementById("newBookType").value;
  const color = document.getElementById("newBookColor").value || "#4f46e5";
  const urlVal = (document.getElementById("newBookImageUrl")?.value || "").trim();

  const imgEl = document.getElementById("previewCoverImg");
  if (imgEl) {
    imgEl.src = uploadedAdminImageDataUrl || urlVal || generateBookSvgDataUrl({ name: title, color, type });
  }
  document.getElementById("previewTitleText").textContent = title;
  document.getElementById("previewAuthorText").textContent = author;
  document.getElementById("previewTypeBadge").textContent = type;
};

function renderAdminDashboard() {
  renderAdminStats();
  renderAdminOrdersList();
  renderAdminBooksList();
}

function renderAdminStats() {
  const grid = document.getElementById("adminStatsGrid");
  if (!grid) return;

  const orders = getOrders();
  const activeOrders = orders.filter(o => o.status !== "Возвращена");
  const revenue = activeOrders.reduce((sum, o) => sum + (Number(o.price) || 0), 0);

  grid.innerHTML = `
    <div class="stat-pill-card">
      <div class="stat-pill-label">Книг в каталоге</div>
      <div class="stat-pill-value">${allBooks.length}</div>
    </div>
    <div class="stat-pill-card">
      <div class="stat-pill-label">Активных заказов</div>
      <div class="stat-pill-value">${activeOrders.length}</div>
    </div>
    <div class="stat-pill-card">
      <div class="stat-pill-label">Общая выручка</div>
      <div class="stat-pill-value">${revenue} ₽</div>
    </div>
  `;
}

window.changeOrderStatusAdmin = function(orderId, newStatus) {
  const orders = getOrders();
  const idx = orders.findIndex(o => o.orderId === orderId);
  if (idx !== -1) {
    orders[idx].status = newStatus;
    setOrders(orders);
    renderAdminStats();
    showToast("Статус заказа обновлён!");
  }
};

function renderAdminOrdersList() {
  const list = document.getElementById("adminOrdersList");
  if (!list) return;

  const orders = getOrders();
  if (!orders.length) {
    list.innerHTML = '<div style="color: var(--muted); text-align: center; padding: 1rem;">Заказов пока нет.</div>';
    return;
  }

  list.innerHTML = orders.map(o => `
    <div class="admin-book-row">
      <div class="admin-book-info">
        <span class="admin-book-title">«${escapeHtml(o.bookName)}» — ${o.price} ₽</span>
        <span class="admin-book-meta">Покупатель: ${escapeHtml(o.fullName)} (${escapeHtml(o.phone || "")}) • г. ${escapeHtml(o.city)} • ${escapeHtml(o.date)}</span>
      </div>
      <select class="filter-select" style="padding: 0.4rem 2rem 0.4rem 0.7rem;" onchange="changeOrderStatusAdmin(${o.orderId}, this.value)">
        <option value="Куплена / В доставке" ${o.status === "Куплена / В доставке" ? "selected" : ""}>Куплена / В доставке</option>
        <option value="В пути курьером" ${o.status === "В пути курьером" ? "selected" : ""}>В пути курьером</option>
        <option value="Доставлена" ${o.status === "Доставлена" ? "selected" : ""}>Доставлена</option>
        <option value="Возвращена" ${o.status === "Возвращена" ? "selected" : ""}>Возвращена</option>
      </select>
    </div>
  `).join("");
}

window.addNewBook = function(e) {
  e.preventDefault();
  const urlVal = (document.getElementById("newBookImageUrl")?.value || "").trim();

  const newBook = {
    id_books: Date.now(),
    name: document.getElementById("newBookName").value.trim(),
    aftors: [document.getElementById("newBookAuthor").value.trim()],
    dgarnu: document.getElementById("newBookGenres").value.split(",").map(g => g.trim()).filter(g => g),
    data: document.getElementById("newBookYear").value,
    price: Number(document.getElementById("newBookPrice").value),
    color: document.getElementById("newBookColor").value || "#4f46e5",
    imageUrl: uploadedAdminImageDataUrl || urlVal || "",
    type: document.getElementById("newBookType").value,
    rating: Number(document.getElementById("newBookRating").value),
    description: document.getElementById("newBookDesc").value.trim()
  };

  const customBooks = JSON.parse(localStorage.getItem("elibrary_custom_books") || "[]");
  customBooks.push(newBook);
  localStorage.setItem("elibrary_custom_books", JSON.stringify(customBooks));

  allBooks.push(newBook);
  renderAdminDashboard();
  renderSpotlightBanner();
  updateGenres();
  filterBooks();

  e.target.reset();
  uploadedAdminImageDataUrl = "";
  document.getElementById("newBookColor").value = "#4f46e5";
  updateAdminCoverPreview();
  showToast("Книга успешно добавлена!");
};

function renderAdminBooksList() {
  const list = document.getElementById("adminBooksList");
  if (!list) return;

  const customBooks = JSON.parse(localStorage.getItem("elibrary_custom_books") || "[]");

  if (!customBooks.length) {
    list.innerHTML = '<div style="color: var(--muted); text-align: center; padding: 1rem;">Вы еще не добавили ни одной книги.</div>';
    return;
  }

  list.innerHTML = customBooks.map(book => `
    <div class="admin-book-row">
      <div class="admin-book-info">
        <span class="admin-book-title">${escapeHtml(book.name)}</span>
        <span class="admin-book-meta">${escapeHtml((book.aftors || []).join(", "))} • ${book.price} ₽ • ${book.type}</span>
      </div>
      <button type="button" class="btn-danger btn-sm" onclick="deleteBook(${book.id_books})">Удалить</button>
    </div>
  `).join("");
}

window.deleteBook = function(bookId) {
  if (!confirm("Вы уверены, что хотите удалить эту книгу?")) return;

  let customBooks = JSON.parse(localStorage.getItem("elibrary_custom_books") || "[]");
  customBooks = customBooks.filter(b => b.id_books !== bookId);
  localStorage.setItem("elibrary_custom_books", JSON.stringify(customBooks));

  allBooks = allBooks.filter(b => b.id_books !== bookId);
  renderAdminDashboard();
  renderSpotlightBanner();
  updateGenres();
  filterBooks();
  showToast("Книга удалена!");
};

/* ================= ИНИЦИАЛИЗАЦИЯ ================= */

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  checkAuth();
});
