import { MEDIA_FORMATS } from './rules.mjs';
import {
  chapters,
  clockLabel,
  dateLabel,
  e,
  formatIcon,
  formatReactionPills,
  icon,
  monthLabel,
  n,
  pct,
  periodLabel,
  plural,
  postsWord,
  reactionsWord,
  shortMonth,
  summaryStats,
  timelineActivity,
  timelineItems,
  timelineTicks,
  week,
  weekFull,
} from './ui.mjs';
import { quizContent } from './views.mjs';

export const hasCover = (r) => r.cover === true;

export const storyThemesById = {
  cover: { paper: '#08144a', ink: '#f4f8ff', muted: '#cfe0ff', accent: '#56beff', graphic: '#4f7cff', tile: '#11226b' },
  quiz: { paper: '#08144a', ink: '#f4f8ff', muted: '#d2e2ff', accent: '#62c8ff', graphic: '#7a6bff', tile: '#122472' },
  numbers: { paper: '#08144a', ink: '#f4f8ff', muted: '#cfe2ff', accent: '#52c4ff', graphic: '#3b82f6', tile: '#102168' },
  pulse: { paper: '#08144a', ink: '#f4f8ff', muted: '#d1e1ff', accent: '#6cb8ff', graphic: '#6b6dff', tile: '#112066' },
  reactions: { paper: '#08144a', ink: '#f4f8ff', muted: '#d8e3ff', accent: '#66c6ff', graphic: '#c06bff', tile: '#14216e' },
  formats: { paper: '#08144a', ink: '#f4f8ff', muted: '#cfe2ff', accent: '#54d0ff', graphic: '#4a85ff', tile: '#0f236d' },
  rubrics: { paper: '#08144a', ink: '#f4f8ff', muted: '#cfe2ff', accent: '#60c4ff', graphic: '#3b8bff', tile: '#10236b' },
  'rubric-top': { paper: '#08144a', ink: '#f4f8ff', muted: '#cfe2ff', accent: '#5ec8ff', graphic: '#5e7bff', tile: '#11236e' },
  'top-posts': { paper: '#08144a', ink: '#f4f8ff', muted: '#d6e4ff', accent: '#6ec4ff', graphic: '#856cff', tile: '#132474' },
  events: { paper: '#08144a', ink: '#f4f8ff', muted: '#d4e2ff', accent: '#5cc2ff', graphic: '#a46bff', tile: '#13216c' },
  production: { paper: '#08144a', ink: '#f4f8ff', muted: '#d2e1ff', accent: '#6ac4ff', graphic: '#6e76ff', tile: '#12226e' },
  polls: { paper: '#08144a', ink: '#f4f8ff', muted: '#cfe2ff', accent: '#58ccff', graphic: '#4e80ff', tile: '#10246e' },
  timeline: { paper: '#08144a', ink: '#f4f8ff', muted: '#d2e2ff', accent: '#5ec6ff', graphic: '#7a72ff', tile: '#11226b' },
  summary: { paper: '#08144a', ink: '#f4f8ff', muted: '#d4e4ff', accent: '#58c4ff', graphic: '#5a7eff', tile: '#122472' },
};

export const storyThemes = chapters.map(([id]) => storyThemesById[id]);

const baseBackdrops = {
  cover: 'wave-hero',
  quiz: 'silk-quiz',
  numbers: 'mesh-numbers',
  pulse: 'wave-pulse',
  reactions: 'mesh-reactions',
  formats: 'harmonic-media',
  rubrics: 'wave-rubrics',
  'rubric-top': 'silk-rubric-0',
  'top-posts': 'wave-top',
  events: 'mesh-events',
  production: 'harmonic-prod',
  polls: 'wave-polls',
  timeline: 'mesh-timeline',
  summary: 'wave-finale',
};

export function storyBackdropKey(index, r, s) {
  const chapter = chapters[index]?.[0];
  if (chapter === 'rubric-top') {
    const keys = ['silk-rubric-0', 'silk-rubric-1', 'silk-rubric-2'];
    return keys[(s.rubricIdx || 0) % keys.length];
  }
  return baseBackdrops[chapter] ?? 'wave-hero';
}

const button = (action, value, label, cls, pressed) => `<button type="button" class="${cls}" data-action="${action}" data-value="${e(value)}"${pressed === undefined ? '' : ` aria-pressed="${pressed}"`}>${label}</button>`;
const eyebrow = (text) => `<p class="story-kicker">${e(text)}</p>`;
const heading = (text, cls = '') => `<h1 id="chapter-title" class="${cls}" tabindex="-1">${e(text)}</h1>`;
const figure = (number) => {
  const value = n(number);
  const cls = value.length > 6 ? 'story-number story-number-compact' : 'story-number';
  return `<h1 id="chapter-title" class="${cls} story-figure" tabindex="-1" aria-label="${value}" data-final="${value}"><span aria-hidden="true" data-tally="${number}">${value}</span></h1>`;
};
const note = (text) => `<p class="story-note">${e(text)}</p>`;
const fact = (value, label, isEmoji = false) => `<div class="story-fact"><strong${isEmoji ? ' class="emoji-glyph"' : ''}>${e(value)}</strong><span>${e(label)}</span></div>`;

const turnButton = (action, step, label, disabled = false) => `<button class="story-round" type="button" data-action="${action}" data-value="${step}" aria-label="${label}"${disabled ? ' aria-disabled="true"' : ''}>${icon(step < 0 ? 'back' : 'arrow')}</button>`;
const paddleButton = (action, step, label, cls, disabled = false) => `<button class="story-paddle ${cls}" type="button" data-action="${action}" data-value="${step}" aria-label="${label}"${disabled ? ' aria-disabled="true"' : ''}><span class="story-paddle-inner">${icon(step < 0 ? 'back' : 'arrow', 24)}</span></button>`;
const carousel = (action, groupLabel, prevLabel, nextLabel, countText, prevDisabled, nextDisabled, body) => `<div class="story-carousel" role="region" aria-label="${e(groupLabel)}">
  ${paddleButton(action, -1, prevLabel, 'story-paddle-prev', prevDisabled)}
  <div class="story-carousel-body">${body}</div>
  ${paddleButton(action, 1, nextLabel, 'story-paddle-next', nextDisabled)}
  <p class="story-carousel-count" aria-live="polite">${e(countText)}</p>
</div>`;

function screen(id, body) {
  const theme = Object.entries(storyThemesById[id] || storyThemesById.cover).map(([key, color]) => `--story-${key}:${color}`).join(';');
  return `<article class="story story-${id}" style="${theme}" aria-labelledby="chapter-title">
    <div class="story-inner">${body}</div>
  </article>`;
}

// 00. Обложка
function cover(r) {
  const visual = hasCover(r)
    ? `<img src="./assets/cover.jpg" width="640" height="640" alt="Иллюстрация «${e(r.channel)} · Итоги ${e(r.year)}»" fetchpriority="high">`
    : `<div class="ed-cover-poster" aria-hidden="true">
        <span class="ed-cover-grid"></span>
        <span class="ed-cover-tag">ГОДОВОЙ ОТЧЁТ · МЕДИА</span>
        <strong class="ed-cover-mono">${e(r.channel)}</strong>
        <span class="ed-cover-year">${e(r.year)}</span>
        <div class="ed-cover-pills">
          <span>${n(r.total)} публ.</span>
          <span>${n(r.rubrics?.length || 0)} рубрик</span>
          <span>${n(r.reactions?.total || 0)} реакций</span>
        </div>
      </div>`;
  return screen('cover', `<figure class="story-cover-art holo-card" data-holo="card" data-action="cover-spark" role="button" tabindex="0" aria-label="Интерактивная обложка — нажмите для эффекта">
    <div class="story-cover-media">${visual}<span class="holo-foil" aria-hidden="true"></span><span class="holo-glare" aria-hidden="true"></span><span class="holo-rim" aria-hidden="true"></span></div>
    <figcaption><span>${icon('spark', 14)} Редакционный выпуск</span><strong>${e(r.year)}</strong></figcaption>
  </figure>
  <div class="story-cover-copy">${eyebrow(`${r.channel} · Итоги ${r.year}`)}
    <h1 id="chapter-title" tabindex="-1">Год новостей<br>и событий<br><span>команды</span></h1>
    <p class="story-deck">${e(r.narration || 'Рубрики, события, съёмки и главные новости команды, из которых сложился год')}</p>
    <p class="story-cover-period">${icon('calendar', 15)} ${periodLabel(r)}</p>
  </div>`);
}

// 01. Редакционный квиз
function quiz(r, s) {
  return screen('quiz', `${eyebrow('Редакционный квиз')}${heading('Квиз', 'visually-hidden')}${quizContent(r, s)}`);
}

// 02. Год в цифрах
function numbers(r, s) {
  const volumes = r.month.map((m) => m.count);
  const max = Math.max(1, ...volumes);
  const peakIdx = volumes.indexOf(max);
  const activeIdx = s.month >= 0 && s.month < r.month.length ? s.month : peakIdx;
  const active = r.month[activeIdx];
  const compactLabels = r.month.length <= 12;
  const caption = !active
    ? 'В выбранном периоде публикаций нет.'
    : activeIdx === peakIdx
      ? `${monthLabel(active.key, r.year)}\u00A0— пик года (${postsWord(active.count)}) · самый активный день:\u00A0${dateLabel(r.peak?.key)} (${postsWord(r.peak?.count || 0)})`
      : `${monthLabel(active.key, r.year)}\u00A0— ${postsWord(active.count)}${active.peak ? ` · пик месяца:\u00A0${dateLabel(active.peak.key)}` : ''}`;
  return screen('numbers', `<div class="story-head">${eyebrow('Год в цифрах')}
    ${figure(r.total)}<p class="story-lead">${plural(r.total, 'публикация', 'публикации', 'публикаций')} с учётом группировки ${n(r.albums)} альбомов</p>
  </div>
  ${r.month.length >= 2 && r.month.length <= 18 ? `<div class="story-bars" role="group" aria-label="Публикации по месяцам" style="--story-bar-count:${r.month.length}">${r.month.map((m, i) => {
    const label = `${monthLabel(m.key, r.year)}: ${postsWord(m.count)}`;
    const letter = shortMonth[Number(m.key.slice(5, 7)) - 1][0].toUpperCase();
    return `<button type="button" class="story-bar-btn${m.count === max ? ' peak' : ''}" data-action="month" data-value="${i}" aria-pressed="${i === activeIdx}" aria-label="${e(label)}" title="${e(label)}" style="--story-bar:${Math.max(5, (m.count / max) * 100)}%;--story-bar-order:${i}"><span class="story-bar-track"><i></i></span>${compactLabels ? `<small aria-hidden="true">${letter}</small>` : ''}</button>`;
  }).join('')}</div>` : ''}
  <div class="story-facts ed-facts-4">
    ${fact(n(r.activeDays), plural(r.activeDays, 'активный день', 'активных дня', 'активных дней'))}
    ${fact(n(r.albums), plural(r.albums, 'альбом', 'альбома', 'альбомов'))}
    ${fact(n(r.links), plural(r.links, 'ссылка', 'ссылки', 'ссылок'))}
    ${fact(n(r.edited), plural(r.edited, 'правка', 'правки', 'правок'))}
  </div>
  ${note(caption)}`);
}

// 03. Пульс редакции
function pulse(r) {
  const wd = r.weekdays || Array(7).fill(0);
  const maxWd = Math.max(1, ...wd);
  const peakWd = r.peakWeekday ?? wd.indexOf(maxWd);
  const peakHour = r.peakHour ?? 9;
  const peakHourCount = r.hours?.[peakHour] || 0;
  const zeroSat = wd[5] === 0;
  return screen('pulse', `<div class="story-head">${eyebrow('Пульс редакции')}
    <button type="button" class="story-format-mark story-toy" data-action="toy-spark" data-value="pulse" aria-label="Пульс редакции">${icon('clock', 36)}</button>
    ${heading(weekFull[peakWd], 'story-name')}
    <p class="story-lead">главный день выхода новостей — <strong>${n(wd[peakWd])}</strong> ${plural(wd[peakWd], 'публикация', 'публикации', 'публикаций')}</p>
  </div>
  <div class="story-bars ed-week-bars" role="group" aria-label="Публикации по дням недели" style="--story-bar-count:7">${wd.map((count, i) => {
    const label = `${weekFull[i]}: ${postsWord(count)}`;
    return `<div class="story-bar-btn ed-static-bar${i === peakWd ? ' peak' : ''}${count === 0 ? ' is-zero' : ''}" title="${e(label)}" aria-label="${e(label)}" style="--story-bar:${count ? Math.max(8, (count / maxWd) * 100) : 2}%;--story-bar-order:${i}"><span class="ed-bar-val">${n(count)}</span><span class="story-bar-track"><i></i></span><small>${week[i]}</small></div>`;
  }).join('')}</div>
  <div class="story-facts">
    ${fact(clockLabel(peakHour), `главный час (${n(peakHourCount)} публ.)`)}
    ${fact(zeroSat ? '0' : n(wd[5]), zeroSat ? 'в субботу — день тишины' : 'публикаций в субботу')}
  </div>
  ${note('Тепловая карта публикаций 7×24 доступна в разделе «Подробнее».')}`);
}

// 04. Реакции года
function reactions(r, s) {
  const top = r.reactions?.top || [];
  const comboBadge = s.emojiCombo > 1 ? `<span class="story-emoji-combo">×${n(s.emojiCombo)}</span>` : '';
  return screen('reactions', `<div class="story-head">${eyebrow('Реакции года')}
    ${figure(r.reactions?.total || 0)}
    <p class="story-lead">${plural(r.reactions?.total || 0, 'реакция', 'реакции', 'реакций')} · в среднем ${n(r.reactions?.avgPerPost || 0)} на публикацию</p>
  </div>
  ${top.length ? `<div class="story-emojis ed-reactions-grid" aria-label="Топ реакций — нажмите для эффекта">${top.slice(0, 6).map(([glyph, count, share]) => `
    <button type="button" class="story-emoji-tile ed-reaction-tile" data-action="emoji-pop" data-value="${e(glyph)}" aria-label="Запустить салют ${e(glyph)}: ${n(count)} (${pct(share)})">
      <span class="emoji-glyph">${e(glyph)}</span>
      <strong>${n(count)}</strong>
      <small>${pct(share)}</small>
    </button>`).join('')}</div>` : ''}
  ${top.length ? `<p class="story-note ed-combo-note">Нажмите на любую реакцию для интерактива ${comboBadge}</p>` : ''}`);
}

// 05. Фото, видео и кружки
function media(r, s) {
  const key = r.formats?.[s.format] ? s.format : 'photo';
  const f = r.formats[key] || { count: 0, share: 0 };
  const labelForms = {
    photo: ['фотографию опубликовали в канале', 'фотографии опубликовали в канале', 'фотографий опубликовали в канале'],
    video: ['видеоролик вышел в канале', 'видеоролика вышли в канале', 'видеороликов вышли в канале'],
    round: ['кружок записали с места событий', 'кружка записали с места событий', 'кружков записали с места событий'],
    album: ['мульти-альбом собрали за год', 'мульти-альбома собрали за год', 'мульти-альбомов собрали за год'],
    poll: ['опрос провели среди читателей', 'опроса провели среди читателей', 'опросов провели среди читателей'],
    document: ['документ прикрепили к постам', 'документа прикрепили к постам', 'документов прикрепили к постам'],
    gif: ['гифку опубликовали в ленте', 'гифки опубликовали в ленте', 'гифок опубликовали в ленте'],
    audio: ['аудиозапись вышла в канале', 'аудиозаписи вышли в канале', 'аудиозаписей вышли в канале'],
    link: ['ссылку добавили в публикации', 'ссылки добавили в публикации', 'ссылок добавили в публикации'],
  };
  const shortlist = ['photo', 'video', 'round', 'album', 'poll'];
  if (!shortlist.includes(key)) shortlist.push(key);
  const subNote = key === 'album'
    ? `До ${n(r.maxAlbum)} кадров в одном альбоме · ${n(r.albumItems)} дополнительных вложений`
    : key === 'photo'
      ? `Включая кадры из ${n(r.albums)} мульти-альбомов (до ${n(r.maxAlbum)} фото в одном посте)`
      : key === 'round'
        ? 'Живые репортажи с конференций, демо-дней и съёмочных площадок'
        : `${n(r.formats.document?.count || 0)} документов · ${n(r.formats.gif?.count || 0)} GIF · ${n(r.formats.audio?.count || 0)} аудио`;

  return screen('formats', `<div class="story-head">${eyebrow('Фото, видео и кружки')}
    <button type="button" class="story-format-mark story-toy" data-action="toy-spark" data-value="format" aria-label="Пульс формата: ${e(MEDIA_FORMATS[key][0])}">${formatIcon(key, 40)}</button>
    ${figure(f.count)}
    <p class="story-lead">${e(plural(f.count, ...labelForms[key]))}</p>
  </div>
  ${note(subNote)}
  <div class="story-chips" aria-label="Формат">${shortlist.map((k) => button('format', k, `${formatIcon(k, 15)}<span>${e(MEDIA_FORMATS[k][0])}</span>`, 'story-chip', key === k)).join('')}</div>`);
}

// 06. Топ по рубрикам
function rubrics(r, s) {
  const byEng = s.rubricMode === 'engagement';
  const list = [...(r.rubrics || [])].sort((a, b) => (byEng ? b.avgReactions - a.avgReactions || b.reactions - a.reactions : b.posts - a.posts));
  const maxVal = Math.max(1, ...list.map((item) => (byEng ? item.avgReactions : item.posts)));
  const volLeader = [...(r.rubrics || [])].sort((a, b) => b.posts - a.posts)[0];
  const engLeader = [...(r.rubrics || [])].sort((a, b) => b.avgReactions - a.avgReactions)[0];
  const insight = byEng
    ? `«${engLeader?.short}» — абсолютный лидер вовлечённости (${n(engLeader?.avgReactions)} реакций на 1 пост).`
    : `«${volLeader?.short}» — лидер по объёму (${pct(volLeader?.share)} всех публикаций), но по реакциям на пост лидируют «${engLeader?.short}»!`;

  return screen('rubrics', `<div class="story-head">${eyebrow('Топ по рубрикам')}
    ${heading(byEng ? 'Вовлечённость рубрик' : 'Объём публикаций', 'story-words-title')}
    <div class="story-chips ed-mode-toggle" role="group" aria-label="Режим сортировки рубрик">
      ${button('rubric-mode', 'posts', 'По числу публикаций', 'story-chip', !byEng)}
      ${button('rubric-mode', 'engagement', 'По реакциям на 1 пост', 'story-chip', byEng)}
    </div>
  </div>
  <ol class="story-word-rank ed-rubric-rank">${list.map((rub, i) => {
    const val = byEng ? rub.avgReactions : rub.posts;
    const width = Math.max(8, Math.round((val / maxVal) * 100));
    const display = byEng ? `${n(rub.avgReactions)} ♥` : n(rub.posts);
    const meta = byEng ? `${n(rub.posts)} публ. · ${n(rub.reactions)} реакций` : `${pct(rub.share)} · ${n(rub.avgReactions)} ♥/пост`;
    return `<li style="--fill:${width}%;--rubric-color:${e(rub.color)}">
      <span class="story-word-idx">${String(i + 1).padStart(2, '0')}</span>
      <span class="ed-rubric-dot" aria-hidden="true"></span>
      <div class="story-word-main"><strong>${e(rub.name)}</strong><small class="ed-rubric-meta">${e(meta)}</small></div>
      <span class="story-word-count">${e(display)}</span>
    </li>`;
  }).join('')}</ol>
  ${note(insight)}`);
}

// 07. Топ статей по каждой рубрике (карусель с большими круглыми боковыми кнопками)
function rubricTop(r, s) {
  const list = r.rubrics || [];
  if (!list.length) return screen('rubric-top', `${eyebrow('Топ статей по рубрикам')}${heading('Нет данных')}`);
  const idx = Math.max(0, Math.min(list.length - 1, s.rubricIdx || 0));
  const rub = list[idx];
  const top3 = (rub.topPosts || []).slice(0, 3);
  const body = `<div class="ed-rubric-slide" aria-live="polite" aria-atomic="true">
    <div class="story-head">
      ${eyebrow('Топ статей по рубрикам')}
      <span class="ed-rubric-pill" style="--rubric-color:${e(rub.color)}">${icon(rub.icon || 'spark', 15)} ${e(rub.name)}</span>
      <p class="story-note ed-rubric-sub">${postsWord(rub.posts)} · ${reactionsWord(rub.reactions)} · ${n(rub.avgReactions)} на пост</p>
    </div>
    <ol class="ed-article-list">${top3.map((post, i) => `
      <li class="ed-article-row holo-card" data-holo="soft">
        <span class="holo-rim" aria-hidden="true"></span>
        <div class="ed-article-rank">#${i + 1}</div>
        <div class="ed-article-body">
          <strong class="ed-article-title">${e(post.title)}</strong>
          <div class="ed-article-meta">
            <span>${e(dateLabel(post.date))}</span>
            ${post.mediaLabel ? `<span>· ${e(post.mediaLabel)}</span>` : ''}
          </div>
        </div>
        <div class="ed-article-score">
          <strong>${icon('heart', 14)} ${n(post.reactions)}</strong>
        </div>
      </li>`).join('')}</ol>
  </div>`;
  return screen('rubric-top', list.length > 1
    ? carousel('rubric-turn', 'Переключение рубрик', 'Предыдущая рубрика', 'Следующая рубрика', `Рубрика ${idx + 1} из ${list.length}`, false, false, body)
    : body);
}

// 08. Абсолютный топ статей года
function topPosts(r, s) {
  const list = (r.topPosts || []).slice(0, 10);
  if (!list.length) return screen('top-posts', `${eyebrow('Абсолютный топ года')}${heading('Публикаций пока нет')}`);
  const idx = Math.max(0, Math.min(list.length - 1, s.topPostIdx || 0));
  const post = list[idx];
  const body = `<div class="ed-feature-slide" aria-live="polite" aria-atomic="true">
    <div class="story-head">
      ${eyebrow('Абсолютный топ года')}
      <div class="ed-top-badges">
        <span class="ed-rank-chip">№ ${String(idx + 1).padStart(2, '0')}</span>
        <span class="ed-rubric-pill" style="--rubric-color:${e(post.color)}">${e(post.topic)}</span>
        <span class="ed-date-chip">${e(dateLabel(post.date))}</span>
      </div>
    </div>
    <div class="ed-feature-card holo-card" data-holo="card" data-action="toy-spark" data-value="award" role="button" tabindex="0" aria-label="Карточка лучшей публикации">
      <span class="holo-foil" aria-hidden="true"></span><span class="holo-glare" aria-hidden="true"></span><span class="holo-rim" aria-hidden="true"></span>
      <h2 id="chapter-title" class="ed-feature-title" tabindex="-1">${e(post.title)}</h2>
      ${post.excerpt ? `<p class="ed-feature-excerpt">${e(post.excerpt)}</p>` : ''}
      <div class="ed-feature-foot">
        <span class="ed-big-react">${icon('heart', 18)} <strong>${n(post.reactions)}</strong> ${plural(post.reactions, 'реакция', 'реакции', 'реакций')}</span>
        <div class="ed-react-pills">${formatReactionPills(post.topReactions)}</div>
      </div>
    </div>
  </div>`;
  return screen('top-posts', list.length > 1
    ? carousel('top-post-turn', 'Переключение лучших статей', 'Предыдущая статья', 'Следующая статья', `Место ${idx + 1} из ${list.length}`, false, false, body)
    : body);
}

// 09. Мероприятия года
function events(r, s) {
  const featured = r.events?.featured?.length ? r.events.featured : (r.events?.items || []).slice(0, 10);
  if (!featured.length) return screen('events', `${eyebrow('Мероприятия года')}${heading('Мероприятия не найдены')}`);
  const idx = Math.max(0, Math.min(featured.length - 1, s.eventIdx || 0));
  const ev = featured[idx];
  const body = `<div class="ed-feature-slide" aria-live="polite" aria-atomic="true">
    <div class="story-head">
      ${eyebrow(`Мероприятия года · всего ${n(r.events.total)}`)}
      <div class="ed-top-badges">
        <span class="ed-cat-chip">${icon('calendar', 14)} ${e(ev.category)}</span>
        <span class="ed-date-chip">${e(dateLabel(ev.date))}</span>
      </div>
    </div>
    <div class="ed-feature-card holo-card" data-holo="soft">
      <span class="holo-foil" aria-hidden="true"></span><span class="holo-glare" aria-hidden="true"></span><span class="holo-rim" aria-hidden="true"></span>
      <h2 id="chapter-title" class="ed-feature-title" tabindex="-1">${e(ev.title)}</h2>
      ${ev.excerpt ? `<p class="ed-feature-excerpt">${e(ev.excerpt)}</p>` : ''}
      <div class="ed-feature-foot">
        <span class="ed-big-react">${icon('heart', 16)} <strong>${n(ev.reactions)}</strong></span>
        <span class="ed-subtle-meta">${e(ev.topic)}</span>
      </div>
    </div>
    <p class="story-note">Показаны ${n(featured.length)} ярких событий · полный список из ${n(r.events.total)} мероприятий — в «Подробнее»</p>
  </div>`;
  return screen('events', featured.length > 1
    ? carousel('event-turn', 'Переключение мероприятий', 'Предыдущее мероприятие', 'Следующее мероприятие', `Событие ${idx + 1} из ${featured.length}`, false, false, body)
    : body);
}

// 10. Съёмки, подкасты и эфиры
function production(r, s) {
  const filter = s.prodFilter || 'all';
  const all = r.production?.items || [];
  const list = filter === 'all' ? all : all.filter((item) => item.kind === filter);
  const idx = Math.max(0, Math.min(Math.max(0, list.length - 1), s.prodIdx || 0));
  const item = list[idx];
  const filters = `<div class="story-chips ed-mode-toggle" role="group" aria-label="Фильтр продакшна">
    ${button('prod-filter', 'all', `Все (${n(all.length)})`, 'story-chip', filter === 'all')}
    ${button('prod-filter', 'shoot', `${icon('tv', 14)} Съёмки и видео (${n(r.production?.shootsCount || 0)})`, 'story-chip', filter === 'shoot')}
    ${button('prod-filter', 'podcast', `${icon('mic', 14)} Подкасты и интервью (${n(r.production?.podcastsCount || 0)})`, 'story-chip', filter === 'podcast')}
  </div>`;

  if (!item) return screen('production', `${eyebrow('Съёмки, подкасты и эфиры')}${heading('Записей не найдено')}${filters}`);

  const body = `<div class="ed-feature-slide" aria-live="polite" aria-atomic="true">
    <div class="story-head">
      ${eyebrow('Съёмки, подкасты и эфиры')}
      ${filters}
    </div>
    <div class="ed-feature-card holo-card" data-holo="soft">
      <span class="holo-foil" aria-hidden="true"></span><span class="holo-glare" aria-hidden="true"></span><span class="holo-rim" aria-hidden="true"></span>
      <div class="ed-top-badges">
        <span class="ed-cat-chip is-${e(item.kind)}">${icon(item.kind === 'shoot' ? 'tv' : 'mic', 14)} ${e(item.kindLabel)}</span>
        <span class="ed-date-chip">${e(dateLabel(item.date))}</span>
      </div>
      <h2 id="chapter-title" class="ed-feature-title" tabindex="-1">${e(item.title)}</h2>
      ${item.excerpt ? `<p class="ed-feature-excerpt">${e(item.excerpt)}</p>` : ''}
      <div class="ed-feature-foot">
        <span class="ed-big-react">${icon('heart', 16)} <strong>${n(item.reactions)}</strong></span>
        <div class="ed-react-pills">${formatReactionPills(item.topReactions)}</div>
      </div>
    </div>
  </div>`;

  return screen('production', list.length > 1
    ? carousel('prod-turn', 'Переключение кейсов продакшна', 'Предыдущий кейс', 'Следующий кейс', `Кейс ${idx + 1} из ${list.length}`, false, false, body)
    : body);
}

// 11. Опросы и главные темы рынка
function polls(r, s) {
  const mode = s.pollsTab || 'polls';
  const toggle = `<div class="story-chips ed-mode-toggle" role="group" aria-label="Раздел">
    ${button('polls-tab', 'polls', `${icon('poll', 14)} Опросы (${n(r.polls?.total || 0)})`, 'story-chip', mode === 'polls')}
    ${button('polls-tab', 'themes', `${icon('globe', 14)} Темы рынка`, 'story-chip', mode === 'themes')}
  </div>`;

  if (mode === 'themes') {
    const themes = (r.marketThemes || []).slice(0, 6);
    const maxPosts = Math.max(1, ...themes.map((t) => t.posts));
    return screen('polls', `<div class="story-head">${eyebrow('Опросы и темы рынка')}
      ${heading('Главные темы рынка', 'story-words-title')}
      ${toggle}
    </div>
    <ol class="story-word-rank">${themes.map((t, i) => `
      <li style="--fill:${Math.max(10, Math.round((t.posts / maxPosts) * 100))}%">
        <span class="story-word-idx">${String(i + 1).padStart(2, '0')}</span>
        <div class="story-word-main"><strong>${e(t.name)}</strong><small class="ed-rubric-meta">${n(t.avgReactions)} ♥/пост</small></div>
        <span class="story-word-count">${n(t.posts)}</span>
      </li>`).join('')}</ol>
    ${note('По тегам и заголовкам рубрики «Продуктовые и рыночные новости».')}`);
  }

  const fav = r.polls?.readerFavorites;
  const topPoll = r.polls?.top?.[0];
  const answers = fav?.answers?.slice(0, 5) || topPoll?.answers?.slice(0, 5) || [];
  const maxVotes = Math.max(1, ...answers.map((a) => a.voters));

  return screen('polls', `<div class="story-head">${eyebrow('Опросы и темы рынка')}
    ${heading(`${n(r.polls?.total || 0)} ${plural(r.polls?.total || 0, 'опрос', 'опроса', 'опросов')}`, 'story-words-title')}
    ${toggle}
  </div>
  ${fav ? `<div class="ed-poll-card holo-card" data-holo="soft">
    <span class="holo-rim" aria-hidden="true"></span>
    <p class="ed-poll-kicker">Любимые рубрики по опросу читателей · ${n(fav.totalVoters)} участников</p>
    <ol class="ed-poll-bars">${answers.map((ans) => `
      <li style="--fill:${Math.max(8, Math.round((ans.voters / maxVotes) * 100))}%">
        <div class="ed-poll-row"><span>${e(ans.text)}</span><strong>${n(ans.voters)}</strong></div>
        <span class="ed-poll-track"><i></i></span>
      </li>`).join('')}</ol>
  </div>` : topPoll ? `<div class="ed-poll-card holo-card" data-holo="soft">
    <p class="ed-poll-kicker">Самый массовый опрос · ${n(topPoll.totalVoters)} участников</p>
    <p class="ed-poll-q">${e(topPoll.question)}</p>
  </div>` : ''}
  ${note(`Всего читатели отдали ${n(r.polls?.totalVotes || 0)} голосов · все опросы и темы рынка в «Подробнее».`)}`);
}

// 12. Таймлайн года
export function timelineCardBody(item, total) {
  return `<div class="story-tl-card-top">
    <div class="story-tl-badges">
      <span class="ed-rubric-pill is-compact" style="--rubric-color:${e(item.color)}">${e(item.topic)}</span>
      <span class="story-tl-badge is-reaction">${icon('heart', 13)} ${n(item.reactions)}</span>
    </div>
    <span class="story-tl-when">${e(dateLabel(item.date))}</span>
  </div>
  <div class="ed-tl-body">
    <blockquote class="story-tl-quote ed-tl-title${item.excerpt ? '' : ' is-solo'}">${e(item.title)}</blockquote>
    ${item.excerpt ? `<p class="ed-tl-excerpt">${e(item.excerpt)}</p>` : ''}
  </div>
  <div class="story-tl-card-foot">
    <div class="ed-react-pills ed-tl-reacts">${formatReactionPills(item.topReactions)}</div>
    <div class="story-tl-foot-right">
      <span class="story-tl-idx">${item.idx + 1} из ${total}</span>
      <button type="button" class="story-tl-hide" data-action="tl-hide" data-value="${e(item.key)}" aria-label="Скрыть эту публикацию из таймлайна" title="Скрыть из таймлайна">${icon('close', 13)}</button>
    </div>
  </div>`;
}

function timeline(r, s) {
  const hidden = s.tlHidden || [];
  const allItems = timelineItems(r, 'all', hidden);
  if (!allItems.length) {
    return screen('timeline', `${eyebrow('Таймлайн года')}${heading('Хронология года', 'story-tl-title')}${note(hidden.length ? 'Все публикации на таймлайне скрыты.' : 'В выборке пока нет публикаций для таймлайна.')}${hidden.length ? button('tl-restore', '', `Вернуть скрытые (${n(hidden.length)})`, 'story-pill-button') : ''}`);
  }
  const presentTopics = [...new Map(allItems.map((item) => [item.topicId, item.topic])).entries()];
  const filter = presentTopics.some(([id]) => id === s.tlFilter) ? s.tlFilter : 'all';
  const items = timelineItems(r, filter, hidden);
  const idx = Math.max(0, Math.min(items.length - 1, s.tlIndex || 0));
  const active = items[idx];
  const pctPos = (active.visualPos * 100).toFixed(2);
  const cardShift = ((active.visualPos - 0.5) * 18).toFixed(2);
  const wave = timelineActivity(r, 36);
  const ticks = timelineTicks(r);
  const filters = presentTopics.length > 1 ? `<div class="story-tl-filters" role="group" aria-label="Фильтр по рубрикам">
    ${button('tl-filter', 'all', 'Все', 'story-tl-filter', filter === 'all')}
    ${presentTopics.slice(0, 4).map(([id, label]) => button('tl-filter', id, e(label), 'story-tl-filter', filter === id)).join('')}
  </div>` : '';

  return screen('timeline', `<div class="story-head">${eyebrow(`Таймлайн · ${periodLabel(r)}`)}${heading('Главные публикации года', 'story-tl-title')}</div>
    <div class="story-tl-wrap" data-tl-wrap data-tl-active="${idx}" style="--tl-pos:${pctPos}%;--tl-shift:${cardShift}%">
      <div class="story-tl-stage">
        <div class="story-tl-card holo-card" data-holo="soft" data-tl-card aria-live="polite" aria-atomic="true">
          <span class="holo-foil" aria-hidden="true"></span><span class="holo-glare" aria-hidden="true"></span><span class="holo-rim" aria-hidden="true"></span>
          <div class="story-tl-card-inner" data-tl-card-inner>${timelineCardBody(active, items.length)}</div>
        </div>
        <div class="story-tl-beam-track" aria-hidden="true"><span class="story-tl-beam"></span></div>
      </div>
      <div class="story-tl-scrub" data-tl-scrub role="region" aria-label="Интерактивная шкала года">
        <div class="story-tl-wave" aria-hidden="true">${wave.map((h) => `<i style="--h:${h}%"></i>`).join('')}</div>
        <div class="story-tl-rail">
          <span class="story-tl-fill" aria-hidden="true"></span>
          <span class="story-tl-head" aria-hidden="true"></span>
          <div class="story-tl-pins">${items.map((item, i) => `<button type="button" class="story-tl-pin is-reaction" data-action="tl-pick" data-value="${i}" data-pos="${item.visualPos}" style="--x:${(item.visualPos * 100).toFixed(2)}%" aria-pressed="${i === idx}" aria-label="${e(`${dateLabel(item.date)}: ${item.title}`)}"></button>`).join('')}</div>
        </div>
        <div class="story-tl-axis" aria-hidden="true">${ticks.map((label) => `<span>${e(label)}</span>`).join('')}</div>
      </div>
      <div class="story-tl-controls">
        <div class="story-tl-playback">
          ${button('tl-play', '', `${icon(s.tlPlaying ? 'pause' : 'play', 15)}<span>${s.tlPlaying ? 'Пауза' : 'Автоплей'}</span>`, 'story-tl-play', Boolean(s.tlPlaying))}
          ${turnButton('tl-step', -1, 'Предыдущая публикация', items.length < 2)}
          ${turnButton('tl-step', 1, 'Следующая публикация', items.length < 2)}
        </div>
        ${filters}
      </div>
      <div class="story-tl-footer-bar">
        <p class="story-tl-hint">Ведите курсором по шкале без клика или запустите автоплей</p>
        ${hidden.length ? `<button type="button" class="story-tl-restore" data-action="tl-restore">Вернуть скрытые (${n(hidden.length)})</button>` : ''}
      </div>
    </div>`);
}

// 13. Итоги редакции (коллекционный фольгированный пакетик с анимацией разрыва)
function summary(r, s) {
  const opened = Boolean(s.summaryOpened);
  const stats = summaryStats(r);
  const packState = opened ? 'revealed' : 'sealed';
  return screen('summary', `<h1 id="chapter-title" class="visually-hidden" tabindex="-1">Итоги ${e(r.year)} · ${e(r.channel)}</h1>
    <div class="story-pack-scene" data-pack-scene data-pack-state="${packState}" style="--tear:0">
      <div class="story-pack-shell" data-pack-shell${opened ? ' hidden' : ''}>
        <p class="story-kicker">Финал · коллекционный выпуск</p>
        <div class="story-pack holo-card" data-pack data-holo="card" role="group" aria-label="Коллекционный пакетик с итогами редакции">
          <div class="story-pack-cap" data-pack-cap>
            <span class="story-pack-crimp" aria-hidden="true"></span>
            <div class="story-pack-tear-zone" data-pack-tear role="button" tabindex="0" aria-label="Потяните или нажмите, чтобы открыть пакетик с итогами">
              <span class="story-pack-notch is-left" aria-hidden="true"></span>
              <span class="story-pack-notch is-right" aria-hidden="true"></span>
              <span class="story-pack-perf" aria-hidden="true"></span>
              <span class="story-pack-tab" data-pack-tab><span>Потяни</span>${icon('arrow', 14)}</span>
            </div>
          </div>
          <div class="story-pack-seam" aria-hidden="true"><span class="story-pack-crack"></span></div>
          <div class="story-pack-body" data-action="pack-open" role="button" tabindex="0" aria-label="Открыть пакетик с итогами редакции">
            <span class="story-pack-mesh" aria-hidden="true"></span>
            <span class="story-pack-pillow" aria-hidden="true"></span>
            <span class="holo-foil" aria-hidden="true"></span>
            <span class="holo-glare" aria-hidden="true"></span>
            <div class="story-pack-face">
              <span class="story-pack-series">ИТОГИ ГОДА · ${e(r.year)}</span>
              <div class="story-pack-emblem" aria-hidden="true">
                <img src="./assets/star.png" alt="" width="44" height="52">
              </div>
              <p class="story-pack-name">${e(r.channel)}</p>
              <span class="story-pack-meta">${n(stats.length)} ${plural(stats.length, 'итог', 'итога', 'итогов')} редакции внутри</span>
              <span class="story-pack-period">${e(periodLabel(r))}</span>
            </div>
            <span class="story-pack-crimp is-bottom" aria-hidden="true"></span>
          </div>
        </div>
        <div class="story-pack-cta">
          ${button('pack-open', '', `${icon('spark', 16)} Открыть пакетик`, 'button story-card-download story-pack-btn')}
          <p class="story-pack-hint">Потяните верхний шов фольги или нажмите</p>
        </div>
      </div>
      <div class="story-pack-burst" aria-hidden="true">
        <span class="story-pack-beam"></span>
        <span class="story-pack-flash"></span>
      </div>
      <div class="story-summary-reveal" data-pack-reveal${opened ? '' : ' aria-hidden="true" inert'}>
        <div class="story-summary-card holo-card" data-holo="soft">
          <span class="holo-foil" aria-hidden="true"></span><span class="holo-glare" aria-hidden="true"></span><span class="holo-rim" aria-hidden="true"></span>
          ${eyebrow(`Итоги редакции · ${r.year}`)}
          <h2 class="story-summary-title">${e(r.channel)}</h2>
          <p class="story-note">${periodLabel(r)}</p>
          <div class="story-facts">${stats.map(([value, label], i) => `<div class="story-fact" style="--i:${i}"><strong${label === 'эмодзи № 1' ? ' class="emoji-glyph"' : ''}>${e(value)}</strong><span>${e(label)}</span></div>`).join('')}</div>
        </div>
        <div class="story-summary-actions">
          ${button('summary-png', '', icon('download', 17) + ' Скачать PNG', 'button story-card-download')}
          ${button('pack-reset', '', `${icon('refresh', 14)} Открыть ещё раз`, 'story-pack-replay')}
        </div>
      </div>
    </div>`);
}

export const storyViews = [
  cover,
  quiz,
  numbers,
  pulse,
  reactions,
  media,
  rubrics,
  rubricTop,
  topPosts,
  events,
  production,
  polls,
  timeline,
  summary,
];
