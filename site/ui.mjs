import { MEDIA_FORMATS } from './rules.mjs';

const paths = {
  arrow: 'M6 12h12m-5-5 5 5-5 5',
  back: 'M18 12H6m5 5-5-5 5-5',
  menu: 'M4 7h16M4 12h16M4 17h16',
  upload: 'M12 16V4m-4 4 4-4 4 4M5 15v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4',
  download: 'M12 4v12m-4-4 4 4 4-4M5 16v3a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3',
  search: 'm16 16 4 4m-2.5-9a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z',
  spark: 'M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z',
  calendar: 'M7 3v4m10-4v4M4 10h16M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z',
  close: 'm6 6 12 12M18 6 6 18',
  pen: 'M4 20l5-.9L20 8l-4-4L5 15Zm10-14 4 4',
  camera: 'M4 7h4l2-3h4l2 3h4v13H4Zm8 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  film: 'M4 4h16v16H4Zm4 0v16m8-16v16M4 9h4m-4 6h4m8-6h4m-4 6h4',
  target: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-5 0a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  heart: 'M12 20 4.7 12.7a4.6 4.6 0 0 1 6.5-6.5l.8.8.8-.8a4.6 4.6 0 0 1 6.5 6.5Z',
  sound: 'M4 10v4h4l4 4V6l-4 4Zm11 0a3 3 0 0 1 0 4m2-7a7 7 0 0 1 0 10',
  mute: 'M4 10v4h4l4 4V6l-4 4Zm12 0 4 4m0-4-4 4',
  mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Zm-6 8a6 6 0 0 0 12 0m-6 6v4m-3 0h6',
  round: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-2-12 5 3-5 3V9Z',
  gif: 'M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Zm5 5h2v3H8a2 2 0 0 1 0-4h2m4-1v5m3-5h2m-2 2.5h1.5m-1.5-2.5v5',
  audio: 'M9 18V6l11-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm11-2a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
  doc: 'M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm7 0v5h5M9 13h6M9 17h4',
  poll: 'M6 19v-6m6 6V5m6 14v-9M4 19h16',
  link: 'M10 14a4 4 0 0 1 0-5.7l2.5-2.5a4 4 0 0 1 5.7 5.7l-1.4 1.4M14 10a4 4 0 0 1 0 5.7l-2.5 2.5a4 4 0 0 1-5.7-5.7l1.4-1.4',
  refresh: 'M20 12a8 8 0 1 1-2.3-5.6L20 9m0-5v5h-5',
  play: 'M8 5.5v13l10-6.5Z',
  pause: 'M7 5h3.5v14H7Zm6.5 0H17v14h-3.5Z',
  folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18',
  star: 'm12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9Z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v4l3 2',
  layers: 'm12 3 9 4.5-9 4.5L3 7.5 12 3Zm-9 9 9 4.5 9-4.5M3 16.5 12 21l9-4.5',
  tv: 'M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Zm4 14h8m-4-3v3',
  trophy: 'M8 4h8v5a4 4 0 0 1-8 0V4Zm-4 1h4v3a3 3 0 0 1-4-3Zm16 0h-4v3a3 3 0 0 0 4-3ZM12 13v5m-4 2h8',
};

export const formatIconMap = {
  photo: 'camera',
  video: 'film',
  round: 'round',
  album: 'layers',
  poll: 'poll',
  gif: 'gif',
  document: 'doc',
  audio: 'audio',
  link: 'link',
};

export function icon(name, size = 20) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name] || paths.spark}"/></svg>`;
}

export function formatIcon(key, size = 18) {
  return icon(formatIconMap[key] || 'spark', size);
}

export const e = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const n = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 }).format;
export const pct = (value) => `${n((Number(value) || 0) * 100)}%`;

export const shortMonth = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
export const months = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
export const week = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
export const weekFull = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];

export const clockLabel = (h) => `${String(h).padStart(2, '0')}:00`;
export const monthLabel = (key, year = '') => `${months[Number(key.slice(5, 7)) - 1]}${year && key.slice(0, 4) !== year ? ` ${key.slice(0, 4)}` : ''}`;

export function dateLabel(key, withYear = false) {
  if (!key) return '—';
  return new Intl.DateTimeFormat('ru-RU', {
    dateStyle: withYear ? 'long' : undefined,
    day: withYear ? undefined : 'numeric',
    month: withYear ? undefined : 'long',
    timeZone: 'UTC',
  }).format(new Date(`${key}T00:00:00Z`)).replace(/ г\.$/, '');
}

export function periodLabel(r) {
  if (!r?.start) return '—';
  const crossYear = Boolean(r.dateThrough && r.start.slice(0, 4) !== r.dateThrough.slice(0, 4));
  if (!r.dateThrough || r.start === r.dateThrough) return dateLabel(r.start, true);
  return `${dateLabel(r.start, crossYear)} – ${dateLabel(r.dateThrough, crossYear)}`;
}

export function plural(count, one, few, many) {
  const value = Math.abs(Number(count) || 0);
  if (!Number.isInteger(value)) return few;
  const mod100 = value % 100;
  const mod10 = mod100 % 10;
  if (mod100 > 10 && mod100 < 20) return many;
  if (mod10 === 1) return one;
  if (mod10 > 1 && mod10 < 5) return few;
  return many;
}

export function postsWord(count) {
  return `${n(count)} ${plural(count, 'публикация', 'публикации', 'публикаций')}`;
}

export function reactionsWord(count) {
  return `${n(count)} ${plural(count, 'реакция', 'реакции', 'реакций')}`;
}

export const chapters = [
  ['cover', 'Обложка', 'frost'],
  ['quiz', 'Редакционный квиз', 'gold'],
  ['numbers', 'Год в цифрах', 'gold'],
  ['pulse', 'Пульс редакции', 'night'],
  ['reactions', 'Реакции года', 'berry'],
  ['formats', 'Фото, видео и кружки', 'berry'],
  ['rubrics', 'Топ по рубрикам', 'ice'],
  ['rubric-top', 'Топ статей по рубрикам', 'frost'],
  ['dictionary', 'Словарь канала', 'ice'],
  ['readers', 'Выбор читателей', 'berry'],
  ['events', 'Мероприятия года', 'frost'],
  ['production', 'Съёмки, подкасты и эфиры', 'night'],
  ['themes', 'Главные темы рынка', 'ice'],
  ['timeline', 'Таймлайн года', 'night'],
  ['summary', 'Итоги редакции', 'gold'],
];

export function rubricRanking(r, mode) {
  const key = ['posts', 'reactions', 'avgReactions'].includes(mode) ? mode : 'posts';
  return [...r.rubrics].sort((a, b) => b[key] - a[key] || b.posts - a.posts);
}

export function dictionarySelection(r, s) {
  const scope = r.rubrics.find((rub) => rub.id === s.wordTopic);
  const words = r.lexicon?.[scope?.id || 'all'] || [];
  const selected = words.find((w) => w.word === s.word) || words[0];
  const peak = selected ? Math.max(...selected.monthly) : 0;
  return { scope, words, selected, peak };
}

export function readerSelection(r, s) {
  const list = r.polls?.readerPolls?.length ? r.polls.readerPolls : (r.polls?.top || []).slice(0, 3);
  const poll = list[s.pollIdx] || list[0];
  const multiple = poll && poll.answers.reduce((sum, ans) => sum + ans.voters, 0) > poll.totalVoters;
  return { list, poll, multiple };
}

export function detailSummary(label, markup) {
  return `<details class="fold"><summary>${e(label)}</summary><div class="fold-body">${markup}</div></details>`;
}

export function table(headers, rows, caption = '') {
  if (!rows.length) return '<p class="muted">Нет записей для этой выборки.</p>';
  return `<div class="table-wrap"><table>${caption ? `<caption>${e(caption)}</caption>` : ''}<thead><tr>${headers.map((value) => `<th scope="col">${e(value)}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((value, i) => (i ? `<td>${e(value)}</td>` : `<th scope="row">${e(value)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
}

export function formatReactionPills(topReactions = []) {
  if (!topReactions?.length) return '';
  return topReactions.slice(0, 4).map(([emoji, count]) => `<span class="ed-react-pill"><span class="emoji-glyph">${e(emoji)}</span> ${n(count)}</span>`).join('');
}

export const timelineKey = (item) => `${item.id}|${item.date}`;

export function timelineItems(r, filter = 'all', hidden = null) {
  const hiddenSet = hidden?.length ? new Set(hidden) : null;
  const raw = (r.timeline || []).filter((item) => {
    if (hiddenSet?.has(timelineKey(item))) return false;
    if (filter && filter !== 'all' && item.topicId !== filter) return false;
    return true;
  });
  if (!raw.length) return [];
  const minGap = raw.length > 1 ? Math.min(0.055, 0.88 / (raw.length - 1)) : 0;
  const positions = raw.map((item) => 0.04 + Math.max(0, Math.min(1, item.pos ?? 0.5)) * 0.92);
  for (let i = 1; i < positions.length; i++) {
    if (positions[i] - positions[i - 1] < minGap) positions[i] = positions[i - 1] + minGap;
  }
  if (positions.at(-1) > 0.96) {
    positions[positions.length - 1] = 0.96;
    for (let i = positions.length - 2; i >= 0; i--) {
      if (positions[i + 1] - positions[i] < minGap) positions[i] = positions[i + 1] - minGap;
    }
  }
  return raw.map((item, idx) => ({
    ...item,
    key: timelineKey(item),
    idx,
    visualPos: Math.max(0.04, Math.min(0.96, positions[idx])),
    when: `${dateLabel(item.date)}${item.stamp ? `, ${item.stamp.slice(11)}` : ''}`,
  }));
}

export function timelineActivity(r, bins = 36) {
  const out = Array(bins).fill(0);
  const startMs = Date.parse(`${r.start}T00:00:00Z`);
  const endMs = Math.max(startMs + 86400000, Date.parse(`${r.end}T00:00:00Z`));
  if (r.daily?.length) {
    for (const [key, count] of r.daily) {
      const t = (Date.parse(`${key}T12:00:00Z`) - startMs) / (endMs - startMs);
      const idx = Math.max(0, Math.min(bins - 1, Math.floor(t * bins)));
      out[idx] += count;
    }
  } else if (r.month?.length) {
    for (let i = 0; i < bins; i++) {
      out[i] = r.month[Math.min(r.month.length - 1, Math.floor((i / bins) * r.month.length))].count;
    }
  }
  const max = Math.max(...out, 1);
  return out.map((v) => (v ? Math.max(12, Math.round((v / max) * 100)) : 6));
}

export function timelineTicks(r) {
  if (r.month?.length >= 4) {
    const count = r.month.length <= 6 ? r.month.length : 6;
    return Array.from({ length: count }, (_, i) => {
      const m = r.month[Math.round((i * (r.month.length - 1)) / (count - 1))];
      return shortMonth[Number(m.key.slice(5, 7)) - 1];
    });
  }
  if (!r.start) return [];
  if (!r.dateThrough || r.start === r.dateThrough) return [dateLabel(r.start)];
  return [dateLabel(r.start), dateLabel(r.dateThrough)];
}

export function summaryStats(r) {
  const peakMonth = [...(r.month || [])].sort((a, b) => b.count - a.count)[0];
  const topEmoji = r.reactions?.top?.[0]?.[0];
  return [
    [n(r.total), plural(r.total, 'публикация', 'публикации', 'публикаций')],
    [n(r.reactions?.total || 0), plural(r.reactions?.total || 0, 'реакция', 'реакции', 'реакций')],
    [n(r.formats?.photo?.count || 0), 'фото в ленте'],
    [n(r.formats?.video?.count || 0), 'видео'],
    [n(r.formats?.round?.count || 0), plural(r.formats?.round?.count || 0, 'кружок', 'кружка', 'кружков')],
    [n(r.events?.total || 0), plural(r.events?.total || 0, 'мероприятие', 'мероприятия', 'мероприятий')],
    [n(r.production?.total || 0), plural(r.production?.total || 0, 'съёмка и эфир', 'съёмки и эфира', 'съёмок и эфиров')],
    [n(r.rubrics?.length || 0), plural(r.rubrics?.length || 0, 'рубрика', 'рубрики', 'рубрик')],
    [n(r.activeDays || 0), plural(r.activeDays || 0, 'день с постами', 'дня с постами', 'дней с постами')],
    ...(peakMonth ? [[monthLabel(peakMonth.key, r.year), 'пиковый месяц']] : []),
    [weekFull[r.peakWeekday ?? 4], 'главный день'],
    ...(topEmoji ? [[topEmoji, 'эмодзи № 1']] : []),
  ];
}

export function buildQuiz(r) {
  if (!r?.total) return [];
  const questions = [];

  // 1. Top reaction emoji
  const topEmojis = r.reactions?.top || [];
  if (topEmojis.length >= 4 && topEmojis[0][1] > topEmojis[1][1]) {
    const [bestGlyph, bestCount, bestShare] = topEmojis[0];
    const options = topEmojis.slice(0, 4).map(([glyph]) => [glyph, glyph]);
    questions.push({
      kind: 'emoji',
      prompt: 'Какую реакцию читатели канала ставили чаще всего?',
      options,
      correct: bestGlyph,
      fact: `${bestGlyph} заняла первое место: ${reactionsWord(bestCount)} (${pct(bestShare)} всех реакций).`,
      context: {
        label: 'На основании чего',
        basis: `Сравниваем все ${n(r.reactions.total)} реакций на публикациях канала за ${r.year} год.`,
        rows: topEmojis.slice(0, 4).map(([glyph, count, share], idx) => [`${idx + 1} место · ${glyph}`, `${n(count)} (${pct(share)})`]),
      },
    });
  }

  // 2. Most productive weekday
  const wdRanking = (r.weekdays || []).map((count, i) => ({ i, name: weekFull[i], count })).sort((a, b) => b.count - a.count);
  if (wdRanking.length >= 4 && wdRanking[0].count > wdRanking[1].count) {
    const best = wdRanking[0];
    const options = wdRanking.slice(0, 4).sort((a, b) => a.i - b.i).map((d) => [String(d.i), d.name]);
    const zeroDays = wdRanking.filter((d) => d.count === 0).map((d) => d.name.toLowerCase());
    questions.push({
      kind: 'weekday',
      prompt: 'В какой день недели редакция публиковала больше всего материалов?',
      options,
      correct: String(best.i),
      fact: `${best.name} — главный день недели: ${postsWord(best.count)} (${pct(best.count / r.total)}).`,
      context: {
        label: 'На основании чего',
        basis: `Считаем логические публикации по дням недели (${r.timezone}). Главный час выхода новостей — ${clockLabel(r.peakHour)}.`,
        rows: wdRanking.slice(0, 3).map((d, idx) => [`${idx + 1} место · ${d.name}`, `${postsWord(d.count)} (${pct(d.count / r.total)})`]),
      },
    });
  }

  // 3. Peak month
  const sortedMonths = [...(r.month || [])].filter((m) => m.count > 0).sort((a, b) => b.count - a.count);
  if (sortedMonths.length >= 4 && sortedMonths[0].count > sortedMonths[1].count) {
    const best = sortedMonths[0];
    const options = sortedMonths.slice(0, 4).sort((a, b) => a.key.localeCompare(b.key)).map((m) => [m.key, monthLabel(m.key, r.year)]);
    questions.push({
      kind: 'month',
      prompt: 'Какой месяц стал самым насыщенным по числу публикаций?',
      options,
      correct: best.key,
      fact: `${monthLabel(best.key, r.year)} вышел на первое место — ${postsWord(best.count)} (${pct(best.count / r.total)} года).`,
      context: {
        label: 'На основании чего',
        basis: 'Сравниваем число сгруппированных публикаций по месяцам (альбомы считаются как 1 публикация).',
        rows: [
          ...(best.peak ? [[`Пик месяца · ${dateLabel(best.peak.key)}`, postsWord(best.peak.count)]] : []),
          ...sortedMonths.slice(1, 3).map((m, idx) => [`${idx + 2} место · ${monthLabel(m.key, r.year)}`, postsWord(m.count)]),
        ],
      },
    });
  }

  // 4. Top internal rubric by total reactions (excluding external market news 3239)
  const internalRubrics = [...(r.rubrics || [])].filter((rub) => rub.id !== '3239' && rub.posts >= 5).sort((a, b) => b.reactions - a.reactions);
  if (internalRubrics.length >= 4 && internalRubrics[0].reactions > internalRubrics[1].reactions) {
    const best = internalRubrics[0];
    const options = internalRubrics.slice(0, 4).sort((a, b) => a.name.localeCompare(b.name, 'ru')).map((rub) => [rub.id, rub.short]);
    questions.push({
      kind: 'rubric',
      prompt: 'Какая внутренняя рубрика (кроме рыночных новостей) собрала больше всего реакций?',
      options,
      correct: best.id,
      fact: `«${best.name}» — лидер среди внутренних рубрик: ${reactionsWord(best.reactions)} на ${postsWord(best.posts)}.`,
      context: {
        label: 'На основании чего',
        basis: 'Сравниваем суммарное число реакций во внутренних рубриках канала за год.',
        rows: internalRubrics.slice(0, 4).map((rub, idx) => [`${idx + 1} место · ${rub.short}`, `${reactionsWord(rub.reactions)} (${n(rub.posts)} публ.)`]),
      },
    });
  }

  // 5. Top article of the year
  const topArticles = (r.topPosts || []).filter((p) => p.title.length >= 16);
  const distinctArticles = [];
  const usedDays = new Set();
  for (const post of topArticles) {
    if (distinctArticles.length === 0 || !usedDays.has(post.date)) {
      distinctArticles.push(post);
      usedDays.add(post.date);
    }
    if (distinctArticles.length >= 4) break;
  }
  if (distinctArticles.length >= 4 && distinctArticles[0].reactions > distinctArticles[1].reactions) {
    const best = distinctArticles[0];
    const shorten = (s) => (s.length > 64 ? `${s.slice(0, 62).trim()}…` : s);
    const options = [...distinctArticles].sort((a, b) => a.date.localeCompare(b.date)).map((p) => [String(p.id), shorten(p.title)]);
    questions.push({
      kind: 'article',
      prompt: 'Какая публикация собрала максимум реакций за весь год?',
      options,
      correct: String(best.id),
      fact: `«${best.title}» (${dateLabel(best.date)}) собрала ${reactionsWord(best.reactions)}.`,
      context: {
        label: 'Лидер года',
        basis: `Рубрика «${best.topic}» · ${dateLabel(best.date)} · ${reactionsWord(best.reactions)}.`,
        rows: distinctArticles.slice(1, 3).map((p, idx) => [`${idx + 2} место · ${dateLabel(p.date)}`, `${reactionsWord(p.reactions)} — ${shorten(p.title)}`]),
      },
    });
  }

  // 6. Top market news theme of the year
  const topThemes = (r.marketThemes || []).filter((t) => t.posts > 0);
  if (topThemes.length >= 4 && topThemes[0].posts > topThemes[1].posts) {
    const best = topThemes[0];
    const options = topThemes.slice(0, 4).sort((a, b) => a.name.localeCompare(b.name, 'ru')).map((t) => [t.name, t.name]);
    questions.push({
      kind: 'theme',
      prompt: 'Какая тема чаще всего выходила в рыночных и продуктовых новостях?',
      options,
      correct: best.name,
      fact: `«${best.name}» — главная тема года: ${postsWord(best.posts)} и ${reactionsWord(best.reactions)}.`,
      context: {
        label: 'На основании чего',
        basis: 'Считаем публикации по тематическим заголовкам в рубрике «Продуктовые и рыночные новости».',
        rows: topThemes.slice(0, 4).map((t, idx) => [`${idx + 1} место · ${t.name}`, `${postsWord(t.posts)} (${n(t.reactions)} ♥)`]),
      },
    });
  }

  return questions;
}

export function quizVerdict(right, total) {
  const share = total ? right / total : 0;
  if (share === 1) return { title: 'Стопроцентное попадание!', subtitle: 'Вы точно читаете канал с первой минуты публикации.' };
  if (share >= 0.7) return { title: 'Отличное редакционное чутьё', subtitle: 'Вы в курсе почти всех цифр и рекордов канала за год.' };
  if (share >= 0.4) return { title: 'Уверенный результат', subtitle: 'Дальше покажем всю картину 2026 года в деталях.' };
  return { title: 'Время открытий', subtitle: 'Впереди много любопытных цифр — листайте итоги года.' };
}

export { MEDIA_FORMATS };
