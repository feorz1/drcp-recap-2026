// Subtle, serene multi-depth winter snowfall for ДРЭЦП 2026.
// Renders soft ice-white bokeh particles at retina DPI; respects prefers-reduced-motion.

export function attachStorySnow(canvas, motionPreference) {
  if (!canvas) return { pause() {} };
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return { pause() {} };

  let width = 0;
  let height = 0;
  let dpr = 1;
  let flakes = [];
  let frame = 0;
  let last = 0;
  let paused = false;

  function makeFlakes(w, h) {
    const area = Math.max(1, w * h);
    const count = Math.max(28, Math.min(64, Math.round(area / 22000)));
    const list = [];
    for (let i = 0; i < count; i++) {
      const depth = Math.random(); // 0 = far/tiny, 1 = near/soft
      list.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.9 + depth * 1.9,
        vy: 11 + depth * 18,
        drift: 6 + depth * 12,
        freq: 0.35 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.14 + depth * 0.30,
      });
    }
    return list;
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width || window.innerWidth));
    const h = Math.max(1, Math.round(rect.height || window.innerHeight));
    const nextDpr = Math.min(2, window.devicePixelRatio || 1);
    if (w !== width || h !== height || nextDpr !== dpr) {
      width = w;
      height = h;
      dpr = nextDpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      flakes = makeFlakes(w, h);
    }
    draw(performance.now(), 0);
  }

  function draw(now, dt) {
    ctx.clearRect(0, 0, width, height);
    const t = now / 1000;
    for (const f of flakes) {
      if (dt > 0) {
        f.y += f.vy * dt;
        f.x += Math.sin(t * f.freq + f.phase) * f.drift * dt;
        if (f.y - f.r > height) {
          f.y = -f.r * 2;
          f.x = Math.random() * width;
        }
        if (f.x < -10) f.x = width + 10;
        if (f.x > width + 10) f.x = -10;
      }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(222, 238, 255, ${f.alpha.toFixed(3)})`;
      ctx.fill();
    }
  }

  function tick(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    draw(now, dt);
    frame = requestAnimationFrame(tick);
  }

  function syncLoop() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    if (paused || document.hidden || motionPreference?.matches) {
      draw(performance.now(), 0);
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  new ResizeObserver(resize).observe(canvas);
  motionPreference?.addEventListener('change', syncLoop);
  document.addEventListener('visibilitychange', syncLoop);
  resize();
  syncLoop();

  return {
    pause(value) {
      paused = Boolean(value);
      syncLoop();
    },
  };
}
