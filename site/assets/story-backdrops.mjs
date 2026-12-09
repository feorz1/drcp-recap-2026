// Gazprombank Ecosystem (ДРЭЦП) animated WebGL2 wave backdrop manager.
import { VERT, FRAG } from './story-flow-shader.mjs';

export const backdropBase = '#08144a';

const palette = (a, b, c, d) => [backdropBase, a, b, c, d].flatMap((hex) => {
  const num = Number.parseInt(hex.slice(1), 16);
  return [num >> 16, (num >> 8) & 255, num & 255].map((channel) => channel / 255);
});

const scene = (kind, colors, params = [0, 0, 0, 0], amount = 1, still = 'wave') => ({
  kind,
  colors,
  params,
  amount,
  still,
});

const royalBlue = palette('#1432a8', '#2a6eff', '#5cc8ff', '#b8e8ff');
const magentaWave = palette('#1a2a9c', '#5b4dff', '#d946ef', '#80e5ff');
const cyanSilk = palette('#102b8e', '#1e78ff', '#48d6ff', '#d4f6ff');
const violetBlue = palette('#16248c', '#4b5bff', '#9b6bff', '#9ad8ff');
const trophyBlue = palette('#0f217a', '#2d5eff', '#7c6aff', '#b4e4ff');

// Scene kinds:
//   1 = Figma wave.jpg (live undulating dotted wave)
//   2 = Flowing translucent parametric silk-contour wave ribbons
//   3 = Figma trophy.jpg (glass book & trophy wave)
//   4 = Procedural 3D dotted particle-wave ribbon mesh
//   5 = Twin harmonic counter-flowing wave streams
const storyScenes = {
  'wave-hero': scene(1, royalBlue, [0, 0, 0.0, 0], 1, 'wave'),
  'silk-quiz': scene(2, cyanSilk, [0.16, -0.04, 0.4, 0], 1, 'wave'),
  'mesh-numbers': scene(4, royalBlue, [0.15, -0.04, 0.2, 0], 1, 'wave'),
  'wave-pulse': scene(1, violetBlue, [0, 0, -0.35, 0], 1, 'wave'),
  'mesh-reactions': scene(4, magentaWave, [-0.12, 0.02, 1.4, 0], 1, 'wave'),
  'harmonic-media': scene(5, cyanSilk, [0, 0, 0.6, 0], 1, 'wave'),
  'wave-rubrics': scene(1, cyanSilk, [0, 0, 0.35, 0], 0.96, 'wave'),
  'silk-rubric-0': scene(2, royalBlue, [-0.14, 0.04, 0.0, 0], 1, 'wave'),
  'silk-rubric-1': scene(5, violetBlue, [0.12, -0.02, 1.8, 0], 1, 'wave'),
  'silk-rubric-2': scene(4, magentaWave, [0.18, 0.0, 2.9, 0], 1, 'wave'),
  'wave-top': scene(1, magentaWave, [0, 0, 0.22, 0], 1, 'wave'),
  'mesh-events': scene(4, magentaWave, [0.22, -0.02, 2.3, 0], 1, 'wave'),
  'harmonic-prod': scene(5, violetBlue, [0, 0, 2.5, 0], 1, 'wave'),
  'wave-themes': scene(1, royalBlue, [0, 0, 0.18, 0], 0.96, 'wave'),
  'wave-polls': scene(1, royalBlue, [0, 0, 0.18, 0], 0.96, 'wave'),
  'mesh-timeline': scene(4, cyanSilk, [0.05, -0.06, 0.8, 0], 1, 'wave'),
  'wave-finale': scene(5, royalBlue, [0, 0, 1.1, 0], 1, 'wave'),
};

export const availableBackdrops = Object.keys(storyScenes);

export function backdropImage(key) {
  const look = storyScenes[key] || storyScenes['wave-hero'];
  return new URL(`./backdrops/${look.still || 'wave'}.jpg`, import.meta.url).href;
}

function makeProgram(gl) {
  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    return shader;
  }
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  return program;
}

function createPlaceholderTexture(gl) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([8, 20, 74, 255]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

export function createStoryBackdrop(canvas, { maxPixels = 520000, onTextureReady } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;
  let program;
  try { program = makeProgram(gl); }
  catch { return null; }

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const names = [
    'uRes', 'uClock', 'uBg', 'uBeat', 'uMix', 'uPointer', 'uPointerAmt', 'uRipple',
    'uTexWave', 'uTexTrophy', 'uTexReady', 'uTexAspect',
  ];
  for (const suffix of ['A', 'B']) {
    for (const field of ['uScene', 'uPal', 'uTime', 'uAmount', 'uParams', 'uShift', 'uFx']) names.push(field + suffix);
  }
  const uniform = Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(program, name)]));
  gl.uniform3f(uniform.uBg, 8 / 255, 20 / 255, 74 / 255);
  gl.uniform1f(uniform.uTexAspect, 3840 / 1080);

  const textures = [createPlaceholderTexture(gl), createPlaceholderTexture(gl)];
  const ready = [0, 0];
  const files = ['wave.jpg'];
  gl.uniform1i(uniform.uTexWave, 0);
  gl.uniform1i(uniform.uTexTrophy, 0);

  files.forEach((file, slot) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (gl.isContextLost()) return;
      gl.activeTexture(gl.TEXTURE0 + slot);
      gl.bindTexture(gl.TEXTURE_2D, textures[slot]);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      ready[slot] = 1;
      onTextureReady?.();
    };
    img.src = new URL(`./backdrops/${file}`, import.meta.url).href;
  });

  let current = null;
  let leaving = null;
  let fade = null;
  const duration = 850;
  let ptrTarget = [0, 0, 0];
  let ptrSmooth = [0, 0, 0];
  let ripple = [0, 0, -10000];

  function toScene(nx, ny) {
    const aspect = canvas.width / Math.max(1, canvas.height);
    return [(nx - 0.5) * aspect, (0.5 - ny)];
  }
  function setPointer(nx, ny, active) {
    const [sx, sy] = toScene(nx, ny);
    ptrTarget = [sx, sy, active ? 1 : 0];
  }
  function triggerRipple(nx, ny, now) {
    const [sx, sy] = toScene(nx, ny);
    ripple = [sx, sy, now];
  }

  function resize(width, height) {
    const scale = Math.min(1, Math.sqrt(maxPixels / Math.max(1, width * height)));
    const w = Math.max(1, Math.round(width * scale));
    const h = Math.max(1, Math.round(height * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  function show(key, now, { direction = 0, instant = false } = {}) {
    const look = storyScenes[key] || storyScenes['wave-hero'];
    if (current?.look === look) {
      if (instant) { fade = null; leaving = null; }
      return;
    }
    leaving = instant ? null : current;
    current = { look, start: now };
    fade = leaving ? { t0: now, direction } : null;
  }

  function setLayer(slot, layer, now, shift) {
    gl.uniform1i(uniform['uScene' + slot], layer?.look.kind || 0);
    gl.uniform1f(uniform['uFx' + slot], 1);
    if (!layer) return;
    const { look, start } = layer;
    gl.uniform3fv(uniform['uPal' + slot], look.colors);
    gl.uniform1f(uniform['uTime' + slot], Math.max(0, now - start) / 1000);
    gl.uniform1f(uniform['uAmount' + slot], look.amount);
    gl.uniform4fv(uniform['uParams' + slot], look.params);
    gl.uniform1f(uniform['uShift' + slot], shift);
  }

  function draw(now, beat = 0) {
    if (gl.isContextLost()) return false;
    const elapsed = fade ? Math.max(0, Math.min(1, (now - fade.t0) / duration)) : 1;
    const mix = elapsed * elapsed * (3 - 2 * elapsed);
    const drift = (fade?.direction || 0) * 0.08;
    if (elapsed === 1) { leaving = null; fade = null; }
    ptrSmooth[0] += (ptrTarget[0] - ptrSmooth[0]) * 0.14;
    ptrSmooth[1] += (ptrTarget[1] - ptrSmooth[1]) * 0.14;
    ptrSmooth[2] += (ptrTarget[2] - ptrSmooth[2]) * 0.1;
    const rippleAge = (now - ripple[2]) / 1000;

    for (let slot = 0; slot < 2; slot++) {
      gl.activeTexture(gl.TEXTURE0 + slot);
      gl.bindTexture(gl.TEXTURE_2D, textures[slot]);
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniform.uRes, canvas.width, canvas.height);
    gl.uniform1f(uniform.uClock, now / 1000);
    gl.uniform1f(uniform.uBeat, beat);
    gl.uniform1f(uniform.uMix, mix);
    gl.uniform2f(uniform.uPointer, ptrSmooth[0], ptrSmooth[1]);
    gl.uniform1f(uniform.uPointerAmt, ptrSmooth[2]);
    gl.uniform3f(uniform.uRipple, ripple[0], ripple[1], rippleAge >= 0 && rippleAge < 1.35 ? rippleAge : -1);
    gl.uniform2f(uniform.uTexReady, ready[0], ready[1]);
    setLayer('A', leaving, now, -drift * mix);
    setLayer('B', current, now, drift * (1 - mix));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return true;
  }

  return { resize, show, draw, setPointer, triggerRipple };
}

export function attachStoryBackdrop(host, canvas, motionPreference, pulse) {
  let key = null;
  let frame = 0;
  let last = 0;
  let paused = false;
  let renderer = createStoryBackdrop(canvas, {
    onTextureReady: () => {
      if (renderer) host.toggleAttribute('data-live', renderer.draw(performance.now(), pulse?.()));
    },
  });

  function size() {
    renderer?.resize(host.clientWidth, host.clientHeight);
    if (motionPreference.matches && renderer) host.toggleAttribute('data-live', renderer.draw(last));
  }

  function tick(now) {
    if (now - last >= 30 && renderer) {
      last = now;
      host.toggleAttribute('data-live', renderer.draw(now, pulse?.()));
    }
    frame = requestAnimationFrame(tick);
  }

  function restart() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (renderer && !paused && !document.hidden && !motionPreference.matches) frame = requestAnimationFrame(tick);
  }

  function show(next, direction = 0, force = false) {
    if (key === next && !force) return;
    key = next;
    host.dataset.look = key;
    const stillUrl = backdropImage(key);
    host.style.setProperty('--still-wide', `url("${stillUrl}")`);
    host.style.setProperty('--still-tall', `url("${stillUrl}")`);
    if (renderer) {
      const now = performance.now();
      last = now;
      renderer.show(next, motionPreference.matches ? now - 2400 : now, { direction, instant: motionPreference.matches });
      size();
      host.toggleAttribute('data-live', renderer.draw(now));
    }
    restart();
  }

  new ResizeObserver(size).observe(host);
  motionPreference.addEventListener('change', () => show(key ?? 'wave-hero', 0, true));
  document.addEventListener('visibilitychange', restart);
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    renderer = null;
    host.removeAttribute('data-live');
    restart();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    renderer = createStoryBackdrop(canvas);
    show(key ?? 'wave-hero', 0, true);
  });

  function pause(value) {
    paused = value;
    restart();
  }
  function pointer(nx, ny, active) {
    if (!motionPreference.matches) renderer?.setPointer(nx, ny, active);
  }
  function ripple(nx, ny) {
    if (!motionPreference.matches) renderer?.triggerRipple(nx, ny, performance.now());
  }
  return { show, pause, pointer, ripple };
}
