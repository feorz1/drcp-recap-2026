import { MEDIA_FORMATS } from './rules.mjs';
import {
  buildQuiz,
  chapters,
  dictionarySelection,
  readerSelection,
  rubricRanking,
  clockLabel,
  dateLabel,
  detailSummary,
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
  quizVerdict,
  reactionsWord,
  shortMonth,
  summaryStats,
  table,
  timelineItems,
  week,
  weekFull,
} from './ui.mjs';

const empty = (value) => `<p class="empty">${e(value)}</p>`;
const button = (action, value, label, cls = '', pressed = undefined) => `<button type="button" class="${cls}" data-action="${action}" data-value="${e(value)}"${pressed === undefined ? '' : ` aria-pressed="${pressed}"`}>${label}</button>`;
const chip = (action, value, label, pressed) => button(action, value, e(label), 'chip', pressed);
const section = (id, subtitle, body) => {
  const theme = chapters.find(([key]) => key === id)?.[2] || 'frost';
  return `<article class="chapter theme-${theme}"><div class="chapter-inner">
  <p class="detail-deck">${e(subtitle)}</p>${body}</div></article>`;
};
const cards = (items) => `<div class="metrics">${items.map(([value, label, glyph]) => `<div class="metric">${glyph ? icon(glyph, 19) : ''}<strong>${e(value)}</strong><span>${e(label)}</span></div>`).join('')}</div>`;

function bars(r, values, active, action, labels = true, unit = 'публикаций') {
  if (!values.length) return empty('Данных для графика пока нет.');
  const max = Math.max(...values, 1);
  return `<div class="bar-chart${values.length > 12 ? ' bar-chart-long' : ''}" style="--bars:${values.length}">
  ${values.map((value, i) => {
    const key = r.month[i].key;
    const label = `${monthLabel(key, r.year)}: ${n(value)} ${unit}`;
    return action
      ? `<button type="button" data-action="${action}" data-value="${i}" aria-pressed="${active === i}" aria-label="${e(label)}" title="${e(label)}" style="--size:${value ? Math.max((value / max) * 100, 4) : 1.5}%"><span class="bar-field"><span></span></span>${labels ? `<small>${shortMonth[Number(key.slice(5, 7)) - 1]}</small>` : ''}</button>`
      : `<div class="bar-static" aria-label="${e(label)}" style="--size:${value ? Math.max((value / max) * 100, 4) : 1.5}%"><span class="bar-field"><span></span></span>${labels ? `<small>${shortMonth[Number(key.slice(5, 7)) - 1]}</small>` : ''}</div>`;
  }).join('')}</div>`;
}

const monthlyTable = (r, values, label) => detailSummary('Данные по месяцам', table(['Месяц', label], r.month.map((m, i) => [monthLabel(m.key, r.year), n(values[i])])));

// Quiz UI (used on Slide 01 — exact template markup for native story.css styling)
export function quizContent(r, s) {
  const all = buildQuiz(r);
  const i = Math.max(0, Math.min(s.question || 0, all.length - 1));
  const current = all[i];
  const choice = s.answers?.[i];
  const done = Boolean(s.quizDone);
  const correct = all.filter((q, j) => s.answers?.[j] === q.correct).length;
  const emoji = current?.kind === 'emoji';
  const compact = emoji;
  const threeWide = !compact && current?.options.length === 3;
  const context = current?.context;
  const verdict = quizVerdict(correct, all.length);
  const dots = all.length > 1 ? `<div class="quiz-dots" aria-hidden="true">${all.map((q, j) => {
    const answered = s.answers?.[j];
    const cls = answered !== undefined ? (answered === q.correct ? 'is-right' : 'is-wrong') : (!done && j === i ? 'is-current' : '');
    return `<i class="${cls}"></i>`;
  }).join('')}</div>` : '';
  const basisMarkup = context?.basis || context?.rows?.length
    ? `<div class="quiz-basis"><p class="quiz-evidence-label">${e(context.label || 'На основании чего')}</p>${context.basis ? `<p>${e(context.basis)}</p>` : ''}${context.rows?.length ? `<ul class="quiz-compare">${context.rows.map(([label, value]) => `<li><span>${e(label)}</span>${value ? `<strong>${e(value)}</strong>` : ''}</li>`).join('')}</ul>` : ''}</div>`
    : '';
  const evidence = context && basisMarkup ? `<div class="quiz-evidence">${basisMarkup}</div>` : '';

  return !current ? empty('Для квиза нужно больше данных и однозначные рекорды.') : `
    <section class="panel quiz-panel">
      ${dots}
      ${done
        ? `<p class="label">Результат · ${n(correct)} из ${n(all.length)}</p><h2 tabindex="-1">${e(verdict.title)}</h2><p class="muted">${e(verdict.subtitle)}</p><div class="quiz-actions">${button('quiz-reset', '', `${icon('refresh', 15)} Сыграть заново`, 'button')}</div>`
        : `<p class="label">Вопрос ${i + 1} из ${all.length}</p><h2 tabindex="-1">${e(current.prompt)}</h2><div class="quiz-options${compact ? ' quiz-options-compact' : ''}${threeWide ? ' quiz-options-three' : ''}" role="group" aria-label="Варианты ответа">${current.options.map(([value, label], j) => {
            const state = choice !== undefined && value === current.correct ? 'correct' : choice === value ? 'wrong' : '';
            return `<button type="button" class="answer ${state}" data-action="answer" data-value="${e(value)}" aria-pressed="${choice === value}"${choice !== undefined ? ' aria-disabled="true" tabindex="-1"' : ''}>
              <span class="answer-key" aria-hidden="true">${j + 1}</span>
              <span class="answer-value${emoji ? ' emoji-glyph' : ''}">${e(label)}</span>
              ${state ? `<span class="answer-mark" aria-hidden="true">${state === 'correct' ? '✓' : '×'}</span><span class="visually-hidden">${state === 'correct' ? 'Правильный ответ' : 'Неверный ответ'}</span>` : ''}
            </button>`;
          }).join('')}</div>
          <div class="quiz-feedback" role="status">${choice !== undefined ? `<strong>${choice === current.correct ? 'Верно!' : 'Почти!'}</strong> ${emoji ? `<span class="quiz-feedback-emoji emoji-glyph">${e(current.correct)}</span>` : ''}${e(current.fact)}` : ''}</div>
          ${choice !== undefined ? `${evidence}<div class="quiz-actions">${button('quiz-next', '', `${i + 1 < all.length ? 'Следующий вопрос' : 'Посмотреть результат'} ${icon('arrow')}`, 'button primary')}</div>` : ''}`}
    </section>`;
}

// 02. Год в цифрах — Подробнее
export function numbers(r, s) {
  const activeIdx = Math.max(0, Math.min(r.month.length - 1, s.month || 0));
  const selected = r.month[activeIdx];
  const longest = r.longestPost;
  return section('numbers', `${postsWord(r.total)} за ${e(r.year)} год.`, `
    <div class="headline-stats">${cards([
      [n(r.total), 'публикаций', 'layers'],
      [n(r.activeDays), plural(r.activeDays, 'день с постами', 'дня с постами', 'дней с постами'), 'calendar'],
      [n(r.links), 'ссылок в постах', 'link'],
      [n(r.rubrics?.length || 0), plural(r.rubrics?.length || 0, 'рубрика', 'рубрики', 'рубрик'), 'spark'],
    ])}</div>
    <div class="panel-grid">
      <section class="panel graph-panel">
        <h2>Публикации по месяцам</h2>
        <p class="muted">Выберите столбец, чтобы посмотреть статистику месяца.</p>
        ${bars(r, r.month.map((m) => m.count), activeIdx, 'month')}
        ${monthlyTable(r, r.month.map((m) => m.count), 'Публикации')}
      </section>
      <aside class="panel inset">
        <span class="label">Месяц под лупой</span>
        <h2>${e(monthLabel(selected.key, r.year))}</h2>
        <p class="feature-number">${n(selected.count)} <small>${plural(selected.count, 'публикация', 'публикации', 'публикаций')}</small></p>
        <p class="muted">Реакций: <strong>${n(selected.reactions)}</strong> · Фото: <strong>${n(selected.photos)}</strong> · Видео: <strong>${n(selected.videos)}</strong>.</p>
        ${selected.peak ? `<p class="muted">Пик месяца: ${dateLabel(selected.peak.key)} (${postsWord(selected.peak.count)}).</p>` : ''}
        ${selected.topTopic ? `<p class="muted">Главная рубрика месяца: <strong>${e(selected.topTopic)}</strong>.</p>` : ''}
      </aside>
    </div>
    <section class="panel">
      <h2>Редакционный масштаб и тексты</h2>
      <p>Общий объём текстов канала за ${e(r.year)} год — <strong>${n(r.totalChars)}</strong> символов (<strong>${n(r.totalWords)}</strong> слов). Медианная длина поста — <strong>${r.medianLength ? `${n(r.medianLength)} симв.` : '—'}</strong>. Дней с постами — <strong>${n(r.activeDays)}</strong>.</p>
      ${longest ? `<div class="ed-detail-callout">
        <span class="label">Самый длинный лонгрид года · ${e(dateLabel(longest.date))}</span>
        <h3>${e(longest.title)}</h3>
        <p class="muted">${e(longest.topic)} · ${n(longest.chars)} символов (${n(longest.words)} слов) · ${reactionsWord(longest.reactions)}</p>
      </div>` : ''}
    </section>
    ${detailSummary('Публикации по дням года', table(['Дата', 'Публикаций'], [...r.daily].sort((a, b) => b[1] - a[1]).slice(0, 30).map(([day, count]) => [dateLabel(day, true), n(count)])))}
  `);
}

// 03. Пульс редакции — Подробнее (тепловая карта 7x24)
export function pulse(r, s) {
  const heat = r.heat || Array(168).fill(0);
  const max = Math.max(...heat, 1);
  const activeCell = s.cell ?? heat.indexOf(Math.max(...heat));
  return section('pulse', `Ритм выхода новостей по дням недели и часам (${r.timezone}).`, `
    <section class="panel heat-panel">
      <div class="toolbar"><div><h2>Тепловая карта публикаций</h2><p class="muted">${e(r.timezone)} · Выберите ячейку или используйте стрелки клавиатуры.</p></div></div>
      <div class="heat-map">${week.map((label, dy) => `<div class="heat-row"><span>${label}</span>${heat.slice(dy * 24, dy * 24 + 24).map((count, h) => {
        const i = dy * 24 + h;
        const description = `${label}, ${clockLabel(h)}: ${postsWord(count)}`;
        const level = count ? Math.ceil(Math.pow(count / max, 0.6) * 5) : 0;
        return `<button type="button" data-action="cell" data-value="${i}" data-level="${level}" aria-label="${e(description)}" title="${e(description)}" aria-pressed="${i === activeCell}" tabindex="${i === activeCell ? 0 : -1}"></button>`;
      }).join('')}</div>`).join('')}
      <div class="heat-labels"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div></div>
      <div class="heat-foot"><p id="heat-selected" aria-live="polite"><strong>${week[Math.floor(activeCell / 24)]} · ${clockLabel(activeCell % 24)}</strong> <span>${postsWord(heat[activeCell])}</span></p><div class="heat-legend"><span>Меньше</span>${[0, 1, 2, 3, 4, 5].map((level) => `<i data-level="${level}"></i>`).join('')}<span>Больше</span></div></div>
      <div class="heat-pickers">
        <label>День <select id="heat-day">${week.map((label, i) => `<option value="${i}"${Math.floor(activeCell / 24) === i ? ' selected' : ''}>${label}</option>`).join('')}</select></label>
        <label>Час <select id="heat-hour">${Array.from({ length: 24 }, (_, i) => `<option value="${i}"${activeCell % 24 === i ? ' selected' : ''}>${clockLabel(i)}</option>`).join('')}</select></label>
      </div>
    </section>
    <div class="panel-grid">
      <section class="panel"><h2>По будням</h2>${table(['День', 'Публикаций', 'Доля'], (r.weekdays || []).slice(0, 5).map((c, i) => [weekFull[i], n(c), pct(r.total ? c / r.total : 0)]))}</section>
      <section class="panel"><h2>Главные часы эфира</h2>${table(['Час', 'Публикаций', 'Доля'], (r.hours || []).map((c, h) => [h, c]).filter(([, c]) => c > 0).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([h, c]) => [clockLabel(h), n(c), pct(r.total ? c / r.total : 0)]))}</section>
    </div>
  `);
}

// 04. Реакции года — Подробнее
export function reactions(r) {
  const top = r.reactions?.top || [];
  return section('reactions', `${reactionsWord(r.reactions?.total || 0)} на ${n(r.reactions?.postsWithReactions || 0)} публикациях.`, `
    <div class="headline-stats">${cards([
      [n(r.reactions?.total || 0), 'реакций всего', 'heart'],
      [n(r.reactions?.postsWithReactions || 0), 'постов с реакциями', 'spark'],
      [pct(r.total ? (r.reactions?.postsWithReactions || 0) / r.total : 0), 'доля с реакциями', 'target'],
      [top[0]?.[0] || '❤️', 'главная реакция года', 'star'],
    ])}</div>
    <section class="panel">
      <h2>Все популярные эмодзи-реакции</h2>
      ${table(['Реакция', 'Количество', 'Доля'], top.map(([glyph, count, share]) => [glyph, n(count), pct(share)]))}
    </section>
    <section class="panel">
      <h2>Реакции по месяцам</h2>
      ${bars(r, r.month.map((m) => m.reactions), -1, null, true, 'реакций')}
      ${monthlyTable(r, r.month.map((m) => m.reactions), 'Реакций')}
    </section>
  `);
}

// 05. Фото, видео и кружки — Подробнее
export function mediaFormats(r, s) {
  const key = r.formats?.[s.format] ? s.format : 'photo';
  const f = r.formats[key] || { count: 0, monthly: [] };
  const activeMonth = Math.max(0, Math.min(r.month.length - 1, s.formatMonth || 0));
  const selected = r.month[activeMonth];
  return section('formats', 'Все медиавложения канала считаются по каждому кадру, включая мульти-альбомы.', `
    <div class="chips format-chips" aria-label="Формат">${Object.entries(MEDIA_FORMATS).map(([k, [label]]) => button('format', k, `${formatIcon(k, 15)}<span>${e(label)} (${n(r.formats[k]?.count || 0)})</span>`, 'chip', key === k)).join('')}</div>
    <div class="panel-grid">
      <section class="panel graph-panel">
        <h2>${e(MEDIA_FORMATS[key][0])} по месяцам</h2>
        <p class="feature-number">${n(f.count)} <small>${e(plural(f.count, MEDIA_FORMATS[key][1], MEDIA_FORMATS[key][2], MEDIA_FORMATS[key][3]))}</small></p>
        ${bars(r, f.monthly, activeMonth, 'format-month', true, MEDIA_FORMATS[key][3])}
        <p class="chart-current"><strong>${e(monthLabel(selected.key, r.year))}</strong> · ${n(f.monthly[activeMonth] || 0)} ${e(plural(f.monthly[activeMonth] || 0, MEDIA_FORMATS[key][1], MEDIA_FORMATS[key][2], MEDIA_FORMATS[key][3]))}</p>
        ${monthlyTable(r, f.monthly, MEDIA_FORMATS[key][0])}
      </section>
      <aside class="panel inset">
        <span class="label">Сводка форматов</span>
        <h2>Медиа в ленте</h2>
        ${table(['Формат', 'Всего'], Object.entries(MEDIA_FORMATS).map(([k, [label]]) => [label, n(r.formats[k]?.count || 0)]))}
      </aside>
    </div>
  `);
}

// 06. Топ по рубрикам — Подробнее
export function rubrics(r, s) {
  const sorted = rubricRanking(r, s.rubricMode);
  return section('rubrics', 'Сравнение всех рубрик канала по объёму публикаций, реакциям и медиаформатам.', `
    <div class="toolbar">
      <span>Сортировка рубрик</span>
      <div class="chips">
        ${chip('rubric-mode', 'posts', 'Посты', s.rubricMode === 'posts')}
        ${chip('rubric-mode', 'reactions', 'Реакции', s.rubricMode === 'reactions')}
        ${chip('rubric-mode', 'avgReactions', 'На пост', s.rubricMode === 'avgReactions')}
      </div>
    </div>
    <section class="panel">
      <h2>Рейтинг рубрик</h2>
      ${table(
        ['Рубрика', 'Публикаций', 'Доля', 'Реакций', 'На пост', 'Фото', 'Видео'],
        sorted.map((rub) => [rub.name, n(rub.posts), pct(rub.share), n(rub.reactions), n(rub.avgReactions), n(rub.photos), n(rub.videos)])
      )}
    </section>
    ${r.marketThemes?.length ? `<section class="panel">
      <h2>Подтемы рубрики «Продуктовые и рыночные новости»</h2>
      ${table(['Тема', 'Публикаций', 'Реакций'], r.marketThemes.map((t) => [t.name, n(t.posts), n(t.reactions)]))}
    </section>` : ''}
  `);
}

export function dictionary(r, s) {
  const { scope, words, selected } = dictionarySelection(r, s);
  const title = scope?.name || 'Весь канал';
  const example = selected?.example;
  if (!selected) return empty('В этой рубрике пока нет слов из списка.');
  const distribution = selected.topics.map(([id, count]) => [r.rubrics.find((rub) => rub.id === id)?.short, n(count)]);
  return section('dictionary', `${title}. Слова из тематического списка отсортированы по числу публикаций. Разные формы слова и повторы в одном посте считаем один раз.`, `
    <section class="panel">
      <h2>«${e(selected.word)}» · ${postsWord(selected.count)}</h2>
      ${!scope ? table(['Рубрика', 'Публикаций'], distribution) : ''}
      ${example ? `<p class="ed-source">Больше всего реакций среди постов с этим словом</p>
        <h3>${e(example.title)}</h3>
        <p>${dateLabel(example.date)} · ${e(example.topic)} · ${reactionsWord(example.reactions)}</p>` : ''}
    </section>
    <section class="panel">
      <h2>Слова по частоте</h2>
      <div class="ed-glossary">${words.map((term) => button('word-pick', term.word,
        `<span>${e(term.word)}</span><b>${n(term.count)}</b>`, 'chip', term === selected)).join('')}</div>
    </section>`);
}

export function readers(r, s) {
  const { list, poll } = readerSelection(r, s);
  if (!poll) return empty('В выгрузке нет опросов.');
  return section('readers', `За год в канале прошло ${n(r.polls.total)} ${plural(r.polls.total, 'опрос', 'опроса', 'опросов')}. Доли рассчитаны от числа участников каждого опроса. Там, где можно было выбрать несколько вариантов, сумма долей может превышать 100%.`,
    list.map((item, i) => `<section class="panel">
      <h2>${e(item.question)}</h2>
      <p>${dateLabel(item.date)} · ${n(item.totalVoters)} ${plural(item.totalVoters,'участник','участника','участников')}</p>
      ${table(['Ответ', 'Голосов', 'Доля'], item.answers.map((ans) => [ans.text, n(ans.voters), pct(ans.share)]))}
      ${button('reader-pick', i, item === poll ? 'На слайде' : 'Показать на слайде', 'chip', item === poll)}
    </section>`).join(''));
}

// 07. Топ статей по рубрикам — Подробнее
export function rubricTop(r, s) {
  const list = r.rubrics || [];
  const idx = Math.max(0, Math.min(list.length - 1, s.rubricIdx || 0));
  const rub = list[idx];
  if (!rub) return section('rubric-top', 'Нет данных по рубрикам.', empty('Список пуст.'));
  return section('rubric-top', `Полный топ публикаций рубрики «${rub.name}».`, `
    <div class="chips" role="group" aria-label="Выбрать рубрику">${list.map((item, i) => button('rubric-pick', i, e(item.short), 'chip', i === idx)).join('')}</div>
    <ol class="tl-detail-list">${(rub.topPosts || []).map((post, i) => `
      <li class="panel tl-detail-item">
        <div class="tl-detail-head">
          <div class="tl-detail-badges">
            <span class="tl-detail-pill is-reaction">#${i + 1} · ${icon('heart', 13)} ${n(post.reactions)}</span>
            ${post.mediaLabel ? `<span class="tl-detail-pill">${e(post.mediaLabel)}</span>` : ''}
          </div>
          <span class="muted">${e(post.dateText || dateLabel(post.date, true))}</span>
        </div>
        <h3 class="ed-detail-post-title">${e(post.title)}</h3>
        ${post.excerpt ? `<p class="muted">${e(post.excerpt)}</p>` : ''}
        <div class="tl-detail-foot"><div class="ed-react-pills">${formatReactionPills(post.topReactions)}</div></div>
      </li>`).join('')}</ol>
  `);
}

// 08. Абсолютный топ года — Подробнее
export function topPosts(r) {
  const list = r.topPosts || [];
  return section('top-posts', `Топ-${list.length} публикаций канала за ${r.year} год по сумме реакций.`, `
    <ol class="tl-detail-list">${list.map((post, i) => `
      <li class="panel tl-detail-item">
        <div class="tl-detail-head">
          <div class="tl-detail-badges">
            <span class="tl-detail-pill is-reaction">#${i + 1} · ${icon('heart', 13)} ${n(post.reactions)}</span>
            <span class="tl-detail-pill">${e(post.topic)}</span>
          </div>
          <span class="muted">${e(post.dateText || dateLabel(post.date, true))}</span>
        </div>
        <h3 class="ed-detail-post-title">${e(post.title)}</h3>
        ${post.excerpt ? `<p class="muted">${e(post.excerpt)}</p>` : ''}
        <div class="tl-detail-foot"><div class="ed-react-pills">${formatReactionPills(post.topReactions)}</div></div>
      </li>`).join('')}</ol>
  `);
}

// 09. Мероприятия года — Подробнее (полный хронологический список для проверки)
export function events(r, s) {
  const all = r.events?.items || [];
  const cat = s.eventCat || 'all';
  const filtered = cat === 'all' ? all : all.filter((ev) => ev.category === cat);
  const categories = r.events?.byCategory || [];
  return section('events', `Полный хронологический список найденных мероприятий (${n(all.length)}) с датами и категориями.`, `
    <div class="chips" role="group" aria-label="Категория мероприятий">
      ${chip('event-cat', 'all', `Все (${n(all.length)})`, cat === 'all')}
      ${categories.map(([name, count]) => chip('event-cat', name, `${name} (${n(count)})`, cat === name)).join('')}
    </div>
    <ol class="tl-detail-list">${filtered.map((ev, i) => `
      <li class="panel tl-detail-item">
        <div class="tl-detail-head">
          <div class="tl-detail-badges">
            <span class="tl-detail-pill">${String(i + 1).padStart(2, '0')} · ${e(ev.category)}</span>
            <span class="tl-detail-pill is-reaction">${icon('heart', 13)} ${n(ev.reactions)}</span>
          </div>
          <span class="muted">${e(dateLabel(ev.date, true))} · ${e(ev.topic)}</span>
        </div>
        <h3 class="ed-detail-post-title">${e(ev.title)}</h3>
        ${ev.excerpt ? `<p class="muted">${e(ev.excerpt)}</p>` : ''}
      </li>`).join('')}</ol>
  `);
}

// 10. Съёмки, подкасты и эфиры — Подробнее
export function production(r, s) {
  const all = r.production?.items || [];
  const filter = s.prodFilter || 'all';
  const list = filter === 'all' ? all : all.filter((item) => item.kind === filter);
  return section('production', `Полный список съёмок, ТВ-сюжетов, роликов, подкастов и интервью (${n(all.length)}).`, `
    <div class="chips" role="group" aria-label="Тип продакшна">
      ${chip('prod-filter', 'all', `Все (${n(all.length)})`, filter === 'all')}
      ${chip('prod-filter', 'shoot', `Съёмки и видео (${n(r.production?.shootsCount || 0)})`, filter === 'shoot')}
      ${chip('prod-filter', 'podcast', `Подкасты и интервью (${n(r.production?.podcastsCount || 0)})`, filter === 'podcast')}
    </div>
    <ol class="tl-detail-list">${list.map((item, i) => `
      <li class="panel tl-detail-item">
        <div class="tl-detail-head">
          <div class="tl-detail-badges">
            <span class="tl-detail-pill">${String(i + 1).padStart(2, '0')} · ${e(item.kindLabel)}</span>
            <span class="tl-detail-pill is-reaction">${icon('heart', 13)} ${n(item.reactions)}</span>
          </div>
          <span class="muted">${e(dateLabel(item.date, true))} · ${e(item.topic)}</span>
        </div>
        <h3 class="ed-detail-post-title">${e(item.title)}</h3>
        ${item.excerpt ? `<p class="muted">${e(item.excerpt)}</p>` : ''}
      </li>`).join('')}</ol>
  `);
}

// 11. Главные темы рынка — Подробнее
export function themes(r) {
  const list = r.marketThemes || [];
  return section('themes', 'Рейтинг главных рыночных и продуктовых тем года по рубрике «Продуктовые и рыночные новости».', `
    <section class="panel">
      <h2>Все темы рыночных новостей</h2>
      ${table(['Тема', 'Публикаций', 'Реакций'], list.map((t) => [t.name, n(t.posts), n(t.reactions)]))}
    </section>
  `);
}

// 12. Таймлайн года — Подробнее
export function timeline(r, s) {
  const hidden = s.tlHidden || [];
  const all = timelineItems(r, 'all', hidden);
  const presentTopics = [...new Map(all.map((item) => [item.topicId, item.topic])).entries()];
  const filter = presentTopics.some(([id]) => id === s.tlFilter) ? s.tlFilter : 'all';
  const items = timelineItems(r, filter, hidden);
  return section('timeline', 'Хронология главных публикаций канала в 2026 году.', `
    <div class="toolbar">
      <div class="chips" role="group" aria-label="Фильтр по рубрикам">
        ${chip('tl-filter', 'all', 'Все рубрики', filter === 'all')}
        ${presentTopics.map(([id, label]) => chip('tl-filter', id, label, filter === id)).join('')}
      </div>
      <div class="form-actions">
        ${hidden.length ? button('tl-restore', '', `Вернуть скрытые (${n(hidden.length)})`, 'chip award-pick-btn') : ''}
        <p class="muted">Показано: ${n(items.length)}.</p>
      </div>
    </div>
    ${items.length ? `<ol class="tl-detail-list">${items.map((item, i) => `
      <li class="panel tl-detail-item${(s.tlIndex || 0) === i ? ' is-current' : ''}">
        <div class="tl-detail-head">
          <div class="tl-detail-badges">
            <span class="tl-detail-pill">${e(item.topic)}</span>
            <span class="tl-detail-pill is-reaction">${icon('heart', 13)} ${n(item.reactions)}</span>
          </div>
          <span class="muted">${e(dateLabel(item.date, true))}</span>
        </div>
        <h3 class="ed-detail-post-title">${e(item.title)}</h3>
        ${item.excerpt ? `<p class="muted">${e(item.excerpt)}</p>` : ''}
        <div class="tl-detail-foot">
          <div class="ed-react-pills">${formatReactionPills(item.topReactions)}</div>
          <div class="form-actions">
            ${button('tl-hide', item.key, 'Скрыть', 'chip award-pick-btn')}
            ${button('tl-pick', i, (s.tlIndex || 0) === i ? 'На слайде' : 'Показать', 'chip award-pick-btn', (s.tlIndex || 0) === i)}
          </div>
        </div>
      </li>`).join('')}</ol>` : empty('Все публикации скрыты.')}
  `);
}

// 13. Итоги редакции — Подробнее
export function summary(r) {
  return section('summary', `Сводные показатели редакции «${r.channel}» за ${r.year} год.`, `
    <section class="panel">
      <h2>Главные цифры года</h2>
      ${table(['Показатель', 'Значение'], summaryStats(r).map(([value, label]) => [label, value]))}
    </section>
  `);
}
