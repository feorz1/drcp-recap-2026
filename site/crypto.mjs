// Shared Web Crypto API AES-256-GCM + PBKDF2-SHA256 encryption for report.enc.json
// Works identically in Node >=22 and modern browsers with zero external dependencies.

const ITERATIONS = 250000;

function toBase64(bytes) {
  if (typeof Buffer !== 'undefined') return Buffer.from(bytes).toString('base64');
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function fromBase64(str) {
  if (typeof Buffer !== 'undefined') return new Uint8Array(Buffer.from(str, 'base64'));
  const binary = atob(str);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

async function deriveKey(password, salt, iterations = ITERATIONS) {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new Error('Web Crypto API недоступен. Откройте страницу по HTTPS или на localhost.');
  const enc = new TextEncoder();
  const baseKey = await subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptReport(report, password) {
  if (!password || String(password).length < 4) {
    throw new Error('Пароль должен содержать минимум 4 символа.');
  }
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(String(password), salt, ITERATIONS);
  const plaintext = new TextEncoder().encode(JSON.stringify(report));
  const cipherBuffer = await globalThis.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plaintext);
  return {
    v: 1,
    alg: 'AES-256-GCM',
    kdf: 'PBKDF2-SHA256',
    iter: ITERATIONS,
    salt: toBase64(salt),
    iv: toBase64(iv),
    data: toBase64(new Uint8Array(cipherBuffer)),
  };
}

export async function decryptReport(envelope, password) {
  if (!envelope || envelope.alg !== 'AES-256-GCM' || !envelope.salt || !envelope.iv || !envelope.data) {
    throw new Error('Некорректный формат зашифрованного отчёта.');
  }
  const salt = fromBase64(envelope.salt);
  const iv = fromBase64(envelope.iv);
  const ciphertext = fromBase64(envelope.data);
  const key = await deriveKey(String(password || ''), salt, Number(envelope.iter) || ITERATIONS);
  try {
    const plainBuffer = await globalThis.crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
    const json = new TextDecoder().decode(plainBuffer);
    return JSON.parse(json);
  } catch {
    throw new Error('Неверный пароль. Попробуйте ещё раз.');
  }
}
