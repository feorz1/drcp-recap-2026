import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { buildReport } from '../site/model.mjs';
import { decryptReport, encryptReport } from '../site/crypto.mjs';
import { classifyEvent, classifyMediaProduction, cleanHeadline, normalizeMarketTheme } from '../site/rules.mjs';
import { storyViews } from '../site/story.mjs';
import { buildQuiz, chapters, dictionarySelection, readerSelection, rubricRanking } from '../site/ui.mjs';

test('cleanHeadline skips greeting lines and strips leading emoji markers', () => {
  assert.equal(
    cleanHeadline('Коллеги, привет! 💬\n\n🚀 Новый запуск сервиса в экосистеме'),
    'Новый запуск сервиса в экосистеме'
  );
  assert.equal(
    cleanHeadline('Друзья,\nРегистрация 3й Экосистемы в РФ — важный этап'),
    'Регистрация 3й Экосистемы в РФ — важный этап'
  );
  assert.equal(
    cleanHeadline('Дорогие коллеги, только что получили подтверждение о регистрации экосистемы'),
    'Только что получили подтверждение о регистрации экосистемы'
  );
  assert.equal(
    cleanHeadline('⭕️ Дизайн без витрины: рынок, выгорание и нейросети за два дня'),
    'Дизайн без витрины: рынок, выгорание и нейросети за два дня'
  );
});

test('normalizeMarketTheme unifies duplicate spellings and leading emojis', () => {
  assert.equal(normalizeMarketTheme('🚀 🚀 🚀 Новые фичи и запуски'), 'Новые фичи и запуски');
  assert.equal(normalizeMarketTheme('Телеком-операторы и  MVNO'), 'Телеком-операторы и MVNO');
  assert.equal(normalizeMarketTheme('Мобильные операторы и MVNO'), 'Телеком-операторы и MVNO');
  assert.equal(normalizeMarketTheme('📈📉 Анонсы и итоги конкурентов'), 'Анонсы и итоги конкурентов');
  assert.equal(normalizeMarketTheme('Случайный заголовок без рубрики'), null);
});

test('buildReport groups albums while counting all photo/video/round attachments and resolving reply chains', () => {
  const sample = {
    name: 'ДРЭЦП',
    type: 'private_supergroup',
    messages: [
      { id: 3550, type: 'service', date: '2026-03-03T17:36:37', date_unixtime: '1772548597', action: 'topic_created', title: 'Про нас' },
      // 3-photo album where caption is on the 2nd photo and 3rd photo is 1 second later
      { id: 100, type: 'message', date: '2026-03-10T09:00:00', date_unixtime: '1773122400', reply_to_message_id: 3245, photo: 'p1.jpg', text: '', reactions: [{ emoji: '❤', count: 5 }] },
      { id: 101, type: 'message', date: '2026-03-10T09:00:00', date_unixtime: '1773122400', reply_to_message_id: 3245, photo: 'p2.jpg', text: 'Коллеги, привет!\nНовый дизайн-кейс', reactions: [{ emoji: '🔥', count: 3 }] },
      { id: 102, type: 'message', date: '2026-03-10T09:00:01', date_unixtime: '1773122401', reply_to_message_id: 3245, photo: 'p3.jpg', text: '' },
      // Two SEPARATE scheduled posts in 3239 at the exact same second (must NOT merge!)
      { id: 200, type: 'message', date: '2026-03-11T09:00:00', date_unixtime: '1773208800', reply_to_message_id: 3239, text: 'Новые фичи и запуски\n\nЗапуск фичи А', reactions: [{ emoji: '👍', count: 4 }] },
      { id: 201, type: 'message', date: '2026-03-11T09:00:00', date_unixtime: '1773208800', reply_to_message_id: 3239, photo: 'p4.jpg', text: 'Телеком-операторы и MVNO\n\nЗапуск тарифа Б', reactions: [{ emoji: '❤', count: 2 }] },
      // Reply to message #200 (must inherit topic 3239 via chain!)
      { id: 202, type: 'message', date: '2026-03-11T10:00:00', date_unixtime: '1773212400', reply_to_message_id: 200, text: 'Дополнение к новости', reactions: [{ emoji: '👀', count: 1 }] },
      // Standalone video_message (round)
      { id: 300, type: 'message', date: '2026-03-12T14:00:00', date_unixtime: '1773313200', reply_to_message_id: 3235, media_type: 'video_message', text: '', reactions: [{ emoji: '🔥', count: 6 }] },
      // rich_message post
      {
        id: 400,
        type: 'message',
        date: '2026-03-13T12:00:00',
        date_unixtime: '1773392400',
        reply_to_message_id: 3550,
        rich_message: { blocks: [{ type: 'paragraph', text: { type: 'concat', text: [{ type: 'bold', text: { type: 'plain', text: '#ПРО_НАС: История команды' } }] } }] },
        reactions: [{ emoji: '❤', count: 10 }],
      },
    ],
  };

  const report = buildReport(sample);
  assert.equal(report.version, 2);
  assert.equal(report.rawMessages, 8);
  assert.equal(report.total, 6);
  assert.equal(report.albums, 1);
  assert.equal(report.albumItems, 2);
  assert.equal(report.formats.photo.count, 4);
  assert.equal(report.formats.round.count, 1);
  assert.equal(report.reactions.total, 31);

  const design = report.rubrics.find((r) => r.id === '3245');
  assert.equal(design.posts, 1);
  assert.equal(design.reactions, 8);
  assert.equal(design.topPosts[0].title, 'Новый дизайн-кейс');

  const market = report.rubrics.find((r) => r.id === '3239');
  assert.equal(market.posts, 3);

  const about = report.rubrics.find((r) => r.id === '3550');
  assert.equal(about.posts, 1);
  assert.equal(about.topPosts[0].title, '#ПРО_НАС: История команды');
});

test('classifyEvent and classifyMediaProduction separate real events, shoots, podcasts, and ignore service/design noise', () => {
  // Service calendar excluded
  assert.equal(classifyEvent({ topicId: '3235', text: 'Календарь мероприятий 2026' }), null);
  // Real conference in 3235 included
  assert.equal(classifyEvent({ topicId: '3235', text: 'Экосистема на конференции «Цифровые технологии в финансовом секторе» — обсудили платежи и безопасность.' })?.category, 'Конференция / форум');
  // Real conference in Design topic included
  assert.equal(classifyEvent({ topicId: '3245', text: 'Дизайн без витрины: крупнейшая конференция о дизайне Design Prosmotr в марте не осталась без внимания.' })?.category, 'Конференция / форум');
  // Ordinary word "технологично" in design case must NOT trigger podcast
  assert.equal(classifyMediaProduction({ topicId: '3245', text: 'Коллеги, делимся новым дизайн-кейсом ребрендинга X5 Group — всё выглядит очень технологично и современно.' }), null);
  // Real podcast "Техно.Логично" must match podcast
  assert.equal(classifyMediaProduction({ topicId: '3235', text: 'Вышел новый выпуск подкаста «Техно.Логично» с нашими ребятами из сервиса Gazprom Pay.' })?.kind, 'podcast');
  // TV shoot on First Channel must match shoot and NOT be duplicated in events
  const tvPost = { topicId: '3235', text: 'Наш виртуальный оператор — скоро на Первом канале! Съёмки сюжета для программы «Доброе утро» прошли в офисе нашего банка.' };
  assert.equal(classifyMediaProduction(tvPost)?.kind, 'shoot');
  assert.equal(classifyEvent(tvPost), null);
});

test('original December 8 report keeps its metrics and quiz', { skip: !process.env.DRCP_BASELINE_EXPORT }, async () => {
  const raw = JSON.parse((await readFile(process.env.DRCP_BASELINE_EXPORT, 'utf8')).replace(/^\uFEFF/, ''));
  const report = buildReport(raw);

  assert.equal(report.channel, 'ДРЭЦП');
  assert.equal(report.year, '2026');
  assert.equal(report.rawMessages, 1717);
  assert.equal(report.total, 1025);
  assert.equal(report.diagnostics.excludedMessages, 2);
  assert.ok(!report.topPosts.some((p) => p.id === 5064 || p.id === 3542));
  assert.ok(!report.timeline.some((p) => p.id === 5064 || p.id === 3542));
  assert.equal(report.reactions.top[3][0], '👀');
  assert.equal(report.formats.photo.count, 1146);
  assert.equal(report.formats.video.count, 137);
  assert.equal(report.formats.round.count, 29);
  assert.equal(report.reactions.total, 9004);
  assert.equal(report.links, 1207);
  assert.equal(report.edited, 880);
  assert.equal(report.weekdays[5], 0); // 0 posts on Saturday
  assert.equal(report.peakWeekday, 4); // Friday
  assert.equal(report.peakHour, 9); // 09:00
  // General merged into Важная информация (3233) -> 7 rubrics
  assert.equal(report.rubrics.length, 7);
  assert.ok(!report.rubrics.some((r) => r.id === 'general'));
  const imp = report.rubrics.find((r) => r.id === '3233');
  assert.equal(imp.posts, 160);
  // Мероприятия #1 & #2 («Легенды ГПБ») merged into single #1 entry (55 reactions)
  const evRub = report.rubrics.find((r) => r.id === '3235');
  assert.equal(evRub.topPosts[0].reactions, 55);
  assert.match(evRub.topPosts[0].title, /Легенды ГПБ/);
  // Custom title overrides applied
  assert.equal(report.topPosts.find((p) => p.id === 4849)?.title, 'Обучающее видео Газпром Бонус');
  assert.equal(report.rubrics.find((r) => r.id === '3550')?.topPosts.find((p) => p.id === 3831)?.title, '#ПРО_НАС: Дима Завалко — супергерой Экосистемы, который договорился с собой');
  assert.equal(report.rubrics.find((r) => r.id === '3550')?.topPosts.find((p) => p.id === 3700)?.title, '#ПРО_НАС: Илона Незнамова — Мастер Вкуса и Движения');
  // Events featured ranked by reactions descending
  for (let i = 1; i < report.events.featured.length; i++) {
    assert.ok(report.events.featured[i - 1].reactions >= report.events.featured[i].reactions);
  }
  // March 6 video (#3598) + caption (#3599) merged -> 33 reactions
  const march8 = report.production.items.find((p) => p.id === 3598 || p.id === 3599);
  assert.equal(march8?.reactions, 33);
  assert.ok(report.events.total >= 55 && report.events.total <= 70);
  assert.equal(report.production.total, 13);
  assert.equal(report.production.shootsCount, 8);
  assert.equal(report.production.podcastsCount, 5);

  const quiz = buildQuiz(report);
  assert.equal(quiz.length, 6);
  assert.equal(chapters.length, 15);
});

test('encryptReport and decryptReport protect report with AES-256-GCM and reject wrong password', async () => {
  const sample = { version: 2, channel: 'ДРЭЦП', year: '2026', total: 1026, secretNote: 'Командные итоги' };
  const envelope = await encryptReport(sample, 'DRCP-Test-2026!');
  assert.equal(envelope.alg, 'AES-256-GCM');
  assert.equal(envelope.kdf, 'PBKDF2-SHA256');
  const serialized = JSON.stringify(envelope);
  assert.ok(!serialized.includes('ДРЭЦП'));
  assert.ok(!serialized.includes('Командные итоги'));

  const restored = await decryptReport(envelope, 'DRCP-Test-2026!');
  assert.deepEqual(restored, sample);

  await assert.rejects(() => decryptReport(envelope, 'wrong-password'), /Неверный пароль/);
});

test('dictionary counts a post once per word across months, topics and spelling variants', () => {
  const r = buildReport({ messages: [
    { type: 'message', id: 1, date: '2026-01-03T10:00:00', reply_to_message_id: 3245, text: 'Дизайн-кейс, дизайн и идеи!' },
    { type: 'message', id: 2, date: '2026-03-04T10:00:00', reply_to_message_id: 1, text: 'О дизайне, идеях и сервисе', reactions: [{ emoji: '🔥', count: 2 }] },
    { type: 'message', id: 3, date: '2026-03-05T10:00:00', reply_to_message_id: 3239, text: 'Сервисы, сервис, кэшбэк, кешбэк. https://example.com/дизайн @дизайн', reactions: [{ emoji: '🔥', count: 3 }] },
  ] });
  const { selected } = dictionarySelection(r, { word: 'сервис' });
  assert.equal(selected.count, 2);
  assert.deepEqual(selected.monthly, [0, 0, 2]);
  assert.equal(selected.topics.length, 2);
  assert.equal(selected.example.date, '2026-03-05');
  const design = dictionarySelection(r, { wordTopic: '3245', word: 'дизайн' }).selected;
  assert.equal(design.count, 2);
  assert.deepEqual(design.monthly, [1, 0, 1]);
  assert.equal(dictionarySelection(r, { word: 'дизайн' }).selected.count, 2);
  assert.equal(dictionarySelection(r, { word: 'кешбэк' }).selected.count, 1);
  assert.equal(rubricRanking(r, 'avgReactions')[0].id, '3239');
  assert.equal(rubricRanking(r, 'posts')[0].id, '3245');
});

test('poll shares use participants as denominator and reader polls follow the question', () => {
  const poll = { question: 'Какие рубрики вам наиболее интересны?', total_voters: 4, answers: [
    { text: 'Вопросы', voters: 3 }, { text: '<Новости>', voters: 4 },
  ] };
  const r = buildReport({ messages: [{ type: 'message', id: 1, date: '2026-01-03T10:00:00', poll }] });
  const result = readerSelection(r, {});
  assert.equal(result.multiple, true);
  assert.equal(result.poll.answers[0].share, 1);
  assert.equal(result.poll.answers[1].share, 0.75);
  const html = storyViews[chapters.findIndex(([id]) => id === 'readers')](r, {});
  assert.ok(html.includes('&lt;Новости&gt;') && !html.includes('<Новости>'));
});

test('each chapter has a matching slide including empty vocabulary and polls', () => {
  const r = buildReport({ messages: [{ type: 'message', id: 1, date: '2026-01-01T10:00:00', text: 'Привет!' }] });
  assert.equal(chapters.length, storyViews.length);
  for (const id of ['dictionary', 'readers', 'rubrics']) {
    const i = chapters.findIndex(([key]) => key === id);
    assert.ok(storyViews[i](r, { rubricMode: 'avgReactions' }).includes('story-' + id));
  }
});
