// Download the chosen Wikimedia Commons photos, crop and colour-grade them into one consistent set,
// save web-ready WebP files, and write the photo credits the licences require.
//
//   node scripts/fetch-photos.mjs              # every missing image
//   node scripts/fetch-photos.mjs dishes       # only paths containing "dishes"
//   node scripts/fetch-photos.mjs --force      # redo files that already exist
//
// Needs ffmpeg on PATH. Choices (file, crop, focus) live in scripts/photo-sources.mjs.
import { mkdir, writeFile, rm, access, rename } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { tmpdir } from 'node:os';
import { PHOTOS } from './photo-sources.mjs';

const run = promisify(execFile);
const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const API = 'https://commons.wikimedia.org/w/api.php';
const UA = 'KoraDemoSite/1.0 (restaurant demo site; photo download script)';
const SOURCE_WIDTH = 2000;
const REQUEST_GAP_MS = 1200;
const MAX_ATTEMPTS = 6;
const TITLES_PER_QUERY = 20;

// Output sizes per kind: [width, height, file suffix].
const OUTPUTS = {
  dish: [[1024, 1024, ''], [384, 384, '-sm']],
  portrait: [[1000, 1500, '']],
  landscape: [[1600, 1067, '']],
};

// One shared grade so photos from different cameras sit together as a set.
const GRADE = {
  dish: 'eq=contrast=1.07:saturation=1.14:brightness=0.01:gamma=0.98,colorbalance=rm=0.03:bm=-0.03,unsharp=5:5:0.5',
  portrait: 'eq=contrast=1.05:saturation=1.06:brightness=-0.03,colorbalance=rs=0.02:rm=0.03:bh=-0.04,vignette=PI/5',
  landscape: 'eq=contrast=1.05:saturation=1.06:brightness=-0.03,colorbalance=rs=0.02:rm=0.03:bh=-0.04,vignette=PI/5',
};

const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });
const exists = (p) => access(p).then(() => true, () => false);
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
// Commons metadata is HTML: drop tags, then decode entities last (the result is only ever used as text).
const strip = (html = '') => html
  .replace(/<[^>]+>/g, '')
  .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1)));
    return ENTITIES[e.toLowerCase()] ?? m;
  })
  .replace(/\s+/g, ' ')
  .trim();
const https = (url = '') => url.replace(/^http:\/\//, 'https://'); // Commons still lists some licences as http

async function politeFetch(url) {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    await sleep(REQUEST_GAP_MS);
    let res;
    try {
      res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(60_000) });
    } catch (error) { // timeouts and dropped connections are worth another try
      if (attempt === MAX_ATTEMPTS) throw error;
      process.stdout.write(`  network error (${error.name}), retrying\n`);
      continue;
    }
    if (res.status !== 429 && res.status < 500) return res;
    const wait = Number(res.headers.get('retry-after')) || 15 * attempt;
    process.stdout.write(`  server busy (${res.status}), waiting ${wait}s\n`);
    await sleep(wait * 1000);
  }
  throw new Error(`gave up after ${MAX_ATTEMPTS} attempts: ${url}`);
}

/** Look up download URL, size and licence for many Commons files in few requests. */
async function lookup(titles) {
  const info = new Map();
  for (let i = 0; i < titles.length; i += TITLES_PER_QUERY) {
    const url = new URL(API);
    Object.entries({
      action: 'query', format: 'json', titles: titles.slice(i, i + TITLES_PER_QUERY).join('|'),
      prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: String(SOURCE_WIDTH), redirects: '1',
    }).forEach(([k, v]) => url.searchParams.set(k, v));
    const res = await politeFetch(url);
    if (!res.ok) throw new Error(`Commons lookup failed: HTTP ${res.status}`);
    const body = await res.json();
    // Map the page title Commons returns back to the name we asked for (it normalises and follows moves).
    const asked = new Map();
    (body.query?.normalized ?? []).forEach((n) => asked.set(n.to, n.from));
    (body.query?.redirects ?? []).forEach((r) => asked.set(r.to, asked.get(r.from) ?? r.from));
    Object.values(body.query?.pages ?? {}).forEach((p) => {
      const ii = p.imageinfo?.[0];
      if (!ii) return;
      const md = ii.extmetadata ?? {};
      info.set(asked.get(p.title) ?? p.title, {
        src: ii.thumburl || ii.url,
        page: ii.descriptionurl,
        author: strip(md.Artist?.value) || 'Unknown',
        license: md.LicenseShortName?.value || 'See source',
        licenseUrl: https(md.LicenseUrl?.value || ii.descriptionurl),
      });
    });
  }
  return info;
}

/** ffmpeg crop expression: a box of the output's aspect ratio around focus (x, y), `zoom` of the largest fit. */
function cropFilter({ x = 0.5, y = 0.5, zoom = 1 }, width, height) {
  const r = (width / height).toFixed(5);
  const w = `min(iw\\,ih*${r})*${zoom}`;
  const h = `min(iw\\,ih*${r})*${zoom}/${r}`;
  return `crop=w='${w}':h='${h}':x='max(0\\,min(iw-ow\\,iw*${x}-ow/2))':y='max(0\\,min(ih-oh\\,ih*${y}-oh/2))'`;
}

const outputFile = (item, suffix) => join(ROOT, item.path.replace(/\.webp$/, `${suffix}.webp`));

async function processPhoto(item, source) {
  const res = await politeFetch(source.src);
  if (!res.ok) throw new Error(`download failed: HTTP ${res.status}`);
  const raw = join(tmpdir(), `kora-${process.pid}-${Math.random().toString(36).slice(2)}`);
  await writeFile(raw, Buffer.from(await res.arrayBuffer()));
  try {
    await mkdir(dirname(join(ROOT, item.path)), { recursive: true });
    for (const [width, height, suffix] of OUTPUTS[item.kind]) {
      const file = outputFile(item, suffix);
      const partial = `${file}.partial.webp`;
      const filters = [cropFilter(item.crop ?? {}, width, height), `scale=${width}:${height}:flags=lanczos`, GRADE[item.kind]].join(',');
      try {
        await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-vf', filters, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '82', partial]);
        await rename(partial, file);
      } finally {
        await rm(partial, { force: true });
      }
    }
  } finally {
    await rm(raw, { force: true });
  }
}

/** Credit every photo that is actually on disk, so the footer never lists an image the site lacks. */
async function writeCredits(info) {
  const onDisk = await Promise.all(PHOTOS.map((item) => exists(outputFile(item, ''))));
  const credits = PHOTOS.map((item, i) => {
    const s = info.get(item.file);
    return onDisk[i] && s && { image: item.path, title: item.file.replace(/^File:/, '').replace(/\.[a-z]+$/i, ''), author: s.author, license: s.license, licenseUrl: s.licenseUrl, source: s.page };
  }).filter(Boolean);
  const body = [
    '// Generated by scripts/fetch-photos.mjs. Do not edit by hand.',
    '// Photos from Wikimedia Commons, cropped and colour-graded for this site.',
    `export const PHOTO_CREDITS = Object.freeze(${JSON.stringify(credits, null, 2)});`,
    '',
  ].join('\n');
  await writeFile(join(ROOT, 'js', 'photo-credits.js'), body);
}

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes('--force');
  const filter = args.find((a) => !a.startsWith('--'));
  const wanted = PHOTOS.filter((p) => !filter || p.path.includes(filter));
  await run('ffmpeg', ['-version']).catch(() => {
    throw new Error('ffmpeg was not found on PATH. Install it (https://ffmpeg.org) and run again.');
  });

  const info = await lookup([...new Set(PHOTOS.map((p) => p.file))]);
  const failures = [];
  for (const item of wanted) {
    const source = info.get(item.file);
    if (!source) { failures.push(`${item.path}: ${item.file} not found on Commons`); continue; }
    const present = await Promise.all(OUTPUTS[item.kind].map(([, , suffix]) => exists(outputFile(item, suffix))));
    if (!force && !present.includes(false)) continue;
    try {
      await processPhoto(item, source);
      process.stdout.write(`✓ ${item.path}\n`);
    } catch (error) {
      failures.push(`${item.path}: ${error.message}`);
    }
  }
  await writeCredits(info);
  if (failures.length) {
    process.stderr.write(`\n${failures.length} failed:\n${failures.join('\n')}\n`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
