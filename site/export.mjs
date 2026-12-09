import { MEDIA_FORMATS } from './rules.mjs';
import {
  buildQuiz,
  chapters,
  clockLabel,
  dateLabel,
  monthLabel,
  n,
  pct,
  periodLabel,
  plural,
  postsWord,
  reactionsWord,
  shortMonth,
  summaryStats,
  timelineItems,
  week,
  weekFull,
} from './ui.mjs';
import { hasCover, storyBackdropKey, storyThemes } from './story.mjs';
import { backdropImage } from './assets/story-backdrops.mjs';

function frameContent(r, s, i, detail) {
  switch (chapters[i]?.[0]) {
    case 'cover':
      return {
        title: `${r.channel} · Итоги ${r.year}`,
        deck: r.narration || 'Год новостей и событий команды',
        rows: [
          [n(r.total), plural(r.total, 'публикация', 'публикации', 'публикаций')],
          [n(r.reactions?.total || 0), plural(r.reactions?.total || 0, 'реакция', 'реакции', 'реакций')],
          [n(r.events?.total || 0), plural(r.events?.total || 0, 'мероприятие', 'мероприятия', 'мероприятий')],
        ],
        cover: hasCover(r),
      };
    case 'quiz': {
      const all = buildQuiz(r);
      const q = all[s.question || 0];
      const guess = s.answers?.[s.question || 0];
      if (!q) return { title: 'Редакционный квиз', deck: 'Нет вопросов.', rows: [] };
      if (s.quizDone) {
        const right = all.filter((item, j) => s.answers?.[j] === item.correct).length;
        return { title: 'Редакционный квиз', big: `${right} / ${all.length}`, label: plural(right, 'верный ответ', 'верных ответа', 'верных ответов'), rows: [] };
      }
      return {
        title: 'Редакционный квиз',
        deck: q.prompt,
        rows: q.options.map(([value, label], idx) => [guess && value === q.correct ? '✓' : String(idx + 1), label]),
        emojiOptions: q.kind === 'emoji',
        note: guess ? `${guess === q.correct ? 'Верно!' : 'Почти!'} ${q.fact}` : '',
      };
    }
    case 'numbers': {
      const activeIdx = Math.max(0, Math.min(r.month.length - 1, s.month || 0));
      const current = r.month[activeIdx];
      return {
        title: 'Год в цифрах',
        big: n(r.total),
        label: plural(r.total, 'публикация', 'публикации', 'публикаций'),
        deck: detail ? `${monthLabel(current.key, r.year)}: ${postsWord(current.count)}` : `Пик: ${monthLabel(current.key, r.year)} · ${n(r.albums)} альбомов`,
        bars: r.month.map((m) => m.count),
        active: activeIdx,
        rows: [
          [n(r.activeDays), plural(r.activeDays, 'активный день', 'активных дня', 'активных дней')],
          [n(r.links), plural(r.links, 'ссылка', 'ссылки', 'ссылок')],
          [n(r.edited), plural(r.edited, 'правка', 'правки', 'правок')],
        ],
      };
    }
    case 'pulse': {
      const peakWd = r.peakWeekday ?? 4;
      const peakHour = r.peakHour ?? 9;
      return {
        title: 'Пульс редакции',
        big: weekFull[peakWd],
        label: `${postsWord(r.weekdays?.[peakWd] || 0)} · главный час ${clockLabel(peakHour)}`,
        deck: detail ? `Тепловая карта 7×24 (${r.timezone})` : `Суббота — ${n(r.weekdays?.[5] || 0)} публикаций`,
        heat: detail ? r.heat : null,
        cell: s.cell ?? 0,
        rows: (r.weekdays || []).map((c, idx) => [n(c), weekFull[idx]]).slice(0, 5),
      };
    }
    case 'reactions':
      return {
        title: 'Реакции года',
        big: n(r.reactions?.total || 0),
        label: `в среднем ${n(r.reactions?.avgPerPost || 0)} на пост`,
        deck: 'Главные эмодзи-реакции читателей',
        rows: (r.reactions?.top || []).slice(0, 6).map(([glyph, count, share]) => [`${glyph} ${n(count)}`, pct(share)]),
      };
    case 'formats': {
      const key = r.formats?.[s.format] ? s.format : 'photo';
      const f = r.formats[key] || { count: 0, monthly: [] };
      return {
        title: MEDIA_FORMATS[key][0],
        big: n(f.count),
        label: plural(f.count, MEDIA_FORMATS[key][1], MEDIA_FORMATS[key][2], MEDIA_FORMATS[key][3]),
        deck: `Фото: ${n(r.formats.photo?.count || 0)} · Видео: ${n(r.formats.video?.count || 0)} · Кружки: ${n(r.formats.round?.count || 0)}`,
        bars: f.monthly,
        active: s.formatMonth || 0,
        rows: [],
      };
    }
    case 'rubrics': {
      const byEng = s.rubricMode === 'engagement';
      const list = [...(r.rubrics || [])].sort((a, b) => (byEng ? b.avgReactions - a.avgReactions : b.posts - a.posts));
      return {
        title: byEng ? 'Вовлечённость рубрик' : 'Топ по рубрикам',
        deck: byEng ? 'По среднему числу реакций на 1 публикацию' : 'По числу публикаций за год',
        rows: list.slice(0, 6).map((rub) => [byEng ? `${n(rub.avgReactions)} ♥` : n(rub.posts), rub.name]),
      };
    }
    case 'rubric-top': {
      const rub = (r.rubrics || [])[s.rubricIdx || 0] || r.rubrics?.[0];
      return {
        title: rub?.name || 'Топ статей по рубрикам',
        deck: rub ? `${postsWord(rub.posts)} · ${reactionsWord(rub.reactions)}` : '',
        rows: (rub?.topPosts || []).slice(0, 3).map((p) => [`♥ ${n(p.reactions)}`, `${dateLabel(p.date)} · ${p.title}`]),
      };
    }
    case 'top-posts': {
      const list = r.topPosts || [];
      const current = list[s.topPostIdx || 0] || list[0];
      return {
        title: detail ? 'Абсолютный топ года' : current?.title || 'Топ года',
        big: !detail && current ? n(current.reactions) : '',
        label: !detail && current ? `${plural(current.reactions, 'реакция', 'реакции', 'реакций')} · ${current.topic}` : '',
        deck: !detail && current ? dateLabel(current.date, true) : 'Лучшие публикации канала за год',
        rows: (detail ? list.slice(0, 6) : list.slice(0, 3)).map((p) => [`♥ ${n(p.reactions)}`, p.title]),
      };
    }
    case 'events': {
      const featured = r.events?.featured || [];
      const ev = featured[s.eventIdx || 0] || featured[0];
      return {
        title: detail ? 'Мероприятия года' : ev?.title || 'Мероприятия года',
        big: n(r.events?.total || 0),
        label: plural(r.events?.total || 0, 'мероприятие за год', 'мероприятия за год', 'мероприятий за год'),
        deck: ev ? `${dateLabel(ev.date)} · ${ev.category}` : '',
        rows: featured.slice(0, 5).map((item) => [dateLabel(item.date), item.title]),
      };
    }
    case 'production': {
      const items = r.production?.items || [];
      return {
        title: 'Съёмки, подкасты и эфиры',
        big: n(r.production?.total || 0),
        label: `съёмок: ${n(r.production?.shootsCount || 0)} · подкастов и интервью: ${n(r.production?.podcastsCount || 0)}`,
        deck: 'ТВ-сюжеты, обучающий сериал, ролики и подкасты',
        rows: items.slice(0, 6).map((item) => [item.kindLabel, item.title]),
      };
    }
    case 'polls': {
      const fav = r.polls?.readerFavorites;
      const themes = r.marketThemes || [];
      return s.pollsTab === 'themes'
        ? {
            title: 'Главные темы рынка',
            deck: 'Рубрика «Продуктовые и рыночные новости»',
            rows: themes.slice(0, 6).map((t) => [n(t.posts), t.name]),
          }
        : {
            title: 'Опросы читателей',
            big: n(r.polls?.total || 0),
            label: `${plural(r.polls?.total || 0, 'опрос', 'опроса', 'опросов')} · ${n(r.polls?.totalVotes || 0)} голосов`,
            deck: fav ? fav.question : 'Самые активные голосования года',
            rows: (fav?.answers || []).slice(0, 5).map((a) => [n(a.voters), a.text]),
          };
    }
    case 'timeline': {
      const items = timelineItems(r, s.tlFilter || 'all', s.tlHidden);
      const current = items[Math.max(0, Math.min(items.length - 1, s.tlIndex || 0))];
      return {
        title: 'Таймлайн года',
        big: current ? dateLabel(current.date) : '2026',
        label: current ? `${current.topic} · ♥ ${n(current.reactions)}` : '',
        deck: current ? current.title : periodLabel(r),
        rows: items.slice(0, 5).map((item) => [dateLabel(item.date), item.title]),
      };
    }
    case 'summary':
      return {
        title: r.channel,
        deck: `Итоги редакции ${r.year} · ${periodLabel(r)}`,
        stats: summaryStats(r),
      };
    default:
      return { title: r.channel, rows: [] };
  }
}

function font(ctx, size, weight = 750) {
  ctx.font = `${weight} ${size}px Allo, "Apple Color Emoji", "Segoe UI Emoji", -apple-system, Arial, sans-serif`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${size * 0.008}px`;
}

function wrap(ctx, input, width, limit) {
  const tokens = String(input || '').split(/\s+/).filter(Boolean).flatMap((token) => {
    if (ctx.measureText(token).width <= width) return [token];
    const parts = [''];
    for (const cp of token) {
      if (ctx.measureText(parts.at(-1) + cp).width > width) parts.push(cp);
      else parts[parts.length - 1] += cp;
    }
    return parts;
  });
  const result = [];
  let row = '';
  for (const word of tokens) {
    const next = row ? `${row} ${word}` : word;
    if (row && ctx.measureText(next).width > width) {
      result.push(row);
      row = word;
    } else row = next;
  }
  if (row) result.push(row);
  if (result.length > limit) {
    result.length = limit;
    while (ctx.measureText(`${result[limit - 1]}…`).width > width && result[limit - 1].length > 1) {
      result[limit - 1] = result[limit - 1].slice(0, -1);
    }
    result[limit - 1] += '…';
  }
  return result;
}

function lines(ctx, text, x, y, w, size, color, { max = 3, weight = 750, leading = 1.15 } = {}) {
  ctx.fillStyle = color;
  font(ctx, size, weight);
  const items = wrap(ctx, text, w, max);
  items.forEach((value, idx) => ctx.fillText(value, x, y + idx * size * leading));
  return y + items.length * size * leading;
}

function box(ctx, x, y, w, h, r, fill, border) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawCoverImage(ctx, img, w, h) {
  if (!img || !img.naturalWidth || !img.naturalHeight) return;
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

function makeScene(canvas, r, s, i, image, bg, previousBg, detail) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const phone = h > w;
  const theme = storyThemes[i] || storyThemes[0];
  const ink = theme.ink;
  const accent = theme.accent;
  const soft = theme.muted;
  const graphic = theme.graphic;
  const panel = 'rgba(10, 22, 72, 0.78)';
  const data = frameContent(r, s, i, detail);

  return (progress) => {
    ctx.textBaseline = 'top';
    ctx.fillStyle = theme.paper;
    ctx.fillRect(0, 0, w, h);
    const fade = Math.min(1, progress * 3.2);
    if (previousBg && fade < 1) {
      ctx.globalAlpha = 1 - fade;
      drawCoverImage(ctx, previousBg, w, h);
    }
    if (bg) {
      ctx.globalAlpha = previousBg ? fade : 1;
      drawCoverImage(ctx, bg, w, h);
    }
    ctx.globalAlpha = 1;
    const scrim = ctx.createRadialGradient(w / 2, h * 0.48, w * 0.08, w / 2, h * 0.48, Math.max(w, h) * 0.65);
    scrim.addColorStop(0, 'rgba(7, 17, 62, 0.62)');
    scrim.addColorStop(0.6, 'rgba(7, 17, 62, 0.36)');
    scrim.addColorStop(1, 'rgba(7, 17, 62, 0.16)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, w, h);

    const inset = phone ? 80 : 120;
    const wide = w - inset * 2;
    const enter = Math.min(1, progress * 2.4);
    const ease = 1 - (1 - enter) ** 3;

    // Header
    lines(ctx, `${r.channel} · ${r.year}`, inset, inset - 28, wide, phone ? 26 : 22, accent, { max: 1, weight: 800 });
    lines(ctx, chapters[i]?.[1] || '', inset, inset + 4, wide, phone ? 22 : 19, soft, { max: 1, weight: 650 });

    ctx.globalAlpha = ease;
    let cursorY = inset + (phone ? 74 : 56);

    if (data.stats) {
      cursorY = lines(ctx, data.title, inset, cursorY, wide, phone ? 76 : 64, ink, { max: 2, weight: 800 });
      cursorY = lines(ctx, data.deck, inset, cursorY + 12, wide, phone ? 28 : 24, soft, { max: 1, weight: 650 }) + 32;
      const cols = phone ? 2 : 4;
      const gap = 16;
      const cellW = (wide - gap * (cols - 1)) / cols;
      const cellH = phone ? 156 : 138;
      data.stats.slice(0, 12).forEach(([val, lbl], idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = inset + col * (cellW + gap);
        const y = cursorY + row * (cellH + gap);
        box(ctx, x, y, cellW, cellH, 20, panel, `${soft}30`);
        lines(ctx, val, x + 20, y + 20, cellW - 40, phone ? 40 : 34, accent, { max: 1, weight: 800 });
        lines(ctx, lbl, x + 20, y + (phone ? 82 : 70), cellW - 40, phone ? 22 : 19, soft, { max: 2, weight: 650 });
      });
    } else {
      const twoCol = !phone && (data.bars || data.heat || (data.rows?.length && data.big));
      const leftW = twoCol ? Math.round(wide * 0.46) : wide;
      const rightX = twoCol ? inset + leftW + 56 : inset;
      const rightW = twoCol ? wide - leftW - 56 : wide;

      let leftY = cursorY;
      leftY = lines(ctx, data.title, inset, leftY, leftW, phone ? 64 : 52, ink, { max: 3, weight: 800 }) + 16;
      if (data.big) {
        leftY = lines(ctx, data.big, inset, leftY, leftW, phone ? 120 : 96, accent, { max: 1, weight: 800 }) + 6;
        if (data.label) leftY = lines(ctx, data.label, inset, leftY, leftW, phone ? 30 : 26, soft, { max: 2, weight: 700 }) + 16;
      }
      if (data.deck) {
        leftY = lines(ctx, data.deck, inset, leftY, leftW, phone ? 28 : 24, soft, { max: 3, weight: 650 }) + 18;
      }
      if (data.cover && image) {
        const sz = phone ? 420 : 320;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(inset, leftY + 8, sz, sz, 28);
        ctx.clip();
        ctx.drawImage(image, inset, leftY + 8, sz, sz);
        ctx.restore();
        leftY += sz + 24;
      }

      let rightY = twoCol ? cursorY : leftY + 12;
      const available = h - 150;

      if (data.heat) {
        const cw = (rightW - 36) / 24;
        const ch = phone ? 34 : 28;
        const max = Math.max(...data.heat, 1);
        const shades = ['#263d5a', '#3a5882', '#4779aa', '#67afd3', '#8ed3dc', '#f5d992'];
        data.heat.forEach((c, idx) => {
          const x = rightX + 36 + (idx % 24) * cw;
          const y = rightY + Math.floor(idx / 24) * ch;
          box(ctx, x, y, cw - 3, ch - 4, 4, shades[c ? Math.ceil(Math.pow(c / max, 0.6) * 5) : 0]);
        });
        week.forEach((name, idx) => lines(ctx, name, rightX, rightY + idx * ch + 4, 30, 15, soft, { max: 1 }));
        rightY += 7 * ch + 28;
      } else if (data.bars?.length) {
        const max = Math.max(...data.bars, 1);
        const spacing = rightW / data.bars.length;
        const scale = Math.min(1, progress * 1.7);
        const chartH = 180;
        const bottom = rightY + chartH;
        data.bars.forEach((val, idx) => {
          const rise = val ? Math.max(4, (val / max) * (chartH - 18) * scale) : 2;
          const x = rightX + idx * spacing + 3;
          box(ctx, x, bottom - rise, Math.max(4, spacing - 8), rise, 6, idx === data.active ? graphic : `${accent}bb`);
          if (data.bars.length <= 14 && r.month[idx]) {
            lines(ctx, shortMonth[Number(r.month[idx].key.slice(5, 7)) - 1], x, bottom + 10, spacing, 16, soft, { max: 1, weight: 700 });
          }
        });
        rightY = bottom + 48;
      }

      const rowH = phone ? 84 : 74;
      for (const [val, lbl] of data.rows || []) {
        if (rightY + rowH > available) break;
        box(ctx, rightX, rightY, rightW, rowH, 16, panel, `${soft}30`);
        font(ctx, phone ? 30 : 25, 800);
        const valW = Math.min(rightW * 0.42, Math.max(120, ctx.measureText(String(val)).width + 36));
        lines(ctx, val, rightX + 18, rightY + 20, valW - 20, phone ? 30 : 25, accent, { max: 1, weight: 800 });
        lines(ctx, lbl, rightX + valW, rightY + 22, rightW - valW - 18, phone ? 26 : 22, ink, { max: 1, weight: 700 });
        rightY += rowH + 12;
      }

      if (data.note && rightY + 40 < available) {
        lines(ctx, data.note, rightX, rightY + 8, rightW, phone ? 24 : 21, accent, { max: 3, weight: 650 });
      }
    }

    ctx.globalAlpha = 1;
    ctx.strokeStyle = `${soft}45`;
    ctx.beginPath();
    ctx.moveTo(inset, h - 118);
    ctx.lineTo(w - inset, h - 118);
    ctx.stroke();
    lines(ctx, `${r.channel} · Итоги ${r.year}`, inset, h - 98, wide, 22, soft, { max: 1, weight: 800 });
    lines(ctx, periodLabel(r), inset, h - 66, wide, 18, `${soft}bb`, { max: 1, weight: 650 });
  };
}

function loadImage(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function png(canvas) {
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Браузер не смог сохранить PNG.'))), 'image/png'));
}

async function motion(canvas, scenes, durations, signal, progress) {
  const options = ['video/mp4;codecs=avc1.42001f', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  if (!canvas.captureStream || !globalThis.MediaRecorder) throw new Error('В этом браузере нет записи анимации. Откройте отчёт в Safari или Chrome.');
  const mimeType = options.find((type) => MediaRecorder.isTypeSupported(type));
  if (!mimeType) throw new Error('Браузер не поддерживает запись видео в доступных форматах.');
  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6500000 });
  const chunks = [];
  const data = new Promise((resolve, reject) => {
    recorder.ondataavailable = ({ data: chunk }) => { if (chunk.size) chunks.push(chunk); };
    recorder.onstop = () => resolve(new Blob(chunks, { type: recorder.mimeType || mimeType }));
    recorder.onerror = () => reject(new Error('Не удалось записать анимацию в этом браузере.'));
  });
  const starts = durations.map((_, idx) => durations.slice(0, idx).reduce((a, b) => a + b, 0));
  const total = starts.at(-1) + durations.at(-1);
  let frame = 0;
  let stop = () => {};
  const scheduled = new Promise((resolve) => { stop = resolve; });
  try {
    scenes[0](0);
    recorder.start();
    const start = performance.now();
    const tick = (now) => {
      const time = now - start;
      const idx = starts.findLastIndex((st) => time >= st);
      scenes[idx](Math.min(1, (time - starts[idx]) / durations[idx]));
      progress?.(Math.min(1, time / total));
      if (time >= total || signal?.aborted) stop();
      else frame = requestAnimationFrame(tick);
    };
    signal?.addEventListener('abort', stop, { once: true });
    frame = requestAnimationFrame(tick);
    await Promise.race([data, scheduled]);
    if (recorder.state !== 'inactive') recorder.stop();
    const blob = await data;
    if (!blob.size && !signal?.aborted) throw new Error('Браузер вернул пустое видео.');
    return { blob, ext: mimeType.startsWith('video/mp4') ? 'mp4' : 'webm' };
  } finally {
    cancelAnimationFrame(frame);
    signal?.removeEventListener('abort', stop);
    stream.getTracks().forEach((track) => track.stop());
  }
}

export async function makeExport(r, s, { index, size, kind, signal, progress, detail = false }) {
  await document.fonts.load('800 32px Allo', `${r.channel} ${r.year}`).catch(() => undefined);
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = size === 'mobile' ? [1080, 1920] : [1920, 1080];
  const indexes = kind === 'full' ? chapters.map((_, idx) => idx) : [index];
  const [cover, ...backgrounds] = await Promise.all([
    indexes.includes(0) && hasCover(r) ? loadImage(new URL('./assets/cover.jpg', import.meta.url)) : null,
    ...indexes.map((idx) => loadImage(backdropImage(storyBackdropKey(idx, r, s), size === 'mobile'))),
  ]);
  const scenes = indexes.map((idx, j) => makeScene(canvas, r, s, idx, cover, backgrounds[j], backgrounds[j - 1], detail));
  const durations = indexes.map(() => (indexes.length === 1 ? 3000 : 2400));
  const output = kind === 'png'
    ? (scenes[0](1), { blob: await png(canvas), ext: 'png' })
    : await motion(canvas, scenes, durations, signal, progress);
  const slug = kind === 'full' ? 'все-главы' : chapters[index]?.[0] || 'итоги';
  return { blob: output.blob, filename: `drcp-${r.year}-${slug}-${size}.${output.ext}` };
}
