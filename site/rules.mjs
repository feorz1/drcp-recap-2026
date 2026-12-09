export const DEFAULT_TIMEZONE = 'Europe/Moscow';

export const DEFAULT_TOPICS = {
  3239: { id: '3239', rootId: 3239, name: 'Продуктовые и рыночные новости', short: 'Рынок и продукты', color: '#8cb9ed', icon: 'globe', order: 1 },
  3235: { id: '3235', rootId: 3235, name: 'Мероприятия', short: 'Мероприятия', color: '#efb672', icon: 'calendar', order: 2 },
  3237: { id: '3237', rootId: 3237, name: 'Новости наших продуктов', short: 'Наши продукты', color: '#9cd1b7', icon: 'spark', order: 3 },
  3245: { id: '3245', rootId: 3245, name: 'Новости дизайна и UI/UX', short: 'Дизайн и UI/UX', color: '#d793a9', icon: 'pen', order: 4 },
  3233: { id: '3233', rootId: 3233, name: 'Важная информация', short: 'Важная информация', color: '#b6a7ef', icon: 'target', order: 5 },
  3241: { id: '3241', rootId: 3241, name: 'Опросы и вопросы', short: 'Опросы и вопросы', color: '#87bdcc', icon: 'poll', order: 6 },
  3550: { id: '3550', rootId: 3550, name: 'Про нас', short: 'Про нас', color: '#f0a2bb', icon: 'heart', order: 7 },
};

// General / unthreaded posts merge into «Важная информация» (3233)
export const GENERAL_TOPIC = DEFAULT_TOPICS[3233];

export const DEFAULT_TITLE_OVERRIDES = {
  4849: 'Обучающее видео Газпром Бонус',
  4708: 'Летний маршрут с экосистемой',
  4297: 'С чего начинается исследование: какие поля брифа особенно важны',
  3831: '#ПРО_НАС: Дима Завалко — супергерой Экосистемы, который договорился с собой',
  3700: '#ПРО_НАС: Илона Незнамова — Мастер Вкуса и Движения',
};

export const MEDIA_FORMATS = {
  photo: ['Фото', 'фото', 'фото', 'фото'],
  video: ['Видео', 'видео', 'видео', 'видео'],
  round: ['Кружки', 'кружок', 'кружка', 'кружков'],
  album: ['Альбомы', 'альбом', 'альбома', 'альбомов'],
  gif: ['Гифки', 'гифка', 'гифки', 'гифок'],
  document: ['Документы', 'документ', 'документа', 'документов'],
  audio: ['Аудио', 'аудиозапись', 'аудиозаписи', 'аудиозаписей'],
  link: ['Ссылки', 'ссылка', 'ссылки', 'ссылок'],
};

const MARKET_THEME_ALIASES = [
  [/^новые\s+фичи\s+и\s+запуски$/iu, 'Новые фичи и запуски'],
  [/^(?:телеком|мобильные)[\s-]+операторы\s+и\s+mvno$/iu, 'Телеком-операторы и MVNO'],
  [/^лояльность\s+и\s+подписки$/iu, 'Лояльность и подписки'],
  [/^коллаборации\s+и\s+партн[её]рства$/iu, 'Коллаборации и партнёрства'],
  [/^анонсы\s+и\s+итоги\s+конкурентов$/iu, 'Анонсы и итоги конкурентов'],
  [/^карты\s+и\s+транспортные\s+сервисы$/iu, 'Карты и транспортные сервисы'],
  [/^обзоры\s+и\s+исследования$/iu, 'Обзоры и исследования'],
  [/^плат[её]жные\s+технологии$/iu, 'Платёжные технологии'],
  [/^цифры\s+по\s+рынкам\s+и\s+конкурентам$/iu, 'Цифры по рынкам и конкурентам'],
  [/^новости\s+регулятора$/iu, 'Новости регулятора'],
  [/^[мm]\s*&\s*a$/iu, 'M&A и сделки'],
];

const LEADING_DECOR = /^[\s\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0E\uFE0F\u200D\u20E3\u25AA-\u25FE\u2600-\u27BF•·▪▫▸▹►▻→⇒➔➜➡➤➣➢⚡⭐✨🔥💬📌🔹🔸🔴🟠🟡🟢🔵🟣⚫⚪🟤🟥🟧🟨🟩🟦🟪⬛⬜🟫⬇️⬆️➡️⬅️▶️⏸️⏹️🔍🔎📢📣🎬🎥📺🎙️🎧🏆🥇🥈🥉🎯🚀💡🛡️⚙️🎓🎁🎉🎊🎈❄️☃️🧤🚆💳📱⌚️🏦🛒🚗🗺️🧭🌍🌎🌏🗻🛸⚡✏️🍎🛹🛰️🔋☀️🧋🏀🎆🎼📃📶☎️]+/gu;

const PURE_GREETING_RE = /^(?:(?:(?:всем\s+)?(?:привет|приветствую|доброе\s+утро|добрый\s+день|добрый\s+вечер|здра[в]?ствуйте)[\s,!.:—–-]*)?(?:(?:дорогие|уважаемые|любимые|добрые|всем)\s+)?(?:мои\s+)?(?:коллеги|друзья|ребята|команда|девушки|дамы\s+и\s+господа)?[\s,!.:—–-]*(?:(?:всем\s+)?(?:привет|приветствую|доброе\s+утро|добрый\s+день|добрый\s+вечер|здра[в]?ствуйте|на\s+связи|давно\s+не\s+виделись|хорошего\s+дня|отличного\s+дня|всем\s+привет))?[\s,!.:?—–-]*)$/iu;

const GREETING_PREFIX_RE = /^(?:(?:дорогие|уважаемые|любимые)\s+(?:мои\s+)?)?(?:коллеги|друзья|ребята)[,!]\s*(?:(?:всем\s+)?(?:привет|приветствую|доброе\s+утро|добрый\s+день|добрый\s+вечер)[,!.]?\s*)?/iu;

const FILLER_FIRST_LINE_RE = /^(?:https?:\/\/\S+|вышел\s+пост\s+в\s+тг:?|а\s+вы\s+знаете\?\s*не\s+знаете\s*[-—–]\s*мы\s+вам\s+расскажем!?|ну\s+что\s*,?\s*куда\s+отправимся\s+на\s+этот\s+раз\??|мы\s+больше\s+не\s+можем\s+это\s+держать\s+в\s+себе\.?\s*правда\.?\s*пора\s+рассказывать\.?)$/iu;

export function stripLeadingDecor(line) {
  return String(line || '')
    .replace(/\u00A0/g, ' ')
    .replace(LEADING_DECOR, '')
    .replace(/^[\s\-–—•·|/:]+/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeMarketTheme(rawFirstLine) {
  const cleaned = stripLeadingDecor(rawFirstLine).replace(/\s+/g, ' ').trim();
  if (!cleaned || cleaned.length > 55) return null;
  for (const [re, canonical] of MARKET_THEME_ALIASES) {
    if (re.test(cleaned)) return canonical;
  }
  return null;
}

const TRAILING_DECOR = /[\s\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0E\uFE0F\u200D\u20E3\u25AA-\u25FE\u2600-\u27BF]+$/gu;

function isPureGreeting(line) {
  const bare = String(line || '').replace(TRAILING_DECOR, '').trim();
  return !bare || PURE_GREETING_RE.test(bare);
}

export function cleanHeadline(text, maxLen = 104) {
  const lines = String(text || '')
    .replace(/\r/g, '')
    .split('\n')
    .map((line) => stripLeadingDecor(line))
    .filter(Boolean);

  if (!lines.length) return '';

  let chosen = '';
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (isPureGreeting(line)) continue;
    if (FILLER_FIRST_LINE_RE.test(line) && i + 1 < lines.length) continue;
    if (/^https?:\/\/\S+$/i.test(line) && i + 1 < lines.length) continue;
    // Skip market-news sub-theme header line (e.g. "Новые фичи и запуски") when a substantive news line follows
    if (normalizeMarketTheme(line) && i + 1 < lines.length) continue;
    const strippedGreeting = line.replace(GREETING_PREFIX_RE, '').trim();
    if (strippedGreeting.length >= 24) {
      chosen = strippedGreeting.charAt(0).toUpperCase() + strippedGreeting.slice(1);
    } else if (strippedGreeting.length > 0 && i === lines.length - 1) {
      chosen = strippedGreeting.charAt(0).toUpperCase() + strippedGreeting.slice(1);
    } else if (strippedGreeting.length === 0 && i + 1 < lines.length) {
      continue;
    } else {
      chosen = line;
    }
    break;
  }
  if (!chosen) chosen = lines[0];

  chosen = chosen.replace(/\s+/g, ' ').trim();
  if (chosen.length <= maxLen) return chosen;

  const sentenceBreak = chosen.slice(0, maxLen).search(/[.!?]\s+[^.!?]*$/);
  if (sentenceBreak >= 38) return chosen.slice(0, sentenceBreak + 1).trim();

  const cut = chosen.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 40 ? cut.slice(0, lastSpace) : cut).replace(/[\s,:;—–-]+$/, '').trim()}…`;
}

export function buildExcerpt(text, title = '', maxLen = 210) {
  const lines = String(text || '')
    .replace(/\r/g, '')
    .split('\n')
    .map((line) => stripLeadingDecor(line))
    .filter((line) => line && !/^https?:\/\/\S+$/i.test(line));
  if (!lines.length) return '';

  const hadEllipsis = String(title || '').endsWith('…');
  const cleanTitle = String(title || '').replace(/…$/, '').replace(/\s+/g, ' ').trim();
  const normTitle = cleanTitle.toLowerCase();
  const rest = [];
  let strippedLead = false;

  for (const line of lines) {
    if (isPureGreeting(line)) continue;
    const bareLine = line.replace(GREETING_PREFIX_RE, '').replace(/\s+/g, ' ').trim();
    if (!bareLine) continue;
    if (!strippedLead && normTitle) {
      const lowerBare = bareLine.toLowerCase();
      if (lowerBare === normTitle || normTitle.startsWith(lowerBare)) {
        strippedLead = true;
        continue;
      }
      if (lowerBare.startsWith(normTitle)) {
        strippedLead = true;
        if (hadEllipsis) {
          // Title was truncated mid-sentence; continue from next sentence if one exists on the same line
          const tailRaw = bareLine.slice(cleanTitle.length);
          const nextSentence = tailRaw.search(/[.!?]\s+/);
          if (nextSentence >= 0) {
            const after = tailRaw.slice(nextSentence + 1).trim();
            if (after.length >= 16) rest.push(after.charAt(0).toUpperCase() + after.slice(1));
          }
          continue;
        }
        const tail = bareLine.slice(cleanTitle.length).replace(/^[\s.!?:—–-]+/, '').trim();
        if (tail.length >= 16) rest.push(tail.charAt(0).toUpperCase() + tail.slice(1));
        continue;
      }
    }
    rest.push(line);
  }

  const joined = rest.join(' ').replace(/\s+/g, ' ').trim();
  if (joined.length < 16) return '';
  if (joined.length <= maxLen) return joined;
  const cut = joined.slice(0, maxLen - 1);
  const sp = cut.lastIndexOf(' ');
  return `${(sp > 80 ? cut.slice(0, sp) : cut).replace(/[\s,:;—–-]+$/, '').trim()}…`;
}

export const FAREWELL_POST_RE = /мой\s+последн\p{L}*\s+рабоч\p{L}*\s+день/iu;

export function isExcludedMessageText(text) {
  return FAREWELL_POST_RE.test(String(text || ''));
}

// --- Media production (shoots, TV, podcasts, video interviews) ---
const PRODUCTION_EXCLUDE_RE = /дизайн-кейс|ребрендинг|фирменный\s+стиль|выберите\s+название|помогите\s+нам\s+выбрать\s+название|летний\s+маршрут|ивентбанк|билеты\s+на\s+электрич|акция\s+«ключ|формула\s+выгоды|старт\s+рубрики\s+анонсов/iu;

const PODCAST_INTERVIEW_RE = /подкаст[аеуо]?|техно\.логично|«технологично»|"технологично"|мама,?\s*я\s*теперь\s*сео|квартирник[аеу]?\s+у\s+продакта|короткий\s+разговор|телеканал[ае]?\s+proбизнес|в\s+новом\s+интервью/iu;

const SHOOT_VIDEO_RE = /съ[её]мк[аиуе]|снимаем\s+обучающий\s+сериал|первом?\s+канал|программы\s+«доброе\s+утро»|а[‑-]ля\s+намедни|праздничное\s+видео\s+с\s+коллегами|трейлер\s*[—–-]\s*короткий|обучающего\s+видео\s+про\s+газпром\s+бонус|подготовила\s+потрясающий\s+ролик\s+к\s+8\s+марта|гпб\s+конфа:\s*как\s+это\s+было|разговор\s+с\s+лидерами\s+продаж/iu;

export function classifyMediaProduction(post) {
  if (!post?.text || post.topicId === '3239') return null;
  const text = post.text;
  if (text.length < 40) return null;
  if (PRODUCTION_EXCLUDE_RE.test(text)) return null;

  if (PODCAST_INTERVIEW_RE.test(text)) {
    const isAnnouncement = /уже\s+на\s+подходе|скоро\s+выйдет|анонс\s+подкаста/iu.test(text);
    const kindLabel = /телеканал|интервью/iu.test(text)
      ? 'ТВ-интервью'
      : /квартирник/iu.test(text)
        ? 'Спецвыпуск / дискуссия'
        : isAnnouncement
          ? 'Анонс подкаста'
          : 'Подкаст';
    return { kind: 'podcast', kindLabel, isAnnouncement };
  }

  if (SHOOT_VIDEO_RE.test(text)) {
    const kindLabel = /первом?\s+канал|программы\s+«доброе\s+утро»/iu.test(text)
      ? 'ТВ-съёмка'
      : /сериал|обучающего\s+видео|трейлер/iu.test(text)
        ? 'Обучающий сериал'
        : /намедни|праздничное\s+видео|ролик\s+к\s+8\s+марта/iu.test(text)
          ? 'Праздничный видеоролик'
          : /лидерами\s+продаж/iu.test(text)
            ? 'Видео-рубрика'
            : 'Видеопродакшн';
    return { kind: 'shoot', kindLabel, isAnnouncement: false };
  }

  return null;
}

// --- Events (conferences, forums, demo days, lectures, business games, trips, awards) ---
const EVENT_SERVICE_EXCLUDE_RE = /календарь\s+мероприятий|график\s+ключевых\s+встреч|обновление\s+графика\s+ключевых\s+встреч|вышел\s+пост\s+в\s+тг|вышла\s+статья\s+на\s+сфере|в\s+статье\s+кирилла\s+когтева\s+для\s+vc\.ru|стал\s+лицом\s+ежегодного\s+опроса|выбирали\s+новых\s+легенд\s+гпб|голосование\s+в\s+конкурсе\s+«народная\s+легенда|до\s+нового\s+года\s+(?:осталось|5\s+окошек)|апрель\s+ожидается|июнь\s+получился|август\s+решил|сентябрь\s+точно\s+не\s+прош[её]л|летний\s+маршрут|дизайн-кейс|ребрендинг|фирменный\s+стиль|апрельский\s+мини-конкурс|тайм-менеджмент|клиентских\s+метрик/iu;

const EVENT_OUTSIDE_3235_RE = /design\s+prosmotr|global\s+fintech\s+awards|лидеры\s+цифровизации|приоритет:\s*цифра|loyalty\s*&\s*cx\s+awards|fintech\s+awards\s+russia|global\s+loyalty\s*&\s*cx|топ-менеджеры\s+газпромбанка\s*[—–-]\s*в\s+числе\s+лучших|выбралась\s+в\s+нижний\s+новгород|день\s+цифровой\s+безопасности/iu;

const EVENT_ANNOUNCEMENT_DUP_RE = /сегодня\s+на\s+delivery\s+bar|приглашают\s+на\s+демо\s+стрима|приглашают\s+на\s+ежеквартальное\s+демо|в\s+конце\s+июля\s+провела\s+демо-день|25\.05\s+в\s+19\.00.*день\s+цифровой\s+безопасности/iu;

export function classifyEvent(post) {
  if (!post?.text || post.topicId === '3239') return null;
  const text = post.text;
  if (text.length < 48 || /^https?:\/\/\S+$/i.test(text.trim())) return null;
  if (EVENT_SERVICE_EXCLUDE_RE.test(text)) return null;
  if (EVENT_ANNOUNCEMENT_DUP_RE.test(text)) return null;

  // Exclude pure shoots/podcasts from Events (except live Квартирник which is a live event + episode)
  const prod = classifyMediaProduction(post);
  if (prod && !/квартирник[аеу]?\s+у\s+продакта/iu.test(text)) return null;

  const inEventsTopic = post.topicId === '3235';
  if (!inEventsTopic && !EVENT_OUTSIDE_3235_RE.test(text)) return null;

  const head = text.slice(0, 260);
  let category = 'Встреча команды';
  if (/преми[яию]|наград[аы]|лауреат|awards|легенда\s+гпб|подарки\s+за\s+дело|лучших\s+управленцев|лидеры\s+цифровизации/iu.test(head)) {
    category = 'Премия и награждение';
  } else if (/демо[\s-]?дн|демо[\s-]?ден|демо\s+эквайринг|демо\s+стрим|delivery\s+bar|квартирник/iu.test(text)) {
    category = 'Демо-день / митап';
  } else if (/конференци|форум|пмэф|finnext|retail\s+tech|banks\s+it\s+day|гпб\s*конф|wecon|global\s+tech|frank\s*rg|prosmotr|дизайн-выходн|финтех\s*х10|цифровая\s+банковская\s+розница|тревелтех|ted\s+talks|нспк/iu.test(text)) {
    category = 'Конференция / форум';
  } else if (/командировк|выездн|гемба|южный\s+тур|уфа|краснодар|дальн(?:ем|ий)\s+восток|сочи|екатеринбург|киров|воронеж|тюмен|нижний\s+новгород|школа\s+премиального|пров[её]л\s+обучение|лекция\s+«пересборка/iu.test(text)) {
    category = 'Выезд и обучение';
  } else if (/студент|фестивал|марафон|кейс-чемпионат|делов(?:ую|ая)\s+игр|школьной|детей|финунивер|рудн|мгу|рэу/iu.test(text)) {
    category = 'Фестивали и образование';
  } else if (/открытый\s+диалог|селекторн|московск(?:ая|ой)\s+(?:сеть|дирекц)|встрече\s+с\s+филиалами|сколково/iu.test(text)) {
    category = 'Встреча команды';
  }

  return { category };
}
