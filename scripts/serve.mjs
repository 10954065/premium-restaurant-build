// Zero-dependency static server for local preview: `npm run dev` then open http://localhost:5173
// (ES modules need http://, they don't load from file://).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, isAbsolute, join, normalize, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const PORT = Number(process.env.PORT) || 5173;
const HOST = process.env.HOST || '127.0.0.1'; // local only; set HOST=0.0.0.0 to test from a phone on your Wi-Fi
const PUBLIC = new Set(['index.html', 'css', 'js', 'images']); // never serve scripts/, tests/, dotfiles

/** Resolve a URL path to a file inside ROOT's public folders, or null. */
function publicFile(urlPath) {
  const file = normalize(join(ROOT, urlPath.endsWith('/') ? `${urlPath}index.html` : urlPath));
  const rel = relative(ROOT, file);
  if (!rel || rel.startsWith('..') || isAbsolute(rel)) return null;
  const parts = rel.split(sep);
  if (!PUBLIC.has(parts[0]) || parts.some((p) => p.startsWith('.'))) return null;
  return file;
}
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.ico': 'image/x-icon',
};

createServer(async (req, res) => {
  try {
    const file = publicFile(decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!file) { res.writeHead(404).end('Not found'); return; }
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(body);
  } catch (error) {
    res.writeHead(error.code === 'ENOENT' ? 404 : 500).end(error.code === 'ENOENT' ? 'Not found' : 'Server error');
  }
}).listen(PORT, HOST, () => process.stdout.write(`KORA demo on http://${HOST === '127.0.0.1' ? 'localhost' : HOST}:${PORT}\n`));
