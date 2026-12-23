import {
  DEFAULT_TIMEZONE,
  DEFAULT_TITLE_OVERRIDES,
  DEFAULT_TOPICS,
  GENERAL_TOPIC,
  MEDIA_FORMATS,
  buildExcerpt,
  classifyEvent,
  classifyMediaProduction,
  cleanHeadline,
  isExcludedMessageText,
  normalizeMarketTheme,
} from './rules.mjs';

import { buildLexicon } from './lexicon.mjs';

const DAY_MS = 86400000;

function extractRichText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(extractRichText).join('');
  if (typeof node === 'object') {
    if (Array.isArray(node.blocks)) {
      return node.blocks
        .map((block) => extractRichText(block.text ?? block.items ?? block.rows ?? ''))
        .filter(Boolean)
        .join('\n');
    }
    if (node.text !== undefined) return extractRichText(node.text);
  }
  return '';
}

function countRichLinks(node) {
  if (!node || typeof node !== 'object') return 0;
  if (Array.isArray(node)) return node.reduce((sum, item) => sum + countRichLinks(item), 0);
  let count = node.type === 'url' || node.type === 'text_url' || node.type === 'link' || node.type === 'text_link' ? 1 : 0;
  if (Array.isArray(node.blocks)) count += countRichLinks(node.blocks);
  if (node.text && typeof node.text === 'object') count += countRichLinks(node.text);
  return count;
}

export function extractText(value) {
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value)) {
    return value.map((part) => (typeof part === 'string' ? part : part?.text || '')).join('').trim();
  }
  return '';
}

export function extractMessageText(message) {
  const plain = extractText(message?.text);
  if (plain) return plain;
  if (message?.rich_message) return extractRichText(message.rich_message).trim();
  return '';
}

function countMessageLinks(message) {
  let count = 0;
  if (Array.isArray(message?.text_entities)) {
    for (const entity of message.text_entities) {
      if (entity?.type === 'link' || entity?.type === 'text_link') count++;
    }
  } else if (Array.isArray(message?.text)) {
    for (const part of message.text) {
      if (part && typeof part === 'object' && (part.type === 'link' || part.type === 'text_link')) count++;
    }
  }
  if (message?.rich_message) count += countRichLinks(message.rich_message);
  return count;
}

function parseTimestamp(message) {
  const unix = Number(message?.date_unixtime);
  if (Number.isFinite(unix) && unix > 0) return unix;
  if (typeof message?.date === 'string' && message.date) {
    const parsed = Date.parse(message.date);
    if (Number.isFinite(parsed)) return Math.floor(parsed / 1000);
  }
  return null;
}

function parseDateParts(message) {
  const raw = typeof message?.date === 'string' ? message.date : '';
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (match) {
    const [, y, m, d, hh, mm] = match;
    const key = `${y}-${m}-${d}`;
    const dt = new Date(`${key}T12:00:00Z`);
    const weekday = (dt.getUTCDay() + 6) % 7; // Mon=0 .. Sun=6
    return {
      year: y,
      month: `${y}-${m}`,
      day: key,
      hour: Number(hh),
      minute: Number(mm),
      stamp: `${key} ${hh}:${mm}`,
      weekday,
    };
  }
  const unix = parseTimestamp(message);
  if (!unix) return null;
  const dt = new Date(unix * 1000);
  const y = String(dt.getUTCFullYear());
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  const hh = String(dt.getUTCHours()).padStart(2, '0');
  const mm = String(dt.getUTCMinutes()).padStart(2, '0');
  return {
    year: y,
    month: `${y}-${m}`,
    day: `${y}-${m}-${d}`,
    hour: Number(hh),
    minute: Number(mm),
    stamp: `${y}-${m}-${d} ${hh}:${mm}`,
    weekday: (dt.getUTCDay() + 6) % 7,
  };
}

function isAlbumMedia(message) {
  return Boolean(
    (message.photo
      || message.media_type === 'video_file'
      || message.media_type === 'audio_file'
      || (message.file && !message.media_type && message.mime_type !== 'image/gif'))
    && !message.poll
  );
}

function isSpecialMessage(message) {
  return Boolean(
    message.poll
    || message.media_type === 'video_message'
    || message.media_type === 'sticker'
  );
}

function countWords(text) {
  const matches = String(text || '').match(/[\p{L}\p{N}]+/gu);
  return matches ? matches.length : 0;
}

function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

function normalizeEmoji(raw) {
  if (!raw) return '✨';
  if (raw === '❤') return '❤️';
  if (raw === '❤‍🔥') return '❤️‍🔥';
  return raw;
}

function mediaLabelForPost(post) {
  const parts = [];
  if (post.photos) parts.push(`${post.photos} фото`);
  if (post.videos) parts.push(`${post.videos} видео`);
  if (post.rounds) parts.push(`${post.rounds} кружок`);
  if (post.poll) parts.push('опрос');
  if (post.gifs) parts.push('GIF');
  if (post.documents) parts.push('документ');
  return parts.join(' · ');
}

function buildMonthKeys(startDay, endDay) {
  const keys = [];
  const startYear = Number(startDay.slice(0, 4));
  const startMonth = Number(startDay.slice(5, 7));
  const endYear = Number(endDay.slice(0, 4));
  const endMonth = Number(endDay.slice(5, 7));
  let y = startYear;
  let m = startMonth;
  while (y < endYear || (y === endYear && m <= endMonth)) {
    keys.push(`${y}-${String(m).padStart(2, '0')}`);
    m++;
    if (m > 12) { m = 1; y++; }
  }
  return keys;
}

function redactNamesText(text) {
  // Optional light privacy redaction for full names (First Last / Фамилия Имя) and @handles if requested
  return String(text || '')
    .replace(/@[A-Za-z0-9_]{3,}/g, '@коллега')
    .replace(/\b([А-ЯЁ][а-яё]{2,})\s+([А-ЯЁ][а-яё]{2,}(?:ов|ев|ин|ын|ский|цкий|ова|ева|ина|ына|ская|цкая|ко|ук|юк|ич|ян))\b/gu, 'коллега из команды')
    .replace(/\b([А-ЯЁ][а-яё]{2,}(?:ов|ев|ин|ын|ский|цкий|ова|ева|ина|ына|ская|цкая|ко|ук|юк|ич|ян))\s+([А-ЯЁ][а-яё]{2,})\b/gu, 'коллега из команды');
}

export function buildReport(input, settings = {}) {
  if (!input || typeof input !== 'object' || !Array.isArray(input.messages)) {
    throw new Error('Файл не похож на экспорт Telegram JSON: отсутствует массив messages.');
  }

  const rawList = input.messages;
  const byId = new Map();
  const discoveredTopics = new Map();

  // Seed default topics
  for (const [rootId, meta] of Object.entries(DEFAULT_TOPICS)) {
    discoveredTopics.set(Number(rootId), { ...meta });
  }
  if (settings.topics && typeof settings.topics === 'object') {
    for (const [rootId, meta] of Object.entries(settings.topics)) {
      const idNum = Number(rootId);
      if (Number.isFinite(idNum) && meta?.name) {
        discoveredTopics.set(idNum, {
          id: String(idNum),
          rootId: idNum,
          name: meta.name,
          short: meta.short || meta.name,
          color: meta.color || '#8cb9ed',
          icon: meta.icon || 'spark',
          order: meta.order ?? 99,
        });
      }
    }
  }

  let serviceCount = 0;
  let duplicates = 0;
  let invalidDate = 0;
  let richCount = 0;
  let excludedMessages = 0;
  const excludeMessageIds = new Set(settings.excludeMessageIds || []);
  const uniqueMessages = [];
  const seenIds = new Set();

  for (const msg of rawList) {
    if (!msg || typeof msg !== 'object') continue;
    if (msg.id != null) {
      if (seenIds.has(msg.id)) { duplicates++; continue; }
      seenIds.add(msg.id);
      byId.set(msg.id, msg);
    }
    if (msg.type === 'service') {
      serviceCount++;
      if (msg.action === 'topic_created' && msg.id != null && msg.title && !discoveredTopics.has(msg.id)) {
        discoveredTopics.set(msg.id, {
          id: String(msg.id),
          rootId: msg.id,
          name: msg.title,
          short: msg.title,
          color: '#f0a2bb',
          icon: 'spark',
          order: discoveredTopics.size + 1,
        });
      }
      continue;
    }
    if (msg.type !== 'message') continue;
    if (excludeMessageIds.has(msg.id) || isExcludedMessageText(extractMessageText(msg))) {
      excludedMessages++;
      continue;
    }
    const parts = parseDateParts(msg);
    const ts = parseTimestamp(msg);
    if (!parts || !ts) { invalidDate++; continue; }
    if (msg.rich_message) richCount++;
    uniqueMessages.push({ msg, parts, ts });
  }

  if (!uniqueMessages.length) {
    throw new Error('В выгрузке не найдено ни одного сообщения с корректной датой.');
  }

  uniqueMessages.sort((a, b) => a.ts - b.ts || (a.msg.id || 0) - (b.msg.id || 0));

  // Filter by target year if specified or pick dominant year
  const yearCounts = new Map();
  for (const item of uniqueMessages) {
    yearCounts.set(item.parts.year, (yearCounts.get(item.parts.year) || 0) + 1);
  }
  const targetYear = settings.year
    ? String(settings.year)
    : [...yearCounts.entries()].sort((a, b) => b[1] - a[1])[0][0];

  const periodMessages = uniqueMessages.filter((item) => item.parts.year === targetYear);

  // Resolve topic root ID by walking reply_to_message_id chain
  function resolveTopicId(msg) {
    let cur = msg;
    const visited = new Set();
    while (cur && cur.reply_to_message_id != null && !visited.has(cur.id)) {
      visited.add(cur.id);
      const replyId = cur.reply_to_message_id;
      if (discoveredTopics.has(replyId)) return String(replyId);
      const parent = byId.get(replyId);
      if (!parent) {
        // Unknown root ID created before export window: register dynamically if frequent or treat as general
        return String(replyId);
      }
      cur = parent;
    }
    return GENERAL_TOPIC.id;
  }

  // Ensure any unknown frequent root IDs are registered as topics
  const rootFreq = new Map();
  for (const { msg } of periodMessages) {
    const tid = resolveTopicId(msg);
    if (tid !== GENERAL_TOPIC.id && !discoveredTopics.has(Number(tid))) {
      rootFreq.set(tid, (rootFreq.get(tid) || 0) + 1);
    }
  }
  for (const [tid, count] of rootFreq) {
    if (count >= 3) {
      discoveredTopics.set(Number(tid), {
        id: tid,
        rootId: Number(tid),
        name: `Рубрика #${tid}`,
        short: `Рубрика #${tid}`,
        color: '#a4d4c4',
        icon: 'spark',
        order: discoveredTopics.size + 1,
      });
    }
  }

  // Group raw messages into logical publications (merging Telegram multi-media albums cleanly)
  const rawGroups = [];
  for (const entry of periodMessages) {
    const { msg, ts } = entry;
    let topicId = resolveTopicId(msg);
    if (topicId !== GENERAL_TOPIC.id && !discoveredTopics.has(Number(topicId))) {
      topicId = GENERAL_TOPIC.id;
    }
    const text = extractMessageText(msg);
    const hasText = text.length > 0;
    const special = isSpecialMessage(msg);
    const albumM = isAlbumMedia(msg);
    const prev = rawGroups.at(-1);
    const sameTopic = prev && prev.topicId === topicId && !prev.special;
    const sameTopicClose = sameTopic && (ts - prev.lastTs) <= 2;
    // Also merge an uncaptioned standalone video with its immediate text caption about that video (e.g. #3598 + #3599)
    const isDelayedVideoCaption = Boolean(
      sameTopic
      && !special
      && hasText
      && !albumM
      && !prev.hasText
      && prev.items.length === 1
      && prev.items[0].msg.media_type === 'video_file'
      && (ts - prev.lastTs) <= 200
      && /ролик|видео/iu.test(text)
    );

    if (special) {
      rawGroups.push({ topicId, firstTs: ts, lastTs: ts, special: true, items: [entry], hasText, hasMedia: albumM });
    } else if (!hasText && albumM && sameTopicClose && (prev.hasMedia || ts === prev.lastTs)) {
      prev.items.push(entry);
      prev.lastTs = ts;
      prev.hasMedia = true;
    } else if ((hasText && sameTopicClose && !prev.hasText && prev.hasMedia && (ts - prev.firstTs) <= 2) || isDelayedVideoCaption) {
      prev.items.push(entry);
      prev.lastTs = ts;
      prev.hasText = true;
      if (albumM) prev.hasMedia = true;
    } else {
      rawGroups.push({ topicId, firstTs: ts, lastTs: ts, special: false, items: [entry], hasText, hasMedia: albumM });
    }
  }

  const redact = settings.redactNames === true;
  const hideExcerpts = settings.hideExcerpts === true;
  const titleOverrides = { ...DEFAULT_TITLE_OVERRIDES, ...(settings.titleOverrides || {}) };
  const excludeEventIds = new Set(settings.excludeEventIds || []);
  const excludeProductionIds = new Set(settings.excludeProductionIds || []);

  // Build normalized logical publications + raw media counters
  const startDay = periodMessages[0].parts.day;
  const endDay = periodMessages.at(-1).parts.day;
  const monthKeys = buildMonthKeys(startDay, endDay);
  const monthIndex = new Map(monthKeys.map((k, i) => [k, i]));

  const formatMonthly = {};
  const formatTotals = {};
  for (const key of Object.keys(MEDIA_FORMATS)) {
    formatTotals[key] = 0;
    formatMonthly[key] = Array(monthKeys.length).fill(0);
  }

  const monthStats = monthKeys.map((key) => ({
    key,
    count: 0,
    rawCount: 0,
    reactions: 0,
    photos: 0,
    videos: 0,
    rounds: 0,
    albums: 0,
    daily: new Map(),
    topics: new Map(),
  }));

  let totalLinks = 0;
  let totalEdited = 0;
  let totalReactions = 0;
  let customReactions = 0;
  let postsWithReactions = 0;
  const reactionEmojiMap = new Map();
  const dailyMap = new Map();
  const weekdays = Array(7).fill(0);
  const hours = Array(24).fill(0);
  const heat = Array(168).fill(0);
  const textLengths = [];
  let totalChars = 0;
  let totalWords = 0;
  let maxAlbum = 1;
  let longestPost = null;

  const rubricMap = new Map();
  for (const meta of [...discoveredTopics.values(), GENERAL_TOPIC]) {
    rubricMap.set(meta.id, {
      ...meta,
      posts: 0,
      rawMessages: 0,
      reactions: 0,
      photos: 0,
      videos: 0,
      rounds: 0,
      polls: 0,
      allPosts: [],
    });
  }

  const marketThemesMap = new Map();
  const allPolls = [];
  const logicalPosts = [];

  for (const group of rawGroups) {
    const first = group.items[0];
    const mIdx = monthIndex.get(first.parts.month);
    const topicMeta = rubricMap.get(group.topicId) || rubricMap.get(GENERAL_TOPIC.id);

    const texts = group.items.map(({ msg }) => extractMessageText(msg)).filter(Boolean);
    const fullText = texts.join('\n\n');
    const reactMap = new Map();
    let reactions = 0;
    let photos = 0;
    let videos = 0;
    let rounds = 0;
    let gifs = 0;
    let documents = 0;
    let audios = 0;
    let links = 0;
    let edited = 0;
    let poll = null;

    for (const { msg } of group.items) {
      if (msg.photo) { photos++; formatTotals.photo++; formatMonthly.photo[mIdx]++; }
      if (msg.media_type === 'video_file') { videos++; formatTotals.video++; formatMonthly.video[mIdx]++; }
      if (msg.media_type === 'video_message') { rounds++; formatTotals.round++; formatMonthly.round[mIdx]++; }
      if (msg.media_type === 'animation' || msg.mime_type === 'image/gif') { gifs++; formatTotals.gif++; formatMonthly.gif[mIdx]++; }
      if (msg.media_type === 'audio_file') { audios++; formatTotals.audio++; formatMonthly.audio[mIdx]++; }
      if (msg.file && !msg.media_type && !msg.photo && msg.mime_type !== 'image/gif') {
        documents++; formatTotals.document++; formatMonthly.document[mIdx]++;
      }
      if (msg.poll) {
        poll = msg.poll;
      }
      const msgLinks = countMessageLinks(msg);
      if (msgLinks) {
        links += msgLinks;
        totalLinks += msgLinks;
        formatTotals.link += msgLinks;
        formatMonthly.link[mIdx] += msgLinks;
      }
      if (msg.edited || msg.edited_unixtime) {
        edited++;
        totalEdited++;
      }
      for (const r of msg.reactions || []) {
        const c = Number(r?.count) || 0;
        if (!c) continue;
        reactions += c;
        totalReactions += c;
        if (r.emoji) {
          const glyph = normalizeEmoji(r.emoji);
          reactMap.set(glyph, (reactMap.get(glyph) || 0) + c);
          reactionEmojiMap.set(glyph, (reactionEmojiMap.get(glyph) || 0) + c);
        } else {
          customReactions += c;
        }
      }
    }

    const isAlbum = group.items.length > 1;
    if (isAlbum) {
      formatTotals.album++;
      formatMonthly.album[mIdx]++;
      if (group.items.length > maxAlbum) maxAlbum = group.items.length;
    }

    if (reactions > 0) postsWithReactions++;

    // Update monthly, daily, weekday, hour stats (by logical publication)
    const ms = monthStats[mIdx];
    ms.count++;
    ms.rawCount += group.items.length;
    ms.reactions += reactions;
    ms.photos += photos;
    ms.videos += videos;
    ms.rounds += rounds;
    if (isAlbum) ms.albums++;
    ms.daily.set(first.parts.day, (ms.daily.get(first.parts.day) || 0) + 1);
    ms.topics.set(topicMeta.id, (ms.topics.get(topicMeta.id) || 0) + 1);

    dailyMap.set(first.parts.day, (dailyMap.get(first.parts.day) || 0) + 1);
    weekdays[first.parts.weekday]++;
    hours[first.parts.hour]++;
    heat[first.parts.weekday * 24 + first.parts.hour]++;

    const overrideMatch = group.items.find(({ msg }) => titleOverrides[msg.id] || titleOverrides[String(msg.id)]);
    const rawTitle = (overrideMatch ? (titleOverrides[overrideMatch.msg.id] || titleOverrides[String(overrideMatch.msg.id)]) : '')
      || (poll ? cleanHeadline(extractText(poll.question)) : cleanHeadline(fullText))
      || (rounds ? 'Видеокружок с места событий' : videos ? 'Видеопубликация' : photos ? 'Фотоподборка' : 'Публикация канала');
    const title = redact ? redactNamesText(rawTitle) : rawTitle;
    const rawExcerpt = hideExcerpts ? '' : (poll ? '' : buildExcerpt(fullText, rawTitle));
    const excerpt = redact ? redactNamesText(rawExcerpt) : rawExcerpt;

    const chars = fullText.length;
    const words = countWords(fullText);
    if (chars > 0) {
      textLengths.push(chars);
      totalChars += chars;
      totalWords += words;
      if (!longestPost || chars > longestPost.chars) {
        longestPost = {
          id: first.msg.id,
          date: first.parts.day,
          topicId: topicMeta.id,
          topic: topicMeta.short,
          title,
          chars,
          words,
          reactions,
        };
      }
    }

    const topReactions = [...reactMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);

    const post = {
      id: first.msg.id,
      date: first.parts.day,
      stamp: first.parts.stamp,
      ts: first.ts,
      month: first.parts.month,
      topicId: topicMeta.id,
      topic: topicMeta.name,
      topicShort: topicMeta.short,
      color: topicMeta.color,
      text: fullText,
      title,
      excerpt,
      chars,
      words,
      reactions,
      topReactions,
      mediaCount: group.items.length,
      photos,
      videos,
      rounds,
      gifs,
      documents,
      audios,
      links,
      edited,
      poll,
      mediaLabel: mediaLabelForPost({ photos, videos, rounds, poll, gifs, documents }),
    };

    logicalPosts.push(post);

    // Update rubric stats
    topicMeta.posts++;
    topicMeta.rawMessages += group.items.length;
    topicMeta.reactions += reactions;
    topicMeta.photos += photos;
    topicMeta.videos += videos;
    topicMeta.rounds += rounds;
    if (poll) topicMeta.polls++;
    topicMeta.allPosts.push(post);

    // Market news sub-themes (topic 3239)
    if (topicMeta.id === '3239' && fullText) {
      const firstLine = fullText.split('\n').map((l) => l.trim()).find(Boolean) || '';
      const theme = normalizeMarketTheme(firstLine);
      if (theme) {
        const entry = marketThemesMap.get(theme) || { name: theme, posts: 0, reactions: 0 };
        entry.posts++;
        entry.reactions += reactions;
        marketThemesMap.set(theme, entry);
      }
    }

    // Polls
    if (poll) {
      const question = cleanHeadline(extractText(poll.question), 140) || 'Опрос канала';
      const totalVoters = Number(poll.total_voters) || 0;
      const answers = (poll.answers || []).map((ans) => {
        const textClean = stripAnswerDecor(extractText(ans.text));
        const voters = Number(ans.voters) || 0;
        return { text: redact ? redactNamesText(textClean) : textClean, voters, share: totalVoters ? voters / totalVoters : 0 };
      }).sort((a, b) => b.voters - a.voters);
      allPolls.push({
        id: first.msg.id,
        date: first.parts.day,
        topicId: topicMeta.id,
        topic: topicMeta.short,
        question: redact ? redactNamesText(question) : question,
        totalVoters,
        answers,
      });
    }
  }

  // Active days, peak day, streak, longest gap
  const sortedDays = [...dailyMap.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  let peakDay = null;
  for (const [key, count] of sortedDays) {
    if (!peakDay || count > peakDay.count) peakDay = { key, count };
  }
  let streak = 0;
  let currentStreak = 0;
  let prevDayMs = null;
  let longestGapMs = 0;
  for (const [key] of sortedDays) {
    const ms = Date.parse(`${key}T00:00:00Z`);
    if (prevDayMs !== null) {
      const diff = ms - prevDayMs;
      if (diff === DAY_MS) currentStreak++;
      else {
        currentStreak = 1;
        if (diff > longestGapMs) longestGapMs = diff;
      }
    } else {
      currentStreak = 1;
    }
    if (currentStreak > streak) streak = currentStreak;
    prevDayMs = ms;
  }

  const packPost = (p) => ({
    id: p.id,
    date: p.date,
    stamp: p.stamp,
    topicId: p.topicId,
    topic: p.topicShort,
    topicFull: p.topic,
    color: p.color,
    title: p.title,
    excerpt: p.excerpt,
    reactions: p.reactions,
    topReactions: p.topReactions,
    mediaCount: p.mediaCount,
    mediaLabel: p.mediaLabel,
  });

  // Finalize months
  const monthsOut = monthStats.map((ms) => {
    let mPeak = null;
    for (const [dayKey, c] of ms.daily.entries()) {
      if (!mPeak || c > mPeak.count) mPeak = { key: dayKey, count: c };
    }
    const topTopicEntry = [...ms.topics.entries()].sort((a, b) => b[1] - a[1])[0];
    return {
      key: ms.key,
      count: ms.count,
      rawCount: ms.rawCount,
      reactions: ms.reactions,
      photos: ms.photos,
      videos: ms.videos,
      rounds: ms.rounds,
      albums: ms.albums,
      peak: mPeak,
      topTopic: topTopicEntry ? rubricMap.get(topTopicEntry[0])?.short || '' : '',
    };
  });

  // Finalize rubrics
  const rubrics = [...rubricMap.values()]
    .filter((r) => r.posts > 0)
    .sort((a, b) => b.posts - a.posts || a.order - b.order)
    .map((r) => {
      const ranked = [...r.allPosts]
        .filter((p) => p.reactions > 0 && p.text.length > 12)
        .sort((a, b) => b.reactions - a.reactions || b.chars - a.chars);
      const fallback = ranked.length ? ranked : [...r.allPosts].sort((a, b) => b.reactions - a.reactions);
      let topList = fallback.slice(0, 12).map(packPost);
      // Merge #3283 and #4499 («Легенды ГПБ») into a single combined entry in Мероприятия (3235) top articles
      if (r.id === '3235') {
        const idxA = topList.findIndex((p) => p.id === 3283);
        const idxB = topList.findIndex((p) => p.id === 4499);
        if (idxA >= 0 && idxB >= 0) {
          const pA = topList[idxA];
          const pB = topList[idxB];
          const mergedReactMap = new Map();
          for (const [em, cnt] of [...(pA.topReactions || []), ...(pB.topReactions || [])]) {
            mergedReactMap.set(em, (mergedReactMap.get(em) || 0) + cnt);
          }
          const merged = {
            ...pB,
            id: pA.id,
            title: 'Легенды ГПБ: статьи на Сфере и поддержка коллег',
            dateText: '23 января и 28 июля',
            mediaLabel: '2 публикации',
            reactions: pA.reactions + pB.reactions,
            topReactions: [...mergedReactMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5),
          };
          topList = [merged, ...topList.filter((p) => p.id !== 3283 && p.id !== 4499)]
            .sort((a, b) => b.reactions - a.reactions);
        }
      }
      return {
        id: r.id,
        rootId: r.rootId,
        name: r.name,
        short: r.short,
        color: r.color,
        icon: r.icon,
        posts: r.posts,
        rawMessages: r.rawMessages,
        reactions: r.reactions,
        avgReactions: r.posts ? Number((r.reactions / r.posts).toFixed(1)) : 0,
        share: logicalPosts.length ? r.posts / logicalPosts.length : 0,
        photos: r.photos,
        videos: r.videos,
        rounds: r.rounds,
        polls: r.polls,
        topPosts: topList.slice(0, 10),
      };
    });

  // Absolute top posts of the year (prefer substantive posts with text)
  const topPosts = [...logicalPosts]
    .filter((p) => p.text.length > 15 && p.reactions > 0)
    .sort((a, b) => b.reactions - a.reactions || b.chars - a.chars)
    .slice(0, 15)
    .map(packPost);

  // Events extraction
  const eventItems = [];
  for (const post of logicalPosts) {
    if (excludeEventIds.has(post.id)) continue;
    const classified = classifyEvent(post);
    if (!classified) continue;
    eventItems.push({
      ...packPost(post),
      category: classified.category,
    });
  }
  const eventCatCounts = new Map();
  for (const ev of eventItems) {
    eventCatCounts.set(ev.category, (eventCatCounts.get(ev.category) || 0) + 1);
  }
  // Rank featured events by reactions descending (not chronological)
  const featuredEvents = [...eventItems]
    .sort((a, b) => b.reactions - a.reactions || b.date.localeCompare(a.date))
    .slice(0, 10);

  // Media production (shoots, TV, podcasts, interviews), ranked by reactions descending
  const productionItems = [];
  for (const post of logicalPosts) {
    if (excludeProductionIds.has(post.id)) continue;
    const classified = classifyMediaProduction(post);
    if (!classified) continue;
    productionItems.push({
      ...packPost(post),
      kind: classified.kind,
      kindLabel: classified.kindLabel,
      isAnnouncement: classified.isAnnouncement,
    });
  }
  productionItems.sort((a, b) => b.reactions - a.reactions || b.date.localeCompare(a.date));
  const shootsCount = productionItems.filter((item) => item.kind === 'shoot').length;
  const podcastsCount = productionItems.filter((item) => item.kind === 'podcast').length;

  // Polls summary
  const pollsSorted = [...allPolls].sort((a, b) => b.totalVoters - a.totalVoters || a.date.localeCompare(b.date));
  const readerFavorites = pollsSorted.find((p) => /какие\s+рубрики\s+вам\s+наиболее\s+интересны/iu.test(p.question)) || null;
  const readerPolls = [readerFavorites,
    pollsSorted.find((p) => /что\s+вам\s+нравится\s+в\s+наших\s+рубриках/iu.test(p.question)),
    pollsSorted.find((p) => /что\s+бы\s+вам\s+хотелось\s+улучшить\s+в\s+рубриках/iu.test(p.question)),
  ].filter(Boolean);
  const pollTotalVotes = allPolls.reduce((sum, p) => sum + p.totalVoters, 0);

  // Market themes
  const marketThemes = [...marketThemesMap.values()]
    .sort((a, b) => b.posts - a.posts || b.reactions - a.reactions)
    .map((t) => ({
      name: t.name,
      posts: t.posts,
      reactions: t.reactions,
      avgReactions: t.posts ? Number((t.reactions / t.posts).toFixed(1)) : 0,
    }));

  // Timeline: 14 chronological standout publications balanced across months
  const startMs = Date.parse(`${startDay}T00:00:00Z`);
  const endMs = Math.max(startMs + DAY_MS, Date.parse(`${endDay}T00:00:00Z`));
  const byMonthBest = new Map();
  for (const post of logicalPosts) {
    if (post.text.length < 25 || post.reactions < 10) continue;
    const list = byMonthBest.get(post.month) || [];
    list.push(post);
    byMonthBest.set(post.month, list);
  }
  const timelineSet = new Map();
  for (const mKey of monthKeys) {
    const candidates = (byMonthBest.get(mKey) || []).sort((a, b) => b.reactions - a.reactions);
    if (candidates[0]) timelineSet.set(candidates[0].id, candidates[0]);
  }
  // Fill up to 15 items with next highest-reaction posts across the year
  for (const post of [...logicalPosts].filter((p) => p.text.length >= 25).sort((a, b) => b.reactions - a.reactions)) {
    if (timelineSet.size >= 15) break;
    if (!timelineSet.has(post.id)) timelineSet.set(post.id, post);
  }
  const timeline = [...timelineSet.values()]
    .sort((a, b) => a.ts - b.ts)
    .map((post) => {
      const pMs = Date.parse(`${post.date}T12:00:00Z`);
      const pos = Math.max(0, Math.min(1, (pMs - startMs) / (endMs - startMs)));
      return {
        ...packPost(post),
        pos: Number(pos.toFixed(4)),
      };
    });

  // Top reactions
  const topReactions = [...reactionEmojiMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 14)
    .map(([glyph, count]) => [glyph, count, totalReactions ? Number((count / totalReactions).toFixed(4)) : 0]);

  // Formats object
  const formatsOut = {};
  for (const key of Object.keys(MEDIA_FORMATS)) {
    formatsOut[key] = {
      count: formatTotals[key],
      monthly: formatMonthly[key],
      share: logicalPosts.length ? formatTotals[key] / logicalPosts.length : 0,
    };
  }

  const peakWeekday = weekdays.reduce((best, val, i) => (val > weekdays[best] ? i : best), 0);
  const peakHour = hours.reduce((best, val, i) => (val > hours[best] ? i : best), 0);

  return {
    version: 2,
    kind: 'channel',
    mode: settings.mode || 'local',
    channel: settings.channel || input.name || 'Канал',
    year: targetYear,
    timezone: settings.timezone || DEFAULT_TIMEZONE,
    start: startDay,
    end: endDay,
    dateThrough: endDay,
    cover: settings.useCover !== false,
    narration: settings.narration || 'Рубрики, события, съёмки и главные новости команды, из которых сложился 2026 год',
    rawMessages: periodMessages.length,
    total: logicalPosts.length,
    albums: formatTotals.album,
    albumItems: periodMessages.length - logicalPosts.length,
    maxAlbum,
    activeDays: sortedDays.length,
    streak,
    longestGapDays: longestGapMs ? Math.max(1, Math.round(longestGapMs / DAY_MS) - 1) : 0,
    links: totalLinks,
    edited: totalEdited,
    totalChars,
    totalWords,
    medianLength: median(textLengths),
    longestPost,
    peak: peakDay,
    month: monthsOut,
    daily: sortedDays,
    weekdays,
    peakWeekday,
    hours,
    peakHour,
    heat,
    reactions: {
      total: totalReactions,
      customTotal: customReactions,
      postsWithReactions,
      avgPerPost: logicalPosts.length ? Number((totalReactions / logicalPosts.length).toFixed(1)) : 0,
      top: topReactions,
    },
    formats: formatsOut,
    rubrics,
    marketThemes,
    lexicon: buildLexicon(logicalPosts, monthKeys),
    topPosts,
    events: {
      total: eventItems.length,
      byCategory: [...eventCatCounts.entries()].sort((a, b) => b[1] - a[1]),
      featured: featuredEvents,
      items: eventItems,
    },
    production: {
      total: productionItems.length,
      shootsCount,
      podcastsCount,
      items: productionItems,
    },
    polls: {
      total: allPolls.length,
      totalVotes: pollTotalVotes,
      top: pollsSorted.slice(0, 15),
      readerFavorites,
      readerPolls,
    },
    timeline,
    diagnostics: {
      rawTotal: rawList.length,
      periodRaw: periodMessages.length,
      excludedMessages,
      logicalPosts: logicalPosts.length,
      albumsMerged: formatTotals.album,
      albumExtraFrames: periodMessages.length - logicalPosts.length,
      richMessages: richCount,
      serviceMessages: serviceCount,
      duplicates,
      invalidDate,
      topicsCount: rubrics.length,
    },
  };
}

function stripAnswerDecor(text) {
  return String(text || '')
    .replace(/^[\s\p{Extended_Pictographic}\uFE0E\uFE0F\u200D,]+/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}
