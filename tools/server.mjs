import http from 'node:http';
import fs from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const directory = await fs.realpath(process.argv[2] || fileURLToPath(new URL('../site', import.meta.url)));
const host = process.env.REVIEW_HOST || '127.0.0.1';
const port = Number(process.env.REVIEW_PORT || 4179);

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
};

const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; connect-src 'self'; img-src 'self' blob: data:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; worker-src 'self'; frame-ancestors 'self'; form-action 'none'; base-uri 'none'; object-src 'none'"
  );
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end();
  }
  try {
    const url = new URL(req.url, 'http://local');
    const pathname = decodeURIComponent(url.pathname);
    if (pathname.split('/').some((part) => part.startsWith('.')) || pathname.includes('\\')) throw new Error();
    const relative = pathname === '/' ? 'index.html' : pathname.slice(1);
    const file = await fs.realpath(path.join(directory, relative));
    const stat = await fs.stat(file);
    const type = mime[path.extname(file).toLowerCase()];
    if (!file.startsWith(directory + path.sep) || !stat.isFile() || !type) throw new Error();
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': stat.size });
    if (req.method === 'HEAD') return res.end();
    const stream = createReadStream(file);
    stream.on('error', () => res.destroy());
    res.on('close', () => stream.destroy());
    return stream.pipe(res);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Файл не найден.');
  }
});

server.listen(port, host, () => {
  const name = host.includes(':') ? `[${host}]` : host;
  console.log(`ДРЭЦП · Итоги 2026: http://${name}:${server.address().port}/`);
});
