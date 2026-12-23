// Small local server: serves public/ and keeps your attempts in data/. No dependencies.
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const publicDir = resolve(root, 'public');
const dataDir = resolve(process.env.DMAT_DATA ?? join(root, 'data'));
const port = Number(process.env.PORT ?? 5178);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

const send = (res, status, body, type = 'application/json') => {
  res.writeHead(status, { 'Content-Type': type.startsWith('image/') ? type : `${type}; charset=utf-8`, 'Cache-Control': 'no-store' });
  res.end(body);
};

async function readAttempts() {
  await mkdir(dataDir, { recursive: true });
  const files = (await readdir(dataDir)).filter((f) => f.endsWith('.json'));
  const attempts = await Promise.all(
    files.map(async (f) => {
      try {
        const { questions, ...summary } = JSON.parse(await readFile(join(dataDir, f), 'utf8'));
        return summary;
      } catch {
        console.warn(`Skipping unreadable file data/${f}`);
        return null;
      }
    }),
  );
  return attempts.filter(Boolean).sort((a, b) => b.finishedAt - a.finishedAt);
}

async function readBody(req) {
  let text = '';
  for await (const chunk of req) {
    text += chunk;
    if (text.length > 2e6) throw new Error('Request too large');
  }
  return JSON.parse(text);
}

async function handle(req, res) {
  // Only answer requests addressed to this machine.
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host ?? '')) return send(res, 403, '{}');
  const { pathname } = new URL(req.url, 'http://localhost');

  if (pathname === '/api/attempts' && req.method === 'GET') return send(res, 200, JSON.stringify(await readAttempts()));
  if (pathname === '/api/attempts' && req.method === 'POST') {
    if (!req.headers['content-type']?.startsWith('application/json')) return send(res, 415, '{}');
    const attempt = await readBody(req);
    if (!/^[\w-]+$/.test(attempt.id ?? '')) return send(res, 400, '{}');
    await mkdir(dataDir, { recursive: true });
    await writeFile(join(dataDir, `${attempt.id}.json`), JSON.stringify(attempt));
    return send(res, 201, '{}');
  }
  const one = pathname.match(/^\/api\/attempts\/([\w-]+)$/);
  if (one && req.method === 'GET') return send(res, 200, await readFile(join(dataDir, `${one[1]}.json`)));

  const file = resolve(publicDir, `.${pathname === '/' ? '/index.html' : decodeURIComponent(pathname)}`);
  if (!file.startsWith(publicDir + sep)) return send(res, 403, '{}');
  return send(res, 200, await readFile(file), TYPES[extname(file)] ?? 'application/octet-stream');
}

createServer((req, res) => {
  handle(req, res).catch((error) => {
    const missing = error.code === 'ENOENT';
    if (!missing) console.error(error);
    send(res, missing ? 404 : 500, '{}');
  });
}).listen(port, '127.0.0.1', () => console.log(`dMAT practice running at http://localhost:${port}`));
