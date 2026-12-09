// Gazprombank Ecosystem (ДРЭЦП) animated WebGL2 wave backdrop shader.
// 5 distinct royal-blue corporate wave scenes:
//   1: Live-animated Figma dotted particle wave texture (wave.jpg)
//   2: Flowing translucent parametric silk-contour wave ribbons (echoing the cover orb)
//   3: Live-animated Figma trophy & glass book wave (trophy.jpg) for Top Posts & Finale
//   4: Procedural 3D dotted particle-wave ribbon mesh (royal blue / violet / magenta)
//   5: Twin harmonic counter-flowing dotted & luminous wave streams

export const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const FRAG = `#version 300 es
precision highp float;
out vec4 outColor;

uniform vec2  uRes;
uniform float uClock;
uniform vec3  uBg;
uniform float uBeat;
uniform vec2  uPointer;
uniform float uPointerAmt;
uniform vec3  uRipple;

uniform sampler2D uTexWave;
uniform sampler2D uTexTrophy;
uniform vec2  uTexReady; // x: wave, y: trophy
uniform float uTexAspect;

uniform int   uSceneA, uSceneB;
uniform vec3  uPalA[5], uPalB[5];
uniform float uTimeA, uTimeB;
uniform float uAmountA, uAmountB;
uniform vec4  uParamsA, uParamsB; // x: tilt/angle, y: vertical offset, z: phase/pan, w: density/intensity
uniform float uShiftA, uShiftB;
uniform float uMix;
uniform float uFxA, uFxB;

vec4  uParams;
float uAmount;

#define PI 3.14159265

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec2 coverUV(vec2 uv, float viewAspect, float texAspect, float zoom, vec2 pan) {
  vec2 c = uv - 0.5;
  c /= zoom;
  if (viewAspect > texAspect) {
    c.y *= texAspect / viewAspect;
  } else {
    c.x *= viewAspect / texAspect;
  }
  return c + 0.5 + pan;
}

float stardust(vec2 p, float t) {
  float stars = 0.0;
  for (int layer = 0; layer < 2; layer++) {
    float fl = float(layer);
    vec2 g = p * (5.5 + fl * 4.5) + vec2(t * (0.04 + fl * 0.02), -t * (0.025 + fl * 0.018));
    vec2 id = floor(g);
    vec2 lv = fract(g) - 0.5;
    float rnd = hash21(id + fl * 37.0);
    if (rnd > 0.80) {
      vec2 offset = vec2(hash21(id + 13.7), hash21(id + 71.3)) - 0.5;
      float d = length(lv - offset * 0.55);
      float twinkle = 0.45 + 0.55 * sin(t * (1.7 + rnd * 2.8) + rnd * 6.283);
      stars += smoothstep(0.085, 0.0, d) * twinkle * (0.3 + 0.3 * fl);
    }
  }
  return stars;
}

vec3 royalBase(vec2 p) {
  vec3 deep = vec3(0.032, 0.070, 0.30);
  vec3 mid  = vec3(0.062, 0.140, 0.46);
  vec3 col = mix(deep, mid, clamp(0.54 - p.y * 0.68 + p.x * 0.16, 0.0, 1.0));
  col += vec3(0.02, 0.065, 0.22) * exp(-length(p - vec2(-0.35, 0.22)) * 1.4);
  return col;
}

// Scene 4: Procedural 3D dotted particle-wave ribbon mesh
vec3 renderParticleMesh(vec2 p, float t, vec3 pal[5]) {
  vec3 col = royalBase(p);
  float drift = uParams.z;
  float phaseShift = t * 0.36;

  for (int row = 0; row < 15; row++) {
    float fr = float(row) / 14.0;
    float xFreq = mix(2.2, 3.1, fr);
    float ridge1 = sin(p.x * xFreq + phaseShift + fr * 2.1 + drift) * (0.14 + 0.045 * sin(t * 0.4 + fr * 3.0));
    float ridge2 = cos(p.x * (xFreq * 1.65) - phaseShift * 0.72 + fr * 3.4) * 0.062;
    float tilt = -p.x * (0.16 + uParams.x * 0.14) + uParams.y;
    float waveY = tilt + ridge1 + ridge2 + (fr - 0.5) * 0.35;

    float dy = p.y - waveY;
    float glow = exp(-pow(dy / 0.055, 2.0)) * 0.062 * (0.5 + 0.5 * sin(fr * PI));

    float dotFreq = mix(34.0, 56.0, fr);
    float gx = p.x * dotFreq + t * (1.15 + fr * 0.75) + fr * 3.5;
    float cellX = fract(gx) - 0.5;
    float dist = length(vec2(cellX / dotFreq, dy * 1.15));
    float dotRadius = mix(0.0050, 0.0082, sin(fr * PI)) * (0.86 + 0.18 * uBeat);
    float dotMask = smoothstep(dotRadius, dotRadius * 0.18, dist);

    float crest = smoothstep(-0.14, 0.18, ridge1 + ridge2);
    float edgeHighlight = pow(abs(fr - 0.5) * 2.0, 1.6);
    vec3 dotCol = mix(pal[1], pal[2], crest);
    dotCol = mix(dotCol, pal[3], smoothstep(0.45, 0.95, crest * 0.7 + edgeHighlight * 0.5));
    dotCol = mix(dotCol, pal[4], smoothstep(0.75, 1.0, edgeHighlight * crest));

    float fade = smoothstep(0.0, 0.12, fr) * (1.0 - smoothstep(0.88, 1.0, fr)) * 0.75 + 0.25;
    col += dotCol * (dotMask * 0.44 * fade + glow * (0.6 + 0.4 * crest));
  }

  col += pal[4] * stardust(p, t) * 0.42;
  return col;
}

// Scene 2: Flowing translucent parametric silk-contour wave ribbons (inspired by orb wave lines)
vec3 renderSilkWaves(vec2 p, float t, vec3 pal[5]) {
  vec3 col = royalBase(p);
  float tilt = uParams.x;
  float offset = uParams.y;
  float phase = uParams.z;

  // Soft ambient aurora veil behind the contour ribbons
  float auroraY = p.y - offset - sin(p.x * 1.8 + t * 0.28 + phase) * 0.18 - p.x * tilt;
  col += pal[2] * exp(-pow(auroraY / 0.28, 2.0)) * 0.28;
  col += pal[3] * exp(-pow((auroraY - 0.09) / 0.18, 2.0)) * 0.18;

  // 14 crisp parametric silky wave contour lines
  for (int i = 0; i < 14; i++) {
    float fi = float(i) / 13.0;
    float spread = (fi - 0.5) * 0.46;
    float w1 = sin(p.x * (1.9 + fi * 0.55) + t * (0.34 + fi * 0.05) + fi * 1.6 + phase) * (0.13 + 0.04 * sin(t * 0.3 + fi * 4.0));
    float w2 = cos(p.x * (3.2 - fi * 0.4) - t * 0.25 + fi * 2.8) * 0.045;
    float lineY = p.x * tilt + offset + spread + w1 + w2;

    float d = abs(p.y - lineY);
    float core = exp(-pow(d / 0.0028, 2.0));
    float halo = exp(-pow(d / 0.018, 2.0)) * 0.16;

    // Travelling light pulse along each silk line
    float pulse = 0.55 + 0.45 * sin(p.x * 3.5 - t * 1.15 + fi * 4.5);
    vec3 lineCol = mix(pal[2], pal[3], fi);
    lineCol = mix(lineCol, pal[4], smoothstep(0.6, 1.0, pulse) * 0.65);

    float env = smoothstep(0.0, 0.16, fi) * (1.0 - smoothstep(0.84, 1.0, fi)) * 0.72 + 0.28;
    col += lineCol * (core * 0.48 + halo) * pulse * env * (0.9 + 0.2 * uBeat);
  }

  col += pal[4] * stardust(p, t) * 0.36;
  return col;
}

// Scene 5: Twin harmonic counter-flowing wave streams (upper cyan wave + lower violet/magenta wave)
vec3 renderHarmonicWaves(vec2 p, float t, vec3 pal[5]) {
  vec3 col = royalBase(p);
  float phase = uParams.z;

  for (int stream = 0; stream < 2; stream++) {
    float dir = stream == 0 ? 1.0 : -1.0;
    float baseOff = stream == 0 ? 0.20 : -0.22;
    for (int k = 0; k < 8; k++) {
      float fk = float(k) / 7.0;
      float wave = sin(p.x * (2.4 + fk * 0.7) + dir * t * 0.42 + fk * 2.2 + phase) * 0.11
                 + cos(p.x * 3.9 - dir * t * 0.28 + fk * 3.1) * 0.04;
      float y = baseOff + dir * p.x * 0.14 + wave + (fk - 0.5) * 0.20;
      float dy = p.y - y;

      // Dotted wave shimmer + smooth luminous filament
      float dotFreq = mix(28.0, 44.0, fk);
      float gx = p.x * dotFreq + dir * t * 1.1 + fk * 4.0;
      float cx = fract(gx) - 0.5;
      float dd = length(vec2(cx / dotFreq, dy * 1.2));
      float dotMask = smoothstep(0.0068, 0.0014, dd);
      float ribbon = exp(-pow(dy / 0.0045, 2.0)) * 0.22 + exp(-pow(dy / 0.042, 2.0)) * 0.055;

      vec3 c = stream == 0 ? mix(pal[2], pal[4], fk) : mix(pal[1], pal[3], fk);
      float env = sin(fk * PI) * 0.75 + 0.25;
      col += c * (dotMask * 0.34 + ribbon) * env * (0.9 + 0.18 * uBeat);
    }
  }

  col += pal[4] * stardust(p, t) * 0.40;
  return col;
}

// Scene 1: Live-animated Figma dotted wave texture (3330:2066)
vec3 renderFigmaWave(vec2 uv, vec2 p, float t, vec3 pal[5]) {
  if (uTexReady.x < 0.5) return renderParticleMesh(p, t, pal);
  float viewAspect = uRes.x / max(1.0, uRes.y);
  float breathe = 1.06 + 0.035 * sin(t * 0.28);
  vec2 pan = vec2(sin(t * 0.14) * 0.06 + uParams.z * 0.12, 0.0) - uPointer * 0.018 * uPointerAmt;

  vec2 wuv = coverUV(uv, viewAspect, uTexAspect, breathe, pan);
  float waveMask = smoothstep(0.72, 0.18, uv.y);
  wuv.y += sin(uv.x * 5.2 + t * 0.65) * 0.022 * waveMask + cos(uv.x * 9.0 - t * 0.45) * 0.009 * waveMask;
  wuv.x += sin(uv.y * 4.0 + t * 0.35) * 0.006;

  vec3 tex = texture(uTexWave, clamp(wuv, 0.002, 0.998)).rgb;
  float sweep = exp(-pow(fract(uv.x * 0.75 - t * 0.09) - 0.5, 2.0) * 18.0);
  float lum = dot(tex, vec3(0.299, 0.587, 0.114));
  tex += mix(pal[2], pal[4], 0.55) * sweep * smoothstep(0.18, 0.55, lum) * 0.45 * (1.0 + 0.25 * uBeat);
  tex += pal[2] * exp(-length(p - vec2(0.0, 0.38)) * 1.9) * 0.14;
  tex += pal[4] * stardust(p, t) * 0.38;
  return tex;
}

// Scene 3: Live-animated Figma glass book & trophy wave (3330:2065)
vec3 renderFigmaTrophy(vec2 uv, vec2 p, float t, vec3 pal[5]) {
  if (uTexReady.y < 0.5) return renderParticleMesh(p, t, pal);
  float viewAspect = uRes.x / max(1.0, uRes.y);
  float zoom = 1.04 + 0.03 * sin(t * 0.22);
  vec2 pan = vec2(sin(t * 0.12) * 0.024, cos(t * 0.18) * 0.014) - uPointer * 0.016 * uPointerAmt;
  vec2 tuv = coverUV(uv, viewAspect, uTexAspect, zoom, pan);

  float lower = smoothstep(0.45, 0.05, uv.y);
  tuv.y += sin(uv.x * 6.0 + t * 0.7) * 0.008 * lower;

  vec3 tex = texture(uTexTrophy, clamp(tuv, 0.002, 0.998)).rgb;
  float bright = smoothstep(0.45, 0.92, dot(tex, vec3(0.35, 0.45, 0.2)));
  float glint = 0.65 + 0.35 * sin(t * 2.1 + p.x * 7.0 + p.y * 5.0);
  tex += vec3(0.45, 0.78, 1.0) * bright * glint * 0.22;
  tex += pal[4] * stardust(p, t) * 0.45;
  return tex;
}

vec3 renderScene(int scene, vec2 uv, vec2 p, float t, vec3 pal[5]) {
  vec3 c;
  if (scene == 1) c = renderFigmaWave(uv, p, t, pal);
  else if (scene == 2) c = renderSilkWaves(p, t, pal);
  else if (scene == 3) c = renderFigmaTrophy(uv, p, t, pal);
  else if (scene == 5) c = renderHarmonicWaves(p, t, pal);
  else c = renderParticleMesh(p, t, pal);
  return mix(uBg, c, clamp(uAmount, 0.0, 1.0));
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;

  vec2 q = p;
  vec2 quv = uv;
  float ptrDist = length(p - uPointer);
  if (uPointerAmt > 0.001) {
    vec2 pull = (p - uPointer) * (0.026 * uPointerAmt * exp(-ptrDist * 3.0));
    q -= pull;
    quv -= pull * 0.35;
  }
  float rippleGlow = 0.0;
  if (uRipple.z >= 0.0 && uRipple.z < 1.35) {
    float rDist = length(p - uRipple.xy);
    float radius = uRipple.z * 0.95;
    float wave = exp(-pow((rDist - radius) / 0.055, 2.0)) * (1.0 - uRipple.z / 1.35);
    vec2 dir = normalize(p - uRipple.xy + vec2(0.0001));
    q += dir * (wave * 0.024);
    quv += dir * (wave * 0.012);
    rippleGlow = wave * 0.45;
  }

  vec3 col = uBg;
  if (uMix < 0.999 && uSceneA != 0) {
    uParams = uParamsA; uAmount = uAmountA;
    col = renderScene(uSceneA, quv + vec2(0.0, uShiftA * 0.4), q + vec2(0.0, uShiftA), uTimeA, uPalA);
  }
  if (uMix > 0.001) {
    vec3 colB = uBg;
    if (uSceneB != 0) {
      uParams = uParamsB; uAmount = uAmountB;
      colB = renderScene(uSceneB, quv + vec2(0.0, uShiftB * 0.4), q + vec2(0.0, uShiftB), uTimeB, uPalB);
    }
    col = mix(col, colB, uMix);
  }

  float fx = mix(uFxA, uFxB, uMix);
  if (uPointerAmt > 0.001) {
    float aura = exp(-ptrDist * 3.1) * 0.16 * uPointerAmt * fx;
    col += mix(uPalB[2], uPalB[4], 0.55) * aura;
  }
  if (rippleGlow > 0.001) {
    col += mix(uPalB[3], uPalB[4], 0.65) * rippleGlow * fx;
  }

  float n = floor(uClock * 24.0);
  float g = fract(sin(dot(gl_FragCoord.xy + vec2(n * 13.1, n * 7.7), vec2(12.9898, 78.233))) * 43758.5453);
  col += (g - 0.5) * 0.024 * fx;
  col *= 1.0 - min(0.32, 0.20 * fx * dot(p * vec2(0.85, 0.72), p * vec2(0.85, 0.72)));

  outColor = vec4(col, 1.0);
}
`;
