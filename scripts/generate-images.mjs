// Generate the site's images through Vercel AI Gateway and save them as web-ready WebP.
//
//   AI_GATEWAY_API_KEY=... node scripts/generate-images.mjs            # all missing images
//   AI_GATEWAY_API_KEY=... node scripts/generate-images.mjs dishes     # only paths containing "dishes"
//   node scripts/generate-images.mjs --dry-run                         # list what would be made
//
// Resumable: images that already exist are skipped. Needs ffmpeg on PATH for WebP conversion.
// Dishes also get a "-sm" version (first paint), swapped for the large one after it decodes.
import { mkdir, writeFile, rm, access, rename } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { tmpdir } from 'node:os';
import { IMAGES } from './image-manifest.mjs';

const run = promisify(execFile);
const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const ENDPOINT = 'https://ai-gateway.vercel.sh/v1/images/generations';
const MODEL = process.env.IMAGE_MODEL || 'openai/gpt-image-2';
const QUALITY = process.env.IMAGE_QUALITY || 'medium';
const CONCURRENCY = 3;
const MAX_ATTEMPTS = 3;
const REQUEST_TIMEOUT_MS = 180_000;
const SIZES = { dish: [[1024, 'webp'], [384, '-sm.webp']], photo: [[1600, 'webp']] };

const exists = (p) => access(p).then(() => true, () => false);
const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });

/** Every output file for an item (dishes also have a "-sm" version). */
const outputsFor = (item) => SIZES[item.kind].map(([width, suffix]) => {
  const base = join(ROOT, item.path);
  return { width, file: suffix === 'webp' ? base : base.replace(/\.webp$/, suffix) };
});

class HttpError extends Error {
  constructor(status, body) {
    super(`HTTP ${status}: ${body.slice(0, 300)}`);
    this.retryable = status === 429 || status >= 500;
  }
}

async function fetchImageOnce(item, apiKey) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: MODEL, prompt: item.prompt, n: 1, size: item.size, quality: QUALITY, response_format: 'b64_json' }),
  });
  if (!res.ok) throw new HttpError(res.status, await res.text());
  const first = (await res.json()).data?.[0];
  if (first?.b64_json) return Buffer.from(first.b64_json, 'base64');
  if (first?.url) {
    const img = await fetch(first.url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
    return Buffer.from(await img.arrayBuffer());
  }
  throw new Error('Response had no image data');
}

async function requestImage(item, apiKey) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await fetchImageOnce(item, apiKey);
    } catch (error) {
      // Retry rate limits, server errors, timeouts and network drops; give up on 4xx.
      const retryable = error instanceof HttpError ? error.retryable : true;
      if (!retryable || attempt >= MAX_ATTEMPTS) throw error;
      await sleep(2000 * attempt);
    }
  }
}

async function toWebp(raw, item) {
  const tmp = join(tmpdir(), `kora-${process.pid}-${Math.random().toString(36).slice(2)}.png`);
  await writeFile(tmp, raw);
  try {
    await mkdir(dirname(join(ROOT, item.path)), { recursive: true });
    for (const { width, file } of outputsFor(item)) {
      // Encode to a temp name, then rename: an interrupted run never leaves a half-written "existing" file.
      const partial = `${file}.partial.webp`;
      await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-vf', `scale='min(${width},iw)':-2`, '-c:v', 'libwebp', '-quality', '80', partial]);
      await rename(partial, file);
    }
  } finally {
    await rm(tmp, { force: true });
  }
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const filter = args.find((a) => !a.startsWith('--'));
  const wanted = IMAGES.filter((i) => !filter || i.path.includes(filter));
  const todo = [];
  for (const item of wanted) {
    const present = await Promise.all(outputsFor(item).map((o) => exists(o.file)));
    if (present.includes(false)) todo.push(item);
  }

  process.stdout.write(`${todo.length} of ${wanted.length} images to generate with ${MODEL} (${QUALITY}).\n`);
  if (dryRun) { todo.forEach((i) => process.stdout.write(`  ${i.path}  ${i.size}\n`)); return; }
  if (!todo.length) return;

  const apiKey = process.env.AI_GATEWAY_API_KEY;
  if (!apiKey) throw new Error('Set AI_GATEWAY_API_KEY (Vercel dashboard → AI Gateway → API keys).');

  const failures = [];
  let next = 0;
  const worker = async () => {
    while (next < todo.length) {
      const item = todo[next];
      next += 1;
      try {
        await toWebp(await requestImage(item, apiKey), item);
        process.stdout.write(`✓ ${item.path}\n`);
      } catch (error) {
        failures.push(item.path);
        process.stderr.write(`✗ ${item.path}: ${error.message}\n`);
      }
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  if (failures.length) {
    process.stderr.write(`\n${failures.length} failed. Run the script again to retry just those.\n`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
