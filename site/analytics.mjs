// Only fixed event names and numbers cross the network. Never pass text,
// input values, URLs, report data or DOM snapshots to the collector.
const endpoint = 'https://drcp.89.124.106.23.sslip.io/v1';
const consent = 'drcp-analytics-2026';
export const labels = {
  view: 'Показ слайда', next: 'Дальше', back: 'Назад', skip: 'Пропустить квиз',
  start: 'Начать квиз', progress: 'Шкала прогресса', contents: 'Переход из оглавления',
  home: 'К обложке', menu: 'Оглавление', close: 'Закрыть окно', detail: 'Подробнее',
  sound: 'Кнопка музыки', 'sound-on': 'Музыка включена', 'sound-off': 'Музыка выключена',
  'cover-spark': 'Анимация обложки', 'toy-spark': 'Анимация значка', 'emoji-pop': 'Реакция',
  answer: 'Вариант ответа', 'quiz-next': 'Следующий вопрос', 'quiz-reset': 'Ещё раз',
  'quiz-done': 'Квиз пройден', month: 'Месяц', cell: 'Ячейка активности',
  format: 'Формат', 'format-month': 'Месяц формата', 'rubric-mode': 'Сортировка рубрик',
  'rubric-turn': 'Листание рубрик', 'rubric-pick': 'Выбор рубрики',
  'top-post-turn': 'Листание статей', 'event-turn': 'Листание мероприятий',
  'event-cat': 'Категория события', 'prod-filter': 'Фильтр съёмок', 'prod-turn': 'Листание съёмок',
  'reader-pick': 'Выбор опроса', 'word-open': 'Словарь рубрики', 'word-pick': 'Выбор слова',
  'word-turn': 'Смена рубрики', 'word-topic': 'Рубрика словаря', 'tl-play': 'Пуск / пауза',
  'tl-pick': 'Точка на таймлайне', 'tl-scrub': 'Шкала времени', 'tl-step': 'Шаг таймлайна',
  'tl-filter': 'Фильтр таймлайна', 'tl-hide': 'Скрыть публикацию', 'tl-restore': 'Вернуть публикации',
  'pack-open': 'Нажатие на пакетик', 'pack-tear': 'Шов пакетика', 'pack-reset': 'Открыть ещё раз',
  'pack-revealed': 'Пакетик открыт', 'summary-png': 'Скачать PNG', 'png-ready': 'PNG подготовлен',
  'detail-export': 'Экспорт подробностей', export: 'Экспорт', method: 'Методика',
  link: 'Ссылка', area: 'Вне кнопок', swipe: 'Свайп', wheel: 'Прокрутка', keys: 'Стрелки',
};
export function createAnalytics(getState) {
  let enabled = false, sid, last = 0, seq = 0, timer;
  const queue = [];
  function enable(checked) {
    if (!globalThis.crypto?.randomUUID) return;
    const returning = checked === undefined;
    try {
      if (checked === undefined) checked = sessionStorage.getItem(consent) === 'yes';
      else if (checked) sessionStorage.setItem(consent, 'yes');
      else sessionStorage.removeItem(consent);
      if (!returning) sessionStorage.removeItem(consent + '-id');
      if (returning && checked && performance.getEntriesByType('navigation')[0]?.type === 'reload') {
        const previous = JSON.parse(sessionStorage.getItem(consent + '-id'));
        if (previous && /^[0-9a-f-]{36}$/.test(previous.sid) && Number.isInteger(previous.seq) &&
          Number.isFinite(previous.last) && previous.last <= Date.now()) {
          ({ sid, seq, last } = previous);
        }
      }
    } catch { /* Storage is optional. */ }
    enabled = Boolean(checked);
  }

  function flush() {
    clearTimeout(timer);
    timer = null;
    if (!queue.length) return;
    const body = JSON.stringify({ sid, events: queue.splice(0) });
    const send = () => fetch(endpoint, { method: 'POST', credentials: 'omit',
      referrerPolicy: 'no-referrer', keepalive: true, body, redirect: 'error' });
    // The collector deduplicates a retried batch by visit and event number.
    send().catch(() => { if (!document.hidden) return send(); }).catch(() => {});
  }

  function record(action, event = null, item = 0) {
    if (!enabled || !Object.hasOwn(labels, action)) return;
    const context = getState();
    if (!context) return;
    const { slide, layer, step } = context;
    const now = Date.now();
    const screen = innerWidth <= 680 ? 0 : 1;
    if (!sid || now - last > 1800000) {
      flush();
      sid = crypto.randomUUID();
      seq = 0;
      if (action !== 'view') queue.push([++seq, slide, layer, step, screen, 'view', -1, -1, 0]);
    }
    last = now;
    const coord = (value, size) => Math.round(Math.max(0, Math.min(1, value / Math.max(1, size))) * 100);
    const x = event ? coord(event.clientX, innerWidth) : -1;
    const y = event ? coord(event.clientY, innerHeight) : -1;
    queue.push([++seq, slide, layer, step, screen, action, x, y, item]);
    try { sessionStorage.setItem(consent + '-id', JSON.stringify({ sid, seq, last })); } catch {}
    if (queue.length >= 12) flush();
    else timer ??= setTimeout(flush, 650);
  }

  function click(event) {
    if (!enabled || !event.isTrusted) return;
    const el = event.target;
    if (el.closest('form,input,textarea,[contenteditable],[data-pack-tear],[data-action="import"],[data-action="reset-report"]')) return;
    const control = el.closest('[data-action],a,select,[data-tl-scrub]');
    let action = control?.dataset.action || 'area', item = 0;
    if (control?.getAttribute('aria-disabled') === 'true') return;
    if (control?.matches('a')) {
      action = control.closest('.story-progress') ? 'progress'
        : control.closest('.menu-list') ? 'contents'
        : control.matches('.story-back') ? 'back'
        : control.matches('[href="#cover"]') ? 'home'
        : control.matches('[href="#quiz"]') && control.closest('.story-nav-start') ? 'start'
        : control.matches('.story-skip,.story-secondary[href="#numbers"]') ? 'skip'
        : control.closest('.story-nav') ? 'next' : 'link';
    } else if (control?.matches('select')) {
      action = control.id === 'word-topic' ? 'word-topic' : 'cell';
    } else if (control?.hasAttribute('data-tl-scrub')) {
      action = 'tl-scrub';
    } else if (control && Object.hasOwn(labels, action)) {
      const group = control.closest('dialog,main,header');
      const items = group?.querySelectorAll('[data-action="' + action + '"]');
      if (items?.length > 1) item = Math.min(999, Array.from(items).indexOf(control) + 1);
    }
    record(action, event.detail > 0 ? event : null, item);
  }
  document.addEventListener('click', click, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  window.addEventListener('pagehide', flush);
  return { enable, record };
}
