import {
  buildQuiz,
  chapters,
  dateLabel,
  e,
  icon,
  n,
  plural,
  table,
  timelineItems,
} from './ui.mjs';
import {
  events as eventsDetail,
  mediaFormats,
  numbers as numbersDetail,
  polls as pollsDetail,
  production as productionDetail,
  pulse as pulseDetail,
  reactions as reactionsDetail,
  rubricTop as rubricTopDetail,
  rubrics as rubricsDetail,
  summary as summaryDetail,
  timeline as timelineDetail,
  topPosts as topPostsDetail,
} from './views.mjs';
import { storyBackdropKey, storyViews, timelineCardBody } from './story.mjs';
import { decryptReport } from './crypto.mjs';
import { attachStoryBackdrop } from './assets/story-backdrops.mjs';
import { createMusic } from './assets/story-music.mjs';
import { createStoryFX } from './assets/story-fx.mjs';

const stage = document.querySelector('#stage');
const storyContent = document.querySelector('#story-content');
const navigation = document.querySelector('#navigation');
const header = document.querySelector('#header');
const dialog = document.querySelector('#dialog');
const live = document.querySelector('#notification');
const toastBar = document.querySelector('#story-toast');

const detailViews = [
  null,
  null,
  numbersDetail,
  pulseDetail,
  reactionsDetail,
  mediaFormats,
  rubricsDetail,
  rubricTopDetail,
  topPostsDetail,
  eventsDetail,
  productionDetail,
  pollsDetail,
  timelineDetail,
  summaryDetail,
];

let report;
let initial;
let lockedEnvelope = null;
const PASS_STORAGE_KEY = 'drcp-recap-pass-v1';
let state = {};
let openedBy = null;
let worker;
let activeExport = null;
let exportUrls = [];
let toastTimer = 0;
let detailReturn = null;
let shownChapter = null;
let storyTimer = 0;
let countFrame = 0;
let tlFrame = 0;
let tlScrubPointer = null;
let packRipFrame = 0;
let packRevealTimer = 0;
let packDrag = null;

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const music = (window.AudioContext || window.webkitAudioContext) ? createMusic() : null;
let soundOn = false;
let changingSound = false;

const backdrop = attachStoryBackdrop(
  document.querySelector('#story-background'),
  document.querySelector('#story-canvas'),
  reduceMotion,
  music?.pulse
);
const starSlots = [...document.querySelectorAll('#story-stars .story-star-slot')];

// Choreographed asymmetric constellations per chapter: [x%, y%, scale, rotateDeg, opacity]
// Mirrors Figma's signature twin-star pairing (hero + smaller companion) + distant accent
const STAR_CONSTELLATIONS = {
  cover:        [[10, 14, 1.15, -8, 0.86], [15.5, 25, 0.62, 12, 0.72], [93.5, 16, 0.78, 8, 0.76], [94.5, 76, 0.48, -14, 0.58]],
  quiz:         [[84, 15, 1.05, 10, 0.80], [90, 27, 0.56, -8, 0.66], [11, 72, 0.74, -12, 0.68], [17, 81, 0.42, 16, 0.52]],
  numbers:      [[9, 68, 0.68, -10, 0.66], [16, 54, 0.44, 14, 0.54], [85, 22, 1.12, 8, 0.82], [91, 13, 0.54, -12, 0.64]],
  pulse:        [[12, 22, 0.92, -6, 0.74], [8, 35, 0.46, 15, 0.58], [88, 66, 0.96, 11, 0.76], [82, 77, 0.48, -9, 0.56]],
  reactions:    [[14, 16, 1.08, -12, 0.84], [20, 26, 0.58, 10, 0.70], [84, 16, 0.98, 12, 0.82], [90, 28, 0.52, -10, 0.64]],
  formats:      [[88, 22, 1.10, 9, 0.82], [82, 33, 0.54, -14, 0.66], [10, 24, 0.68, -8, 0.64], [14, 74, 0.50, 12, 0.54]],
  rubrics:      [[8, 18, 0.86, -9, 0.72], [13, 30, 0.48, 11, 0.58], [91, 68, 0.94, 8, 0.74], [86, 79, 0.44, -15, 0.52]],
  'rubric-top': [[7, 26, 0.96, -7, 0.76], [12, 16, 0.50, 14, 0.62], [92, 62, 0.88, 10, 0.72], [87, 74, 0.46, -11, 0.56]],
  'top-posts':  [[9, 17, 1.04, -8, 0.80], [14.5, 28, 0.54, 12, 0.66], [90, 68, 0.94, 10, 0.76], [84.5, 78, 0.48, -10, 0.60]],
  events:       [[89, 18, 1.04, 11, 0.80], [83, 11, 0.52, -10, 0.64], [9, 66, 0.86, -8, 0.72], [15, 76, 0.46, 14, 0.56]],
  production:   [[10, 20, 1.02, -11, 0.80], [16, 12, 0.52, 8, 0.64], [90, 28, 0.82, 12, 0.72], [85, 72, 0.56, -9, 0.60]],
  polls:        [[86, 16, 0.98, 7, 0.76], [91, 28, 0.48, -13, 0.62], [10, 62, 0.82, -9, 0.70], [16, 73, 0.44, 15, 0.54]],
  timeline:     [[11, 14, 0.88, -10, 0.76], [17, 22, 0.46, 12, 0.60], [87, 15, 0.96, 9, 0.78], [92, 25, 0.50, -11, 0.62]],
  summary:      [[10, 18, 1.08, -9, 0.84], [15.5, 29, 0.56, 12, 0.68], [89, 19, 0.98, 10, 0.80], [84, 74, 0.54, -12, 0.64]],
};

function syncStars(index, subShift = 0, pulse = false) {
  if (!starSlots.length) return;
  const id = chapters[index]?.[0] || 'cover';
  const layout = STAR_CONSTELLATIONS[id] || STAR_CONSTELLATIONS.cover;
  starSlots.forEach((slot, i) => {
    const [bx, by, bs, br, bo] = layout[i] || layout[0];
    // Subtle orbital shift when cycling items inside carousels
    const orbit = subShift ? Math.sin(subShift * 1.15 + i * 1.7) * 3.2 : 0;
    const orbitY = subShift ? Math.cos(subShift * 0.95 + i * 2.1) * 2.6 : 0;
    const rot = br + (subShift ? ((i % 2 ? 1 : -1) * subShift * 7) : 0);
    slot.style.setProperty('--sx', `${(bx + orbit).toFixed(2)}%`);
    slot.style.setProperty('--sy', `${(by + orbitY).toFixed(2)}%`);
    slot.style.setProperty('--ss', bs.toFixed(2));
    slot.style.setProperty('--sr', `${rot.toFixed(1)}deg`);
    slot.style.setProperty('--so', bo.toFixed(2));
    if (pulse && !reduceMotion.matches) {
      slot.classList.remove('is-glint');
      void slot.offsetWidth;
      slot.classList.add('is-glint');
    }
  });
}

if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  window.addEventListener('pointermove', (event) => {
    if (reduceMotion.matches || !starSlots.length) return;
    const nx = event.clientX / Math.max(1, window.innerWidth) - 0.5;
    const ny = event.clientY / Math.max(1, window.innerHeight) - 0.5;
    starSlots.forEach((slot, i) => {
      const depth = (i % 2 === 0 ? 18 : 10) * (i < 2 ? 1 : -0.8);
      slot.style.setProperty('--px', `${(-nx * depth).toFixed(1)}px`);
      slot.style.setProperty('--py', `${(-ny * depth).toFixed(1)}px`);
    });
  }, { passive: true });
}
const fx = createStoryFX({
  canvas: document.querySelector('#story-fx'),
  stage,
  backdrop,
  reduceMotion,
  onSfx: (kind) => music?.sfx(kind),
});

const topChannelEmojis = () => {
  const list = report?.reactions?.top?.slice(0, 3).map(([glyph]) => glyph).filter(Boolean) || [];
  return list.length ? list : ['❤️', '🔥', '👍'];
};

const scrollable = () => stage.scrollHeight > stage.clientHeight + 1;
const swipeBounds = new ResizeObserver(() => stage.toggleAttribute('data-vertical-swipe', !scrollable()));
swipeBounds.observe(stage);
swipeBounds.observe(storyContent);

function peakIndex(values) {
  if (!values?.length) return 0;
  return values.reduce((best, value, i) => (value > values[best] ? i : best), 0);
}

function fresh(r) {
  const maxMonth = peakIndex((r.month || []).map((m) => m.count));
  const defaultFmt = ['photo', 'video', 'round', 'album', 'poll'].find((k) => (r.formats?.[k]?.count || 0) > 0) || 'photo';
  const formatMonth = peakIndex(r.formats?.[defaultFmt]?.monthly || []);
  return {
    month: maxMonth,
    cell: null,
    format: defaultFmt,
    formatMonth,
    rubricMode: 'posts',
    rubricIdx: 0,
    topPostIdx: 0,
    eventIdx: 0,
    eventCat: 'all',
    prodFilter: 'all',
    prodIdx: 0,
    pollsTab: 'polls',
    tlIndex: 0,
    tlFilter: 'all',
    tlPlaying: false,
    tlHidden: [],
    summaryOpened: false,
    question: 0,
    answers: {},
    quizDone: false,
    emojiCombo: 0,
  };
}

function chapter() {
  const hash = location.hash.slice(1);
  if (hash === 'main') return shownChapter ?? 0;
  return Math.max(0, chapters.findIndex(([id]) => id === hash));
}

function go(id) {
  const hash = `#${id}`;
  if (location.hash !== hash) location.hash = hash;
  else render();
}

function neighbour(index, direction) {
  return chapters[index + direction];
}

function nav(index) {
  const hasQuiz = buildQuiz(report).length > 0;
  if (!index) {
    return `<nav class="story-nav story-nav-start" aria-label="Навигация по выпуску">
      <a class="story-skip" href="#numbers">Сразу к цифрам</a>
      <a class="button story-next" href="#${hasQuiz ? 'quiz' : 'numbers'}">${hasQuiz ? 'Начать с квиза' : 'Смотреть итоги'} ${icon('arrow')}</a>
    </nav>`;
  }
  const previous = neighbour(index, -1);
  const next = neighbour(index, 1);
  const isQuiz = chapters[index][0] === 'quiz';
  const skipQuiz = isQuiz && !state.quizDone && hasQuiz;
  const nextChapter = next?.[0] || 'numbers';
  const forward = skipQuiz
    ? `<a class="button story-secondary" href="#${nextChapter}">Пропустить квиз</a>`
    : isQuiz
      ? `<a class="button story-next" href="#${nextChapter}">К итогам года ${icon('arrow')}</a>`
      : next?.[0] === 'summary'
        ? `<a class="button story-next story-summary-link" href="#summary" aria-label="К итогам редакции">К финалу ${icon('arrow')}</a>`
        : next
          ? `<a class="button story-next" href="#${next[0]}" aria-label="Дальше: ${e(next[1])}">Дальше ${icon('arrow')}</a>`
          : '<a class="button story-secondary" href="#cover">К обложке</a>';
  return `<nav class="story-nav" aria-label="Навигация по выпуску">
    <a class="button story-secondary story-back" href="#${previous[0]}" aria-label="Назад: ${e(previous[1])}">${icon('back')}<span class="story-back-label">Назад</span></a>
    ${detailViews[index] ? '<button class="button story-detail-btn" data-action="detail" type="button">Подробнее</button>' : `<span class="story-counter">Глава ${index} из ${chapters.length - 1}</span>`}
    ${forward}
  </nav>`;
}

function chrome(index) {
  const subtitle = report === initial ? 'Итоги канала' : 'Локальный отчёт';
  header.innerHTML = `<div class="story-header-inner">
    <nav class="story-progress" aria-label="Прогресс выпуска">${chapters.map(([id, title], i) =>
      `<a class="${i === 0 ? 'cover-step ' : ''}${i < index ? 'done' : ''}" href="#${id}" aria-label="${e(title)}" title="${e(title)}"${index === i ? ' aria-current="step"' : ''}></a>`).join('')}</nav>
    <div class="story-chrome"><a class="brand story-brand" href="#cover"><img src="./assets/star.png" alt="" width="34" height="40"><span><b>${e(report.channel)}</b><small>${e(report.year)} · ${subtitle}</small></span></a>
    <div class="story-actions">
      ${music ? `<button class="story-round" type="button" data-action="sound" aria-label="Музыка" aria-pressed="${soundOn}" title="${soundOn ? 'Выключить музыку' : 'Включить музыку'}">${icon(soundOn ? 'sound' : 'mute', 18)}</button>` : ''}
      <button class="story-round" type="button" data-action="import" aria-label="Импорт JSON" title="Импорт JSON">${icon('upload', 18)}</button>
      <button class="story-round" type="button" data-action="menu" aria-label="Оглавление" title="Оглавление">${icon('menu', 19)}</button>
    </div></div></div>`;
}

function render() {
  if (!report) return;
  const index = chapter();
  const previous = shownChapter;
  shownChapter = index;
  stopStoryMotion();
  stopTimelinePlay();
  stopPackMotion();
  chrome(index);
  storyContent.innerHTML = storyViews[index](report, state);
  backdrop.show(storyBackdropKey(index, report, state), previous === null ? 0 : Math.sign(index - previous));
  syncStars(index, 0, previous !== null && previous !== index);
  const moods = [0.34, 0.58, 0.52, 0.44, 0.72, 0.64, 0.48, 0.62, 0.78, 0.68, 0.56, 0.5, 0.66, 0.8];
  music?.setMood({ energy: moods[index] ?? 0.5, prog: index >= 10 ? 1 : 0 });
  navigation.innerHTML = nav(index);
  stage.scrollTop = 0;
  document.title = `${report.channel} · ${index ? chapters[index][1] : `Итоги ${report.year}`}`;
  if (previous !== index && !reduceMotion.matches) {
    animateStory(previous === null ? 'intro' : index > previous ? 'next' : 'back');
  }
}

function stopStoryMotion() {
  clearTimeout(storyTimer);
  cancelAnimationFrame(countFrame);
  delete stage.dataset.enter;
  const counter = stage.querySelector('[data-tally]');
  if (counter) counter.textContent = n(Number(counter.dataset.tally));
}

function animateStory(direction) {
  stage.dataset.enter = direction;
  storyTimer = window.setTimeout(stopStoryMotion, 960);
  const counter = stage.querySelector('[data-tally]');
  const total = Number(counter?.dataset.tally);
  if (!counter || !total) return;
  const start = performance.now() + 85;
  counter.textContent = '0';
  const tick = (now) => {
    if (!counter.isConnected || Number(counter.dataset.tally) !== total) return;
    const time = Math.max(0, Math.min(1, (now - start) / 650));
    counter.textContent = n(Math.round(total * (1 - (1 - time) ** 3)));
    if (time < 1) countFrame = requestAnimationFrame(tick);
  };
  countFrame = requestAnimationFrame(tick);
}

reduceMotion.addEventListener('change', ({ matches }) => { if (matches) stopStoryMotion(); });

function nodeKey(node) {
  if (node.nodeType !== Node.ELEMENT_NODE) return null;
  if (node.id) return `id:${node.id}`;
  if (node.dataset.action) return `action:${node.dataset.action}:${node.dataset.value}`;
  if (node.matches('li') && node.firstElementChild?.matches('[data-action]')) return `item:${nodeKey(node.firstElementChild)}`;
  if (node.matches('details')) return `details:${node.firstElementChild?.textContent}`;
  if (node.matches('option[value]')) return `option:${node.value}`;
  return null;
}

function syncNode(current, next) {
  if (current.isEqualNode(next)) return;
  if (current.nodeType !== Node.ELEMENT_NODE) {
    current.nodeValue = next.nodeValue;
    return;
  }
  const preserve = (name) => current.localName === 'details' && name === 'open';
  for (const name of current.getAttributeNames()) {
    if (!preserve(name) && !next.hasAttribute(name)) current.removeAttribute(name);
  }
  for (const { name, value } of next.attributes) {
    if (!preserve(name) && current.getAttribute(name) !== value) current.setAttribute(name, value);
  }
  syncChildren(current, next);
  if (current.localName === 'select' && current.value !== next.value) current.value = next.value;
}

function syncChildren(parent, nextParent) {
  const existing = new Set(parent.childNodes);
  const keyed = new Map([...existing].flatMap((node) => {
    const key = nodeKey(node);
    return key ? [[key, node]] : [];
  }));
  let cursor = parent.firstChild;
  for (const next of nextParent.childNodes) {
    const key = nodeKey(next);
    const similar = (node) => node.nodeType === next.nodeType && (
      node.nodeType !== Node.ELEMENT_NODE || (
        node.localName === next.localName && node.namespaceURI === next.namespaceURI && nodeKey(node) === key
        && (key || node.getAttribute('class') === next.getAttribute('class'))
      )
    );
    const found = key ? keyed.get(key) : cursor && similar(cursor) ? cursor : [...existing].find(similar);
    const current = found && existing.has(found) && similar(found) ? found : next.cloneNode(true);
    if (current !== cursor) parent.insertBefore(current, cursor);
    if (existing.delete(current)) syncNode(current, next);
    cursor = current.nextSibling;
  }
  for (const node of existing) node.remove();
}

function updateMarkup(parent, markup) {
  const template = document.createElement('template');
  template.innerHTML = markup;
  syncChildren(parent, template.content);
}

function changeRender(trigger) {
  const index = chapter();
  const detail = trigger?.closest('#chapter-detail') || (dialog.open && dialog.querySelector('#chapter-detail'));
  const root = detail || storyContent;
  const scroller = detail ? dialog : stage;
  const top = trigger?.getBoundingClientRect?.().top;
  const active = document.activeElement;
  const hadFocus = root.contains(active);
  if (detail && detailViews[index]) updateMarkup(detail, detailViews[index](report, state));
  updateMarkup(storyContent, storyViews[index](report, state));
  backdrop.show(storyBackdropKey(index, report, state), Number(trigger?.dataset?.value) < 0 ? -1 : 1);
  const subStep = chapters[index]?.[0] === 'rubric-top' ? state.rubricIdx
    : chapters[index]?.[0] === 'top-posts' ? state.topPostIdx
    : chapters[index]?.[0] === 'events' ? state.eventIdx
    : chapters[index]?.[0] === 'production' ? state.prodIdx : 0;
  syncStars(index, subStep, Boolean(trigger?.closest?.('.story-paddle')));
  if (chapters[index][0] === 'quiz') updateMarkup(navigation, nav(index));
  if (hadFocus && document.activeElement !== active) {
    const focus = active.isConnected && !active.closest('[inert]') ? active
      : active.dataset?.action?.startsWith('quiz-') ? stage.querySelector('.quiz-panel h2[tabindex]')
      : null;
    focus?.focus({ preventScroll: true });
  }
  if (trigger?.dataset?.action === 'quiz-next' || trigger?.dataset?.action === 'quiz-reset') stage.scrollTop = 0;
  if (trigger?.isConnected && top >= 0 && top < window.innerHeight) {
    const delta = trigger.getBoundingClientRect().top - top;
    if (Math.abs(delta) > 0.5) scroller.scrollBy({ top: delta, behavior: 'instant' });
  }
}

function showDialog(title, body, opener, detail = false, theme = '') {
  if (opener && !dialog.open) openedBy = opener;
  dialog.classList.toggle('story-detail-dialog', detail);
  if (detail && theme) dialog.dataset.theme = theme;
  else delete dialog.dataset.theme;
  dialog.innerHTML = `<header class="dialog-head"><h2 id="dialog-title">${e(title)}</h2><div class="form-actions">
    ${detail ? `<button class="button icon-button" type="button" data-action="detail-export" aria-label="Выгрузить подробности" title="Выгрузить подробности">${icon('download', 17)}</button>` : ''}
    <button class="button icon-button" type="button" data-action="close" autofocus aria-label="Закрыть">${icon('close')}</button></div></header><div class="dialog-body">${body}</div>`;
  if (!dialog.open) dialog.showModal();
  else dialog.querySelector('[data-action=close]')?.focus();
  stopTimelinePlay();
  stopPackMotion();
  backdrop.pause(true);
  dialog.scrollTop = 0;
}

function showDetail(trigger) {
  const index = chapter();
  const content = detailViews[index];
  if (content) showDialog(chapters[index][1], `<div id="chapter-detail">${content(report, state)}</div>`, trigger, true, chapters[index][2]);
}

function showMenu(trigger) {
  showDialog('Оглавление', `<nav class="menu-list" aria-label="Главы выпуска">${chapters.map(([id, title], i) =>
    `<a href="#${id}"${chapter() === i ? ' aria-current="page"' : ''}><span>${String(i).padStart(2, '0')}</span>${e(title)}</a>`).join('')}</nav>
    <div class="form-actions">
      <button class="button" type="button" data-action="import">Импорт JSON</button>
      <button class="button" type="button" data-action="export">Выгрузить PNG / видео</button>
      <button class="button" type="button" data-action="diagnostics">Диагностика</button>
      <button class="button" type="button" data-action="method">Методика</button>
    </div>`, trigger);
}

function formatBytes(bytes) {
  const value = Number(bytes) || 0;
  if (value >= 1024 * 1024) return `${n(value / (1024 * 1024))} МБ`;
  if (value >= 1024) return `${Math.max(1, Math.round(value / 1024))} КБ`;
  return `${value} Б`;
}

function syncImportDrop(input) {
  const zone = input?.closest('[data-import-drop]');
  if (!zone) return;
  const iconEl = zone.querySelector('.import-drop-icon');
  const hintEl = zone.querySelector('[data-import-hint]');
  const badgeEl = zone.querySelector('[data-import-badge]');
  const file = input.files?.[0];
  zone.classList.toggle('is-filled', Boolean(file));
  if (file) {
    if (iconEl) iconEl.innerHTML = icon('check', 24);
    if (hintEl) { hintEl.textContent = file.name; hintEl.title = file.name; }
    if (badgeEl) badgeEl.textContent = formatBytes(file.size);
  } else {
    if (iconEl) iconEl.innerHTML = icon('upload', 24);
    if (hintEl) { hintEl.innerHTML = 'Перетащите <b>result.json</b> или нажмите для выбора'; hintEl.removeAttribute('title'); }
    if (badgeEl) badgeEl.textContent = 'Telegram JSON';
  }
}

function showImport(trigger) {
  showDialog('Импорт Telegram JSON', `
    <p class="import-lead">Выберите свежий <strong>result.json</strong> новостного канала — все рубрики, альбомы, мероприятия и съёмки пересчитаются локально в браузере и никуда не отправятся.</p>
    <form id="import-form" class="import-form">
      <div class="import-zones ed-import-single">
        <label class="import-drop" data-import-drop="file">
          <input class="import-input" name="file" type="file" accept=".json,application/json" required>
          <span class="import-drop-icon" aria-hidden="true">${icon('upload', 24)}</span>
          <span class="import-drop-title">Экспорт канала (result.json)</span>
          <span class="import-drop-hint" data-import-hint>Перетащите <b>result.json</b> или нажмите для выбора</span>
          <span class="import-drop-badge" data-import-badge>Telegram JSON</span>
        </label>
      </div>
      <div class="import-actions">
        <button class="button primary import-submit" type="submit">Пересчитать итоги ${icon('arrow', 18)}</button>
        ${report !== initial ? '<button class="button import-demo-btn" type="button" data-action="reset-report">Вернуться к исходному отчёту</button>' : ''}
      </div>
      <p class="muted import-status" id="import-status" role="status"></p>
    </form>`, trigger);
}

function diagnostics(trigger) {
  const d = report.diagnostics;
  if (!d) return;
  showDialog('Диагностика парсера', `<p>Период отчёта: с ${dateLabel(report.start, true)} по ${dateLabel(report.end, true)} (${e(report.timezone)}).</p>
    ${table(['Показатель', 'Значение'], [
      ['Всего записей в файле', n(d.rawTotal)],
      ['Сообщений за период', n(d.periodRaw)],
      ['Логических публикаций (после группировки альбомов)', n(d.logicalPosts)],
      ['Мульти-альбомов объединено', n(d.albumsMerged)],
      ['Дополнительных кадров в альбомах', n(d.albumExtraFrames)],
      ['Постов в формате rich_message', n(d.richMessages)],
      ['Служебных записей', n(d.serviceMessages)],
      ['Распознанных рубрик', n(d.topicsCount)],
      ['Найдено мероприятий', n(report.events?.total || 0)],
      ['Найдено съёмок, подкастов и эфиров', n(report.production?.total || 0)],
    ])}`, trigger);
}

function method(trigger) {
  showDialog('Методика подсчёта', `<p><strong>Группировка альбомов:</strong> дополнительные фото и видео одного мульти-альбома (в той же рубрике и в пределах 2 секунд без отдельного текста) объединяются в одну логическую публикацию с суммированием реакций. При этом счётчики фото, видео и кружков учитывают все вложения целиком.</p>
    <p><strong>Рубрики:</strong> сообщения распределяются по форум-топикам через цепочку <code>reply_to_message_id</code> (включая 7 тематических веток и общую ветку «Главное и поздравления»). Поддерживаются как обычные текстовые массивы, так и формат <code>rich_message</code>.</p>
    <p><strong>Заголовки:</strong> при построении топов автоматически пропускаются короткие приветственные строки («Коллеги, привет!», «Друзья,») и аккуратно очищаются ведущие декоративные маркеры.</p>
    <p><strong>Мероприятия и продакшн:</strong> события объединяют рубрику «Мероприятия» и ключевые события из остальных веток (кроме внешних рыночных новостей), очищенные от служебных постов и дублей анонсов. Съёмки, ТВ-сюжеты, обучающий сериал, подкасты и интервью выделены в отдельный раздел.</p>`, trigger);
}

function showExport(trigger, detail = false) {
  if (detail) {
    const snapshot = document.createDocumentFragment();
    detailReturn = { snapshot, scrollTop: dialog.scrollTop, focus: trigger, theme: dialog.dataset.theme || '' };
    snapshot.append(...dialog.childNodes);
  }
  showDialog('Выгрузить итоги', `<p>Текущий экран: <strong>${e(chapters[chapter()][1])}</strong>${detail ? ' · подробности' : ''}.</p>
    <form id="export-form">
      ${detail ? '<input type="hidden" name="detail" value="yes">' : ''}
      <fieldset><legend>Размер</legend>
        <label class="radio"><input type="radio" name="size" value="desktop" checked> Десктоп · 1920 × 1080</label>
        <label class="radio"><input type="radio" name="size" value="mobile"> Телефон · 1080 × 1920</label>
      </fieldset>
      <label>Формат <select name="kind"><option value="png">Текущий экран · PNG</option><option value="motion">Текущий экран · анимация</option><option value="full">Все главы · анимация</option></select></label>
      <div class="form-actions"><button type="submit" class="button primary">${icon('download', 17)} Подготовить файл</button>
      ${detail ? '<button type="button" class="button" data-action="close">К подробностям</button>' : ''}</div>
      <p class="muted" id="export-status" role="status">Изображение и видео создаются локально в браузере.</p>
      <div id="export-result"></div>
    </form>`, trigger);
}

function releaseExports() {
  for (const url of exportUrls) URL.revokeObjectURL(url);
  exportUrls = [];
}

function closeDialog() {
  if (!detailReturn) { dialog.close(); return; }
  const { snapshot, scrollTop, focus, theme } = detailReturn;
  detailReturn = null;
  activeExport?.abort();
  releaseExports();
  dialog.classList.add('story-detail-dialog');
  if (theme) dialog.dataset.theme = theme;
  else delete dialog.dataset.theme;
  dialog.replaceChildren(snapshot);
  dialog.scrollTop = scrollTop;
  focus.focus({ preventScroll: true });
}

function hideToast() {
  clearTimeout(toastTimer);
  if (toastBar) toastBar.hidden = true;
}

function toast(message) {
  live.textContent = message;
  if (!toastBar) return;
  clearTimeout(toastTimer);
  toastBar.innerHTML = `<span class="story-toast-text">${e(message)}</span><button type="button" class="story-toast-close" data-action="toast-close" aria-label="Скрыть уведомление">${icon('close', 14)}</button>`;
  toastBar.hidden = false;
  toastTimer = window.setTimeout(hideToast, 4500);
}

function analyze(form) {
  worker?.terminate();
  const file = form.elements.file?.files?.[0];
  const status = form.querySelector('#import-status');
  if (!file) {
    status.textContent = 'Выберите файл result.json из экспорта Telegram.';
    status.classList.add('error');
    return;
  }
  const submit = form.querySelector('[type=submit]');
  submit.disabled = true;
  status.textContent = 'Разбираем рубрики, альбомы, мероприятия и съёмки…';
  status.classList.remove('error');

  const finish = (error, imported) => {
    worker?.terminate();
    worker = null;
    submit.disabled = false;
    if (error) {
      status.textContent = error;
      status.classList.add('error');
      return;
    }
    report = imported;
    state = fresh(report);
    dialog.close();
    go('cover');
    toast(`Импорт готов: ${n(report.total)} публикаций и ${n(report.reactions.total)} реакций.`);
  };

  worker = new Worker(new URL('./import-worker.mjs', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }) => finish(data.error, data.report);
  worker.onerror = () => finish('Обработка файла прервалась. Откройте сайт через локальный сервер.');
  worker.postMessage({ file });
}

async function exportFile(form) {
  const data = new FormData(form);
  const kind = data.get('kind');
  const status = form.querySelector('#export-status');
  const target = form.querySelector('#export-result');
  const submit = form.querySelector('[type=submit]');
  const session = new AbortController();
  activeExport = session;
  status.classList.remove('error');
  status.textContent = kind === 'png' ? 'Рисуем экран…' : 'Записываем анимацию…';
  releaseExports();
  target.replaceChildren();
  submit.disabled = true;
  try {
    const { makeExport } = await import('./export.mjs');
    const result = await makeExport(report, state, {
      index: chapter(),
      size: data.get('size'),
      kind,
      detail: data.get('detail') === 'yes',
      signal: session.signal,
      progress: (fraction) => { status.textContent = `Записываем анимацию… ${Math.round(fraction * 100)}%`; },
    });
    if (session.signal.aborted) return;
    const url = URL.createObjectURL(result.blob);
    exportUrls.push(url);
    const actionsRow = document.createElement('div');
    actionsRow.className = 'form-actions';
    const anchor = document.createElement('a');
    anchor.className = 'button primary';
    anchor.href = url;
    anchor.download = result.filename;
    anchor.textContent = 'Скачать готовый файл';
    actionsRow.append(anchor);
    target.append(actionsRow);
    const preview = document.createElement(kind === 'png' ? 'img' : 'video');
    preview.src = url;
    preview.className = 'export-preview';
    if (kind === 'png') preview.alt = 'Предпросмотр PNG';
    else { preview.controls = true; preview.playsInline = true; }
    target.append(preview);
    status.textContent = `Файл готов · ${result.filename.split('.').at(-1).toUpperCase()}`;
  } catch (error) {
    if (!session.signal.aborted) {
      status.classList.add('error');
      status.textContent = error.message || 'Не удалось подготовить файл.';
    }
  } finally {
    submit.disabled = false;
    if (activeExport === session) activeExport = null;
  }
}

async function downloadSummaryPng(trigger) {
  trigger.disabled = true;
  try {
    const { makeExport } = await import('./export.mjs');
    const { blob, filename } = await makeExport(report, state, { index: chapter(), size: 'mobile', kind: 'png' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    toast('Итоговая карточка сохранена в PNG.');
    fx.pulseAt(trigger, { count: 22, emojis: topChannelEmojis(), speed: 300, sfx: 'correct' });
  } catch (error) {
    showDialog('Экспорт', `<p class="error">${e(error.message)}</p>`, trigger);
  } finally {
    trigger.disabled = false;
  }
}

async function toggleSound() {
  if (!music || changingSound) return;
  changingSound = true;
  try {
    if (soundOn) music.stop();
    else await music.start();
    soundOn = !soundOn;
    const control = header.querySelector('[data-action=sound]');
    control?.setAttribute('aria-pressed', String(soundOn));
    if (control) {
      control.title = soundOn ? 'Выключить музыку' : 'Включить музыку';
      control.innerHTML = icon(soundOn ? 'sound' : 'mute', 18);
    }
    if (soundOn && document.hidden) music.stop();
  } catch {
    toast('Не удалось включить звук в этом браузере.');
  } finally {
    changingSound = false;
  }
}

const actions = {
  menu: (_, trigger) => showMenu(trigger),
  close: closeDialog,
  import: (_, trigger) => showImport(trigger),
  'toast-close': hideToast,
  detail: (_, trigger) => showDetail(trigger),
  'detail-export': (_, trigger) => showExport(trigger, true),
  diagnostics: (_, trigger) => diagnostics(trigger),
  method: (_, trigger) => method(trigger),
  export: (_, trigger) => showExport(trigger),
  'summary-png': (_, trigger) => downloadSummaryPng(trigger),
  sound: toggleSound,
  'reset-report': () => { report = initial; state = fresh(report); dialog.close(); go('cover'); toast('Возвращён исходный отчёт.'); },
  month: (value) => { state.month = Number(value); },
  cell: (value) => { state.cell = Number(value); },
  format: (value) => {
    if (state.format !== value) {
      state.format = value;
      state.formatMonth = peakIndex(report.formats?.[value]?.monthly || []);
    }
  },
  'format-month': (value) => { state.formatMonth = Number(value); },
  'rubric-mode': (value) => { state.rubricMode = value === 'engagement' ? 'engagement' : 'posts'; },
  'rubric-turn': (value) => {
    const total = report.rubrics?.length || 1;
    state.rubricIdx = (state.rubricIdx + Number(value) + total) % total;
  },
  'rubric-pick': (value) => { state.rubricIdx = Number(value) || 0; },
  'top-post-turn': (value) => {
    const total = Math.min(10, report.topPosts?.length || 1);
    state.topPostIdx = (state.topPostIdx + Number(value) + total) % total;
  },
  'event-turn': (value) => {
    const total = (report.events?.featured?.length || report.events?.items?.length || 1);
    state.eventIdx = (state.eventIdx + Number(value) + total) % total;
  },
  'event-cat': (value) => { state.eventCat = value || 'all'; },
  'prod-filter': (value) => { state.prodFilter = value || 'all'; state.prodIdx = 0; },
  'prod-turn': (value) => {
    const all = report.production?.items || [];
    const list = state.prodFilter === 'all' ? all : all.filter((item) => item.kind === state.prodFilter);
    const total = Math.max(1, list.length);
    state.prodIdx = (state.prodIdx + Number(value) + total) % total;
  },
  'polls-tab': (value) => { state.pollsTab = value === 'themes' ? 'themes' : 'polls'; },
  'tl-play': () => { if (state.tlPlaying) stopTimelinePlay(); else startTimelinePlay(); },
  'tl-pick': (value, trigger) => {
    stopTimelinePlay();
    const items = timelineItems(report, state.tlFilter, state.tlHidden);
    if (!items.length) return;
    state.tlIndex = Math.max(0, Math.min(items.length - 1, Number(value) || 0));
    if (trigger?.closest('#dialog') && dialog.open) {
      dialog.close();
      changeRender();
    } else syncTimelineUI();
  },
  'tl-step': (value) => {
    stopTimelinePlay();
    const items = timelineItems(report, state.tlFilter, state.tlHidden);
    if (items.length < 2) return;
    state.tlIndex = (state.tlIndex + Number(value) + items.length) % items.length;
    syncTimelineUI();
    music?.sfx('tap');
  },
  'tl-filter': (value) => { stopTimelinePlay(); state.tlFilter = value || 'all'; state.tlIndex = 0; },
  'tl-hide': (value) => {
    stopTimelinePlay();
    if (!value) return;
    if (!state.tlHidden.includes(value)) state.tlHidden = [...state.tlHidden, value];
    const items = timelineItems(report, state.tlFilter, state.tlHidden);
    state.tlIndex = Math.max(0, Math.min(items.length - 1, state.tlIndex));
  },
  'tl-restore': () => { stopTimelinePlay(); state.tlHidden = []; state.tlIndex = 0; },
  'pack-open': () => {
    const scene = storyContent.querySelector('[data-pack-scene]');
    if (scene) triggerPackOpen(scene, Number(scene.style.getPropertyValue('--tear')) || 0);
  },
  'pack-reset': () => { stopPackMotion(); state.summaryOpened = false; },
  answer: (value, trigger, point) => {
    if (state.answers[state.question] !== undefined) return;
    state.answers[state.question] = value;
    const current = buildQuiz(report)[state.question];
    if (current && value === current.correct) {
      fx.pulseAt(trigger, { x: point?.x, y: point?.y, count: 22, emojis: current.kind === 'emoji' ? [current.correct] : topChannelEmojis().slice(0, 2), speed: 290, sfx: 'correct' });
    } else music?.sfx('wrong');
  },
  'quiz-next': () => {
    const all = buildQuiz(report);
    if (state.question + 1 >= all.length) {
      state.quizDone = true;
      const right = all.filter((q, j) => state.answers[j] === q.correct).length;
      if (right * 2 >= all.length) {
        fx.celebrate(topChannelEmojis());
        music?.sfx('correct');
      }
    } else {
      state.question++;
      music?.sfx('tap');
    }
  },
  'quiz-reset': () => { state.question = 0; state.answers = {}; state.quizDone = false; },
  'cover-spark': (_, trigger, point) => {
    trigger.classList.remove('toy-pop');
    void trigger.offsetWidth;
    trigger.classList.add('toy-pop');
    fx.pulseAt(trigger, { x: point?.x, y: point?.y, count: 24, emojis: topChannelEmojis(), speed: 310, sfx: 'spark' });
  },
  'toy-spark': (kind, trigger, point) => {
    trigger.classList.remove('toy-pop');
    void trigger.offsetWidth;
    trigger.classList.add('toy-pop');
    const emojis = kind === 'pulse' ? ['📅', '⚡', '✨'] : topChannelEmojis().slice(0, 2);
    fx.pulseAt(trigger, { x: point?.x, y: point?.y, count: 18, emojis, speed: 260, sfx: 'spark' });
  },
  'lock-toggle': (_, trigger) => {
    const input = document.querySelector('#lock-password');
    if (!input) return;
    const nextVisible = input.type === 'password';
    input.type = nextVisible ? 'text' : 'password';
    trigger.setAttribute('aria-pressed', String(nextVisible));
    trigger.setAttribute('aria-label', nextVisible ? 'Скрыть пароль' : 'Показать пароль');
    trigger.title = nextVisible ? 'Скрыть пароль' : 'Показать пароль';
    trigger.classList.toggle('is-visible', nextVisible);
  },
  'emoji-pop': (glyph, trigger, point) => {
    state.emojiCombo = (state.emojiCombo || 0) + 1;
    const rect = trigger.getBoundingClientRect();
    const x = Number.isFinite(point?.x) ? point.x : rect.left + rect.width / 2;
    const y = Number.isFinite(point?.y) ? point.y : rect.top + rect.height / 2;
    fx.emojiFountain(x, y, glyph || '❤️', state.emojiCombo);
    music?.sfx(state.emojiCombo % 5 === 0 ? 'correct' : 'spark');
    trigger.classList.remove('toy-pop');
    void trigger.offsetWidth;
    trigger.classList.add('toy-pop');
  },
};

const withoutRender = new Set(['menu', 'close', 'detail', 'detail-export', 'import', 'toast-close', 'diagnostics', 'method', 'export', 'summary-png', 'sound', 'reset-report', 'cover-spark', 'toy-spark', 'tl-play', 'tl-pick', 'tl-step', 'pack-open', 'lock-toggle']);

// --- Booster pack rip animation ---
function stopPackMotion() {
  if (packRipFrame) { cancelAnimationFrame(packRipFrame); packRipFrame = 0; }
  if (packRevealTimer) { clearTimeout(packRevealTimer); packRevealTimer = 0; }
  packDrag = null;
}

function finishPackOpen(scene) {
  if (!scene?.isConnected) return;
  const pack = scene.querySelector('[data-pack]');
  const shell = scene.querySelector('[data-pack-shell]');
  const reveal = scene.querySelector('[data-pack-reveal]');
  if (!reveal) return;
  state.summaryOpened = true;
  reveal.removeAttribute('aria-hidden');
  reveal.inert = false;
  if (reduceMotion.matches) {
    scene.dataset.packState = 'revealed';
    if (shell) shell.hidden = true;
    return;
  }
  scene.style.setProperty('--tear', '1');
  scene.dataset.packState = 'opening';
  const rect = (pack || scene).getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + Math.min(rect.height * 0.24, 90);
  const stageRect = stage.getBoundingClientRect();
  backdrop.ripple(
    Math.max(0.08, Math.min(0.92, (cx - stageRect.left) / Math.max(1, stageRect.width))),
    Math.max(0.08, Math.min(0.92, (cy - stageRect.top) / Math.max(1, stageRect.height)))
  );
  fx.packSupernova(cx, cy, topChannelEmojis());
  music?.sfx('pack-open');
  packRevealTimer = window.setTimeout(() => {
    packRevealTimer = 0;
    if (!scene.isConnected) return;
    scene.dataset.packState = 'revealed';
    if (shell) shell.hidden = true;
  }, 1050);
}

function triggerPackOpen(scene, fromProgress = 0) {
  if (!scene?.isConnected) return;
  if (['opening', 'revealed'].includes(scene.dataset.packState)) return;
  stopPackMotion();
  if (reduceMotion.matches || fromProgress >= 0.96) {
    finishPackOpen(scene);
    return;
  }
  scene.dataset.packState = 'tearing';
  const tearZone = scene.querySelector('[data-pack-tear]');
  const start = performance.now();
  const duration = Math.max(180, Math.round((1 - fromProgress) * 420));
  let lastTick = fromProgress;
  const stepRip = (now) => {
    if (!scene.isConnected || scene.dataset.packState !== 'tearing') { packRipFrame = 0; return; }
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - (1 - t) ** 2.2;
    const p = fromProgress + (1 - fromProgress) * eased;
    scene.style.setProperty('--tear', p.toFixed(4));
    if (p - lastTick >= 0.085 && tearZone) {
      lastTick = p;
      const rect = tearZone.getBoundingClientRect();
      fx.tearSpark(rect.left + rect.width * p, rect.bottom);
      music?.sfx('tear');
    }
    if (t >= 1) { packRipFrame = 0; finishPackOpen(scene); }
    else packRipFrame = requestAnimationFrame(stepRip);
  };
  packRipFrame = requestAnimationFrame(stepRip);
}

// --- Interactive timeline scrubbing & autoplay ---
function syncTimelineUI(posOverride = null, animateCard = true) {
  const wrap = storyContent.querySelector('[data-tl-wrap]');
  if (!wrap || !report) return;
  const items = timelineItems(report, state.tlFilter, state.tlHidden);
  if (!items.length) return;
  const idx = Math.max(0, Math.min(items.length - 1, state.tlIndex || 0));
  state.tlIndex = idx;
  const active = items[idx];
  const pos = posOverride === null ? active.visualPos : Math.max(0.02, Math.min(0.98, posOverride));
  wrap.style.setProperty('--tl-pos', `${(pos * 100).toFixed(2)}%`);
  wrap.style.setProperty('--tl-shift', `${((pos - 0.5) * 18).toFixed(2)}%`);
  wrap.querySelectorAll('.story-tl-pin').forEach((pin, i) => pin.setAttribute('aria-pressed', String(i === idx)));
  const playBtn = wrap.querySelector('[data-action="tl-play"]');
  if (playBtn) {
    playBtn.setAttribute('aria-pressed', String(Boolean(state.tlPlaying)));
    playBtn.innerHTML = `${icon(state.tlPlaying ? 'pause' : 'play', 15)}<span>${state.tlPlaying ? 'Пауза' : 'Автоплей'}</span>`;
  }
  const prevIdx = wrap.dataset.tlActive === undefined ? -1 : Number(wrap.dataset.tlActive);
  wrap.dataset.tlActive = String(idx);
  if (prevIdx !== idx) {
    const inner = wrap.querySelector('[data-tl-card-inner]');
    if (inner) {
      inner.innerHTML = timelineCardBody(active, items.length);
      if (animateCard && !reduceMotion.matches) {
        inner.classList.remove('is-swapping');
        void inner.offsetWidth;
        inner.classList.add('is-swapping');
      }
    }
  }
}

function stopTimelinePlay() {
  if (tlFrame) { cancelAnimationFrame(tlFrame); tlFrame = 0; }
  if (state.tlPlaying) { state.tlPlaying = false; syncTimelineUI(null, false); }
}

function startTimelinePlay() {
  if (!report) return;
  const items = timelineItems(report, state.tlFilter, state.tlHidden);
  if (items.length < 2) return;
  if (state.tlIndex >= items.length - 1) {
    state.tlIndex = 0;
    syncTimelineUI(items[0].visualPos, true);
  }
  state.tlPlaying = true;
  syncTimelineUI(items[state.tlIndex].visualPos, false);
  const HOLD_MS = reduceMotion.matches ? 2100 : 2300;
  const GLIDE_MS = reduceMotion.matches ? 0 : 520;
  let phase = 'hold';
  let phaseStart = performance.now();
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const tick = (now) => {
    if (!state.tlPlaying || chapters[chapter()]?.[0] !== 'timeline') { stopTimelinePlay(); return; }
    const list = timelineItems(report, state.tlFilter, state.tlHidden);
    if (list.length < 2) { stopTimelinePlay(); return; }
    const i = Math.max(0, Math.min(list.length - 1, state.tlIndex));
    const elapsed = now - phaseStart;
    if (phase === 'hold') {
      if (elapsed >= HOLD_MS) {
        if (i >= list.length - 1) { stopTimelinePlay(); return; }
        if (GLIDE_MS === 0) {
          state.tlIndex = i + 1;
          syncTimelineUI(list[i + 1].visualPos, false);
          phaseStart = now;
        } else { phase = 'glide'; phaseStart = now; }
      }
    } else {
      const t = Math.min(1, elapsed / GLIDE_MS);
      const fromPos = list[i].visualPos;
      const toPos = list[i + 1].visualPos;
      if (t >= 1) {
        state.tlIndex = i + 1;
        syncTimelineUI(toPos, true);
        phase = 'hold';
        phaseStart = now;
      } else syncTimelineUI(fromPos + (toPos - fromPos) * ease(t), false);
    }
    tlFrame = requestAnimationFrame(tick);
  };
  tlFrame = requestAnimationFrame(tick);
}

function scrubTimelineAt(scrub, clientX) {
  if (!report) return;
  const rail = scrub.querySelector('.story-tl-rail') || scrub;
  const rect = rail.getBoundingClientRect();
  if (!rect.width) return;
  const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  const items = timelineItems(report, state.tlFilter, state.tlHidden);
  if (!items.length) return;
  if (state.tlPlaying) stopTimelinePlay();
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i < items.length; i++) {
    const d = Math.abs(items[i].visualPos - ratio);
    if (d < bestDist) { bestDist = d; best = i; }
  }
  state.tlIndex = best;
  syncTimelineUI(ratio, true);
}

// --- Pointer & Gesture listeners ---
stage.addEventListener('pointerdown', (event) => {
  const tearZone = event.target.closest('[data-pack-tear]');
  if (tearZone) {
    const scene = tearZone.closest('[data-pack-scene]');
    if (!scene || !['sealed', 'tearing'].includes(scene.dataset.packState)) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    stopPackMotion();
    const rect = tearZone.getBoundingClientRect();
    packDrag = { id: event.pointerId, scene, tearZone, rect, startX: event.clientX, moved: 0, progress: 0, lastSpark: 0 };
    scene.dataset.packState = 'tearing';
    tearZone.setPointerCapture?.(event.pointerId);
    return;
  }
  const scrub = event.target.closest('[data-tl-scrub]');
  if (!scrub) return;
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  tlScrubPointer = { id: event.pointerId, scrub };
  if (!event.target.closest('.story-tl-pin')) scrub.setPointerCapture?.(event.pointerId);
  scrubTimelineAt(scrub, event.clientX);
});

stage.addEventListener('pointermove', (event) => {
  if (packDrag && packDrag.id === event.pointerId) {
    const dx = event.clientX - packDrag.startX;
    packDrag.moved = Math.max(packDrag.moved, Math.abs(dx));
    const width = Math.max(80, packDrag.rect.width * 0.84);
    const p = Math.max(0, Math.min(1, dx / width));
    packDrag.progress = p;
    packDrag.scene.style.setProperty('--tear', p.toFixed(4));
    if (p - packDrag.lastSpark >= 0.07) {
      packDrag.lastSpark = p;
      fx.tearSpark(packDrag.rect.left + packDrag.rect.width * p, packDrag.rect.bottom);
      music?.sfx('tear');
    }
    if (p >= 0.78) {
      const { scene } = packDrag;
      packDrag = null;
      triggerPackOpen(scene, p);
    }
    return;
  }
  if (tlScrubPointer && tlScrubPointer.id === event.pointerId) {
    scrubTimelineAt(tlScrubPointer.scrub, event.clientX);
    return;
  }
  if (event.pointerType !== 'mouse' || dialog.open) return;
  const scrub = event.target.closest('[data-tl-scrub]');
  if (scrub) scrubTimelineAt(scrub, event.clientX);
});

stage.addEventListener('pointerup', (event) => {
  if (packDrag && packDrag.id === event.pointerId) {
    const { scene, moved, progress } = packDrag;
    packDrag = null;
    if (moved < 12 || progress >= 0.38) triggerPackOpen(scene, moved < 12 ? 0 : progress);
    else { scene.dataset.packState = 'sealed'; scene.style.setProperty('--tear', '0'); }
    return;
  }
  if (tlScrubPointer && tlScrubPointer.id === event.pointerId) {
    tlScrubPointer = null;
    syncTimelineUI(null, false);
  }
});

stage.addEventListener('pointercancel', (event) => {
  if (packDrag && packDrag.id === event.pointerId) {
    const { scene } = packDrag;
    packDrag = null;
    scene.dataset.packState = 'sealed';
    scene.style.setProperty('--tear', '0');
    return;
  }
  if (tlScrubPointer && tlScrubPointer.id === event.pointerId) {
    tlScrubPointer = null;
    syncTimelineUI(null, false);
  }
});

stage.addEventListener('pointerout', (event) => {
  if (event.pointerType !== 'mouse' || tlScrubPointer) return;
  const scrub = event.target.closest('[data-tl-scrub]');
  if (scrub && !scrub.contains(event.relatedTarget)) syncTimelineUI(null, false);
});

function activate(trigger, point = null) {
  if (trigger.getAttribute('aria-disabled') === 'true') return;
  const { action, value } = trigger.dataset;
  actions[action]?.(value, trigger, point);
  if (!withoutRender.has(action)) changeRender(trigger);
}

document.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-action]');
  if (trigger) {
    const point = event.detail > 0 || event.clientX || event.clientY ? { x: event.clientX, y: event.clientY } : null;
    activate(trigger, point);
  } else if (dialog.open && event.target.closest('a[href^="#"]')) {
    dialog.close();
  } else if (event.target === dialog) {
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeDialog();
  }
});

document.addEventListener('keydown', (event) => {
  const cell = event.target.closest('[data-action=cell]');
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -24, ArrowDown: 24 }[event.key];
  if (cell && step) {
    event.preventDefault();
    state.cell = Math.max(0, Math.min(167, Number(cell.dataset.value) + step));
    changeRender(cell);
    dialog.querySelector(`[data-action=cell][data-value="${state.cell}"]`)?.focus({ preventScroll: true });
    return;
  }
  const trigger = event.target.closest('[role=button][data-action], [data-pack-tear]');
  if (trigger && ['Enter', ' '].includes(event.key)) {
    event.preventDefault();
    if (trigger.hasAttribute('data-pack-tear')) {
      const scene = trigger.closest('[data-pack-scene]');
      if (scene) triggerPackOpen(scene, 0);
    } else activate(trigger);
  }
  if (!report || dialog.open || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.target.closest('input,select,textarea,[contenteditable]')) return;
  if (!event.repeat && (event.code === 'KeyM' || event.key.toLowerCase() === 'm')) { void toggleSound(); return; }
  if (chapters[chapter()]?.[0] === 'quiz' && !state.quizDone && !event.repeat) {
    if (/^[1-4]$/.test(event.key) && state.answers[state.question] === undefined) {
      const option = stage.querySelectorAll('.quiz-options [data-action="answer"]')[Number(event.key) - 1];
      if (option) { event.preventDefault(); activate(option); return; }
    }
    if (event.key === 'Enter' && state.answers[state.question] !== undefined && !event.target.closest('button,a')) {
      const nextBtn = stage.querySelector('[data-action="quiz-next"]');
      if (nextBtn) { event.preventDefault(); activate(nextBtn); return; }
    }
  }
  if (event.target.closest('button,[role=button],summary')) return;
  const vertical = !scrollable() && !event.target.closest('a') && !event.repeat;
  const direction = event.key === 'ArrowRight' || (vertical && ['ArrowDown', 'PageDown', ' '].includes(event.key)) ? 1
    : event.key === 'ArrowLeft' || (vertical && ['ArrowUp', 'PageUp'].includes(event.key)) ? -1 : 0;
  const destination = direction && neighbour(chapter(), direction);
  if (destination) { event.preventDefault(); go(destination[0]); }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopTimelinePlay();
  if (!soundOn) return;
  if (document.hidden) music.stop();
  else void music.start().catch(() => undefined);
});

document.addEventListener('submit', (event) => {
  if (event.target.id === 'lock-form') {
    event.preventDefault();
    void unlockWithPassword(event.target);
    return;
  }
  if (!['import-form', 'export-form'].includes(event.target.id)) return;
  event.preventDefault();
  if (event.target.id === 'import-form') analyze(event.target);
  else exportFile(event.target);
});

dialog.addEventListener('close', () => {
  backdrop.pause(false);
  detailReturn = null;
  delete dialog.dataset.theme;
  worker?.terminate();
  worker = null;
  activeExport?.abort();
  setTimeout(releaseExports, 2000);
  if (openedBy?.isConnected) openedBy.focus({ preventScroll: true });
  openedBy = null;
});

dialog.addEventListener('cancel', (event) => {
  if (!detailReturn) return;
  event.preventDefault();
  closeDialog();
});

document.addEventListener('change', ({ target }) => {
  if (target.closest?.('#import-form') && target.type === 'file') {
    syncImportDrop(target);
    return;
  }
  if (target.id === 'heat-day' || target.id === 'heat-hour') {
    state.cell = Number(dialog.querySelector('#heat-day').value) * 24 + Number(dialog.querySelector('#heat-hour').value);
    changeRender(target);
  }
});

window.addEventListener('hashchange', () => {
  if (location.hash === '#main') return;
  if (dialog.open) dialog.close();
  render();
  stage.querySelector('#chapter-title')?.focus({ preventScroll: true });
});

let swipeStart = null;
const resetDrag = () => {
  storyContent.classList.remove('is-dragging');
  storyContent.style.removeProperty('transform');
};
stage.addEventListener('touchstart', (event) => {
  swipeStart = null;
  resetDrag();
  if (dialog.open || event.touches.length !== 1 || event.target.closest('input,select,button,a,textarea,[data-tl-scrub],[data-pack-tear],[data-pack]')) return;
  const { clientX: x, clientY: y } = event.touches[0];
  if (x > 18 && x < window.innerWidth - 18) swipeStart = { x, y, t: performance.now(), axis: null };
}, { passive: true });
stage.addEventListener('touchmove', (event) => {
  if (!swipeStart || reduceMotion.matches || dialog.open || event.touches.length !== 1) return;
  const { clientX: x, clientY: y } = event.touches[0];
  const dx = x - swipeStart.x;
  const dy = y - swipeStart.y;
  if (!swipeStart.axis && (Math.abs(dx) > 12 || Math.abs(dy) > 12)) {
    swipeStart.axis = Math.abs(dx) >= 1.25 * Math.abs(dy) ? 'x' : 'y';
  }
  if (swipeStart.axis !== 'x') return;
  const hasDest = Boolean(neighbour(chapter(), dx < 0 ? 1 : -1));
  const damp = hasDest ? 0.36 : 0.14;
  const offset = Math.max(-90, Math.min(90, dx * damp));
  storyContent.classList.add('is-dragging');
  storyContent.style.transform = `translate3d(${offset.toFixed(1)}px,0,0)`;
}, { passive: true });
stage.addEventListener('touchcancel', () => { swipeStart = null; resetDrag(); }, { passive: true });
stage.addEventListener('touchend', (event) => {
  const start = swipeStart;
  swipeStart = null;
  resetDrag();
  if (!start || dialog.open || !report || event.touches.length || event.changedTouches.length !== 1) return;
  const { clientX: x, clientY: y } = event.changedTouches[0];
  const dx = x - start.x;
  const dy = y - start.y;
  const elapsed = Math.max(1, performance.now() - start.t);
  const velocity = Math.abs(dx) / elapsed;
  const delta = Math.abs(dx) >= 1.4 * Math.abs(dy) ? dx : (!scrollable() && Math.abs(dy) >= 1.4 * Math.abs(dx) ? dy : 0);
  if (Math.abs(delta) < 52 && !(Math.abs(dx) > 28 && velocity > 0.45 && Math.abs(dx) >= 1.4 * Math.abs(dy))) return;
  const destination = neighbour(chapter(), delta < 0 ? 1 : -1);
  if (destination) go(destination[0]);
}, { passive: true });

let lastWheel = 0;
let wheelAmount = 0;
let wheelAdvanced = false;
stage.addEventListener('wheel', (event) => {
  if (dialog.open || !report || scrollable() || event.ctrlKey || event.target.closest('input,select,textarea')) return;
  const now = performance.now();
  if (now - lastWheel > 230) { wheelAdvanced = false; wheelAmount = 0; }
  lastWheel = now;
  const delta = event.deltaMode ? event.deltaY * 16 : event.deltaY;
  if (wheelAdvanced || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
  wheelAmount += delta;
  if (Math.abs(wheelAmount) < 24) return;
  wheelAdvanced = true;
  const destination = neighbour(chapter(), wheelAmount > 0 ? 1 : -1);
  if (destination) go(destination[0]);
}, { passive: true });

function showLockScreen(envelope, message = '') {
  lockedEnvelope = envelope;
  stopStoryMotion();
  stopTimelinePlay();
  stopPackMotion();
  backdrop.show('wave-hero', 0);
  syncStars(0, 0, false);
  header.innerHTML = `<div class="story-header-inner">
    <div class="story-chrome"><span class="brand story-brand"><img src="./assets/star.png" alt="" width="34" height="40"><span><b>ДРЭЦП</b><small>2026 · Закрытый выпуск</small></span></span></div>
  </div>`;
  navigation.innerHTML = '';
  document.title = 'ДРЭЦП · Вход по паролю';
  storyContent.innerHTML = `<section class="story story-lock" data-theme="cover" aria-labelledby="lock-title">
    <div class="story-inner lock-inner">
      <div class="lock-card">
        <div class="lock-orb">
          <img src="./assets/cover.jpg" alt="" width="88" height="88">
        </div>
        <p class="story-kicker">Закрытый выпуск команды</p>
        <h1 id="lock-title" class="lock-title">ДРЭЦП · Итоги 2026</h1>
        <p class="lock-lead">Введите пароль, чтобы расшифровать выпуск и открыть статистику канала</p>
        <form id="lock-form" class="lock-form" autocomplete="off">
          <div class="lock-field">
            <input id="lock-password" name="password" type="password" class="lock-input" placeholder="Пароль доступа" autocomplete="current-password" required autofocus>
            <button type="button" class="lock-toggle" data-action="lock-toggle" aria-label="Показать пароль" aria-pressed="false" title="Показать пароль">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
          </div>
          <p id="lock-error" class="lock-error" role="alert">${e(message)}</p>
          <button type="submit" class="button story-next lock-submit">Открыть итоги ${icon('arrow')}</button>
        </form>
        <p class="lock-foot">Данные расшифровываются локально в браузере (AES-256-GCM)</p>
      </div>
    </div>
  </section>`;
  stage.scrollTop = 0;
  storyContent.querySelector('#lock-password')?.focus({ preventScroll: true });
}

async function unlockWithPassword(form) {
  if (!lockedEnvelope) return;
  const input = form.querySelector('#lock-password');
  const errorEl = form.querySelector('#lock-error');
  const submit = form.querySelector('.lock-submit');
  const card = form.closest('.lock-card');
  const password = input?.value?.trim() || '';
  if (!password) {
    if (errorEl) errorEl.textContent = 'Введите пароль для входа.';
    input?.focus();
    return;
  }
  if (submit) {
    submit.disabled = true;
    submit.textContent = 'Расшифровываем…';
  }
  if (errorEl) errorEl.textContent = '';
  try {
    const decrypted = await decryptReport(lockedEnvelope, password);
    if (decrypted?.version !== 2) throw new Error('Некорректная версия отчёта.');
    try { sessionStorage.setItem(PASS_STORAGE_KEY, password); } catch {}
    lockedEnvelope = null;
    initial = decrypted;
    report = initial;
    state = fresh(report);
    render();
  } catch (err) {
    if (errorEl) errorEl.textContent = err?.message || 'Неверный пароль. Попробуйте ещё раз.';
    if (submit) {
      submit.disabled = false;
      submit.innerHTML = `Открыть итоги ${icon('arrow')}`;
    }
    if (card && !reduceMotion.matches) {
      card.classList.remove('is-shake');
      void card.offsetWidth;
      card.classList.add('is-shake');
    }
    input?.select?.();
    input?.focus();
  }
}

async function start() {
  try {
    const encResponse = await fetch('./report.enc.json');
    if (encResponse.ok) {
      const envelope = await encResponse.json();
      let savedPass = '';
      try { savedPass = sessionStorage.getItem(PASS_STORAGE_KEY) || ''; } catch {}
      if (savedPass) {
        try {
          const decrypted = await decryptReport(envelope, savedPass);
          if (decrypted?.version === 2) {
            initial = decrypted;
            report = initial;
            state = fresh(report);
            render();
            return;
          }
        } catch {
          try { sessionStorage.removeItem(PASS_STORAGE_KEY); } catch {}
        }
      }
      showLockScreen(envelope);
      return;
    }
    const response = await fetch('./report.json');
    if (!response.ok) throw new Error();
    initial = await response.json();
    if (initial.version !== 2) throw new Error();
    report = initial;
    state = fresh(report);
    render();
  } catch {
    storyContent.innerHTML = '<p class="notice">Не удалось загрузить отчёт. Запустите локальный сервер (npm start) и откройте адрес в браузере.</p>';
  }
}

start();
