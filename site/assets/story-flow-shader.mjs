// Calm, strict midnight-navy winter wave shader for ДРЭЦП 2026.
// Restrained low-contrast corporate waves with slow, serene breathing motion.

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
uniform vec2  uTexReady;
uniform float uTexAspect;

uniform int   uSceneA, uSceneB;
uniform vec3  uPalA[5], uPalB[5];
uniform float uTimeA, uTimeB;
uniform float uAmountA, uAmountB;
uniform vec4  uParamsA, uParamsB;
uniform float uShiftA, uShiftB;
uniform float uMix;
uniform float uFxA, uFxB;

vec4  uParams;
float uAmount;

#define PI 3.14159265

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

vec3 winterBase(vec2 p) {
  vec3 deep = vec3(0.020, 0.044, 0.135);
  vec3 mid  = vec3(0.038, 0.082, 0.225);
  vec3 col = mix(deep, mid, clamp(0.52 - p.y * 0.55 + p.x * 0.12, 0.0, 1.0));
  col += vec3(0.012, 0.036, 0.115) * exp(-length(p - vec2(-0.28, 0.26)) * 1.5);
  return col;
}

// Scene 4: Quiet low-contrast dotted wave mesh
vec3 renderParticleMesh(vec2 p, float t, vec3 pal[5]) {
  vec3 col = winterBase(p);
  float ts = t * 0.24;
  float drift = uParams.z;

  for (int row = 0; row < 12; row++) {
    float fr = float(row) / 11.0;
    float xFreq = mix(2.0, 2.7, fr);
    float ridge1 = sin(p.x * xFreq + ts + fr * 1.9 + drift) * 0.12;
    float ridge2 = cos(p.x * (xFreq * 1.55) - ts * 0.65 + fr * 2.8) * 0.045;
    float tilt = -p.x * (0.14 + uParams.x * 0.10) + uParams.y;
    float waveY = tilt + ridge1 + ridge2 + (fr - 0.5) * 0.34;

    float dy = p.y - waveY;
    float glow = exp(-pow(dy / 0.065, 2.0)) * 0.028 * (0.5 + 0.5 * sin(fr * PI));

    float dotFreq = mix(30.0, 48.0, fr);
    float gx = p.x * dotFreq + ts * (0.9 + fr * 0.4) + fr * 3.1;
    float cellX = fract(gx) - 0.5;
    float dist = length(vec2(cellX / dotFreq, dy * 1.15));
    float dotRadius = mix(0.0042, 0.0066, sin(fr * PI));
    float dotMask = smoothstep(dotRadius, dotRadius * 0.22, dist);

    float crest = smoothstep(-0.12, 0.16, ridge1 + ridge2);
    vec3 dotCol = mix(pal[1], pal[2], crest);
    dotCol = mix(dotCol, pal[3], smoothstep(0.55, 1.0, crest) * 0.55);

    float fade = smoothstep(0.0, 0.16, fr) * (1.0 - smoothstep(0.84, 1.0, fr)) * 0.72 + 0.28;
    col += dotCol * (dotMask * 0.20 * fade + glow * 0.75);
  }
  return col;
}

// Scene 2: Calm architectural silk contour ribbons
vec3 renderSilkWaves(vec2 p, float t, vec3 pal[5]) {
  vec3 col = winterBase(p);
  float ts = t * 0.22;
  float tilt = uParams.x;
  float offset = uParams.y;
  float phase = uParams.z;

  float auroraY = p.y - offset - sin(p.x * 1.6 + ts * 0.7 + phase) * 0.14 - p.x * tilt;
  col += pal[2] * exp(-pow(auroraY / 0.34, 2.0)) * 0.11;

  for (int i = 0; i < 11; i++) {
    float fi = float(i) / 10.0;
    float spread = (fi - 0.5) * 0.48;
    float w1 = sin(p.x * (1.7 + fi * 0.45) + ts + fi * 1.5 + phase) * 0.11;
    float w2 = cos(p.x * (2.8 - fi * 0.35) - ts * 0.6 + fi * 2.4) * 0.036;
    float lineY = p.x * tilt + offset + spread + w1 + w2;

    float d = abs(p.y - lineY);
    float core = exp(-pow(d / 0.0024, 2.0));
    float halo = exp(-pow(d / 0.018, 2.0)) * 0.08;

    float pulse = 0.65 + 0.35 * sin(p.x * 2.6 - ts * 1.6 + fi * 3.8);
    vec3 lineCol = mix(pal[2], pal[3], fi * 0.7);

    float env = smoothstep(0.0, 0.2, fi) * (1.0 - smoothstep(0.8, 1.0, fi)) * 0.7 + 0.3;
    col += lineCol * (core * 0.22 + halo) * pulse * env;
  }
  return col;
}

// Scene 5: Restrained twin harmonic wave horizons
vec3 renderHarmonicWaves(vec2 p, float t, vec3 pal[5]) {
  vec3 col = winterBase(p);
  float ts = t * 0.22;
  float phase = uParams.z;

  for (int stream = 0; stream < 2; stream++) {
    float dir = stream == 0 ? 1.0 : -1.0;
    float baseOff = stream == 0 ? 0.22 : -0.24;
    for (int k = 0; k < 6; k++) {
      float fk = float(k) / 5.0;
      float wave = sin(p.x * (2.1 + fk * 0.5) + dir * ts + fk * 2.0 + phase) * 0.09
                 + cos(p.x * 3.4 - dir * ts * 0.6 + fk * 2.7) * 0.03;
      float y = baseOff + dir * p.x * 0.11 + wave + (fk - 0.5) * 0.18;
      float dy = p.y - y;

      float ribbon = exp(-pow(dy / 0.0042, 2.0)) * 0.14 + exp(-pow(dy / 0.045, 2.0)) * 0.032;
      vec3 c = stream == 0 ? mix(pal[2], pal[3], fk * 0.6) : mix(pal[1], pal[2], fk);
      float env = sin(fk * PI) * 0.7 + 0.3;
      col += c * ribbon * env;
    }
  }
  return col;
}

// Scene 1: Muted, desaturated Figma corporate wave texture (slow breathing)
vec3 renderFigmaWave(vec2 uv, vec2 p, float t, vec3 pal[5]) {
  if (uTexReady.x < 0.5) return renderParticleMesh(p, t, pal);
  float ts = t * 0.24;
  float viewAspect = uRes.x / max(1.0, uRes.y);
  float breathe = 1.08 + 0.015 * sin(ts * 0.7);
  vec2 pan = vec2(sin(ts * 0.35) * 0.03 + uParams.z * 0.10, 0.0);

  vec2 wuv = coverUV(uv, viewAspect, uTexAspect, breathe, pan);
  float waveMask = smoothstep(0.75, 0.18, uv.y);
  wuv.y += sin(uv.x * 4.5 + ts * 1.1) * 0.010 * waveMask;

  vec3 tex = texture(uTexWave, clamp(wuv, 0.002, 0.998)).rgb;
  // Desaturate hot magenta peaks from source texture into strict cool winter sapphire
  float lum = dot(tex, vec3(0.299, 0.587, 0.114));
  vec3 coolTex = mix(winterBase(p), pal[2] * 0.82 + pal[3] * 0.35, smoothstep(0.06, 0.68, lum));
  tex = mix(tex * 0.42, coolTex, 0.76);
  return mix(winterBase(p), tex, 0.65);
}

vec3 renderScene(int scene, vec2 uv, vec2 p, float t, vec3 pal[5]) {
  vec3 c;
  if (scene == 1) c = renderFigmaWave(uv, p, t, pal);
  else if (scene == 2) c = renderSilkWaves(p, t, pal);
  else if (scene == 5) c = renderHarmonicWaves(p, t, pal);
  else c = renderParticleMesh(p, t, pal);
  return mix(uBg, c, clamp(uAmount, 0.0, 1.0));
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;

  vec2 q = p;
  vec2 quv = uv;
  float rippleGlow = 0.0;
  if (uRipple.z >= 0.0 && uRipple.z < 1.2) {
    float rDist = length(p - uRipple.xy);
    float radius = uRipple.z * 0.85;
    float wave = exp(-pow((rDist - radius) / 0.06, 2.0)) * (1.0 - uRipple.z / 1.2);
    rippleGlow = wave * 0.18;
  }

  vec3 col = uBg;
  if (uMix < 0.999 && uSceneA != 0) {
    uParams = uParamsA; uAmount = uAmountA;
    col = renderScene(uSceneA, quv + vec2(0.0, uShiftA * 0.3), q + vec2(0.0, uShiftA * 0.6), uTimeA, uPalA);
  }
  if (uMix > 0.001) {
    vec3 colB = uBg;
    if (uSceneB != 0) {
      uParams = uParamsB; uAmount = uAmountB;
      colB = renderScene(uSceneB, quv + vec2(0.0, uShiftB * 0.3), q + vec2(0.0, uShiftB * 0.6), uTimeB, uPalB);
    }
    col = mix(col, colB, uMix);
  }

  float fx = mix(uFxA, uFxB, uMix);
  if (rippleGlow > 0.001) {
    col += mix(uPalB[2], uPalB[3], 0.5) * rippleGlow * fx;
  }

  // Calm soft edge vignette for strict editorial focus
  col *= 1.0 - min(0.42, 0.28 * fx * dot(p * vec2(0.82, 0.72), p * vec2(0.82, 0.72)));

  outColor = vec4(col, 1.0);
}
`;
