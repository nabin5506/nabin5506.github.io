/**
 * Local development server (no dependencies).
 * - Serves index.html at http://localhost:8787/
 * - Runs the real Vercel Edge handler at /api/chat
 * - Loads secrets from .env.local
 *
 * Run: npm run dev
 */
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/* Tiny .env.local loader (KEY=value, # comments) */
try {
  const raw = await readFile(path.join(root, '.env.local'), 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq < 1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
} catch {
  console.log('• No .env.local found — using existing environment variables.');
}

const { default: chatHandler } = await import('../api/chat.js');
const PORT = Number(process.env.PORT || 8787);
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' };

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === '/api/chat') {
    try {
      let body;
      if (!['GET', 'HEAD'].includes(req.method)) {
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        body = Buffer.concat(chunks);
      }
      const request = new Request(url, {
        method: req.method,
        headers: req.headers,
        body: body && body.length ? body : undefined
      });
      const response = await chatHandler(request);
      res.writeHead(response.status, Object.fromEntries(response.headers));
      if (response.body) {
        Readable.fromWeb(response.body).pipe(res);
      } else {
        res.end(await response.text());
      }
    } catch (err) {
      console.error(err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Local dev server error.' }));
    }
    return;
  }

  let file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  const safe = path.normalize(file).replace(/^(\.\.[/\\])+/, '');
  const full = path.join(root, safe);
  if (!full.startsWith(root)) { res.writeHead(403); res.end('Forbidden'); return; }

  try {
    const stat = await readFile(full).then(() => true).catch(() => false);
    if (!stat) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    createReadStream(full).pipe(res);
  } catch {
    res.writeHead(404); res.end('Not found');
  }
});

server.listen(PORT, () => {
  console.log(`\n  Portfolio:  http://localhost:${PORT}/`);
  console.log(`  Chat API:   http://localhost:${PORT}/api/chat`);
  console.log(`  Model:      ${process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite-preview'}`);
  console.log(`  API key:    ${process.env.GEMINI_API_KEY ? 'loaded ✓' : 'MISSING ✗ (add it to .env.local)'}\n`);
});
