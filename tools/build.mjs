import { readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildReport } from '../site/model.mjs';
import { encryptReport } from '../site/crypto.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const defaultInput = process.env.DRCP_EXPORT;
const defaultOutput = path.join(root, 'site', 'report.json');
const encryptedOutput = path.join(root, 'site', 'report.enc.json');

async function main() {
  const args = process.argv.slice(2);
  const encIdx = args.indexOf('--encrypt');
  const encryptPassword = encIdx >= 0 ? args[encIdx + 1] : (process.env.REPORT_PASSWORD || '');
  const positional = args.filter((arg, i) => !arg.startsWith('--') && (encIdx < 0 || i !== encIdx + 1));
  const inputPath = positional[0] || defaultInput;
  if (!inputPath) throw new Error('Укажите путь к result.json или задайте DRCP_EXPORT.');
  const outputPath = positional[1] || defaultOutput;
  const siteDir = path.dirname(encryptedOutput) + path.sep;
  if (!encryptPassword && path.resolve(outputPath).startsWith(siteDir)) {
    throw new Error('Для обновления сайта задайте REPORT_PASSWORD. Для локального открытого отчёта укажите выходной файл вне каталога site.');
  }
  const redactNames = args.includes('--redact-names');
  const hideExcerpts = args.includes('--hide-excerpts');

  const raw = JSON.parse((await readFile(inputPath, 'utf8')).replace(/^\uFEFF/, ''));
  const report = buildReport(raw, { redactNames, hideExcerpts, useCover: true });

  if (encryptPassword) {
    const envelope = await encryptReport(report, encryptPassword);
    const payload = JSON.stringify(envelope);
    await writeFile(encryptedOutput, payload);
    await rm(defaultOutput, { force: true });
    const sizeKb = (Buffer.byteLength(payload, 'utf8') / 1024).toFixed(1);
    console.log(`\n=== СВОДКА ПАРСЕРА · ${report.channel} (${report.year}) [ЗАШИФРОВАНО AES-256-GCM] ===`);
    console.log(`Файл отчёта: ${encryptedOutput} (${sizeKb} КБ) · открытый report.json удалён`);
  } else {
    const payload = JSON.stringify(report);
    await writeFile(outputPath, payload);
    const sizeKb = (Buffer.byteLength(payload, 'utf8') / 1024).toFixed(1);
    console.log(`\n=== СВОДКА ПАРСЕРА · ${report.channel} (${report.year}) ===`);
    console.log(`Файл отчёта: ${outputPath} (${sizeKb} КБ)`);
  }
  console.log(`Период: ${report.start} — ${report.end} (${report.activeDays} активных дней, серия ${report.streak} дн.)`);
  console.log(`Сырых записей: ${report.rawMessages} → логических публикаций: ${report.total}`);
  console.log(`Альбомов: ${report.albums} (${report.albumItems} доп. кадров, макс. ${report.maxAlbum} кадров)`);
  console.log(`Медиа: ${report.formats.photo.count} фото · ${report.formats.video.count} видео · ${report.formats.round.count} кружков · ${report.polls.total} опросов · ${report.links} ссылок · ${report.edited} правок`);
  console.log(`Реакций: ${report.reactions.total} (среднее ${report.reactions.avgPerPost} на пост)`);

  console.log('\n--- РУБРИКИ ---');
  for (const r of report.rubrics) {
    console.log(`  [${r.id}] ${r.name}: ${r.posts} публ. · ${r.reactions} реакций (${r.avgReactions}/пост)`);
  }

  console.log(`\n--- МЕРОПРИЯТИЯ (${report.events.total}) ---`);
  report.events.items.forEach((ev, idx) => {
    console.log(`  ${String(idx + 1).padStart(2, '0')}. [${ev.date}] (#${ev.id}, ${ev.topic}, ${ev.category}, ${ev.reactions}♥) ${ev.title}`);
  });

  console.log(`\n--- СЪЁМКИ, ПОДКАСТЫ И ЭФИРЫ (${report.production.total}: съёмок ${report.production.shootsCount}, подкастов/интервью ${report.production.podcastsCount}) ---`);
  report.production.items.forEach((item, idx) => {
    console.log(`  ${String(idx + 1).padStart(2, '0')}. [${item.date}] (#${item.id}, ${item.kindLabel}, ${item.reactions}♥) ${item.title}`);
  });

  console.log('\n--- ТОП-5 СТАТЕЙ ГОДА ---');
  report.topPosts.slice(0, 5).forEach((p, idx) => {
    console.log(`  ${idx + 1}. [${p.reactions}♥] ${p.date} (${p.topic}) ${p.title}`);
  });
}

main().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
