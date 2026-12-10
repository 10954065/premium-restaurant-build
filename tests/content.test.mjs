import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as data from '../js/data.js';
import { IMAGES } from '../scripts/image-manifest.mjs';
import { PHOTOS } from '../scripts/photo-sources.mjs';

const KIND_FOR_SIZE = { '1024x1024': 'dish', '1024x1536': 'portrait', '1536x1024': 'landscape' };

const collectImagePaths = (value, out = new Set()) => {
  if (typeof value === 'string' && value.startsWith('images/') && value.endsWith('.webp')) out.add(value);
  else if (Array.isArray(value)) value.forEach((v) => collectImagePaths(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => collectImagePaths(v, out));
  return out;
};

test('every image the site references has a generation prompt', () => {
  const manifest = new Set(IMAGES.flatMap((i) => (i.kind === 'dish' ? [i.path, i.path.replace(/\.webp$/, '-sm.webp')] : [i.path])));
  const missing = [...collectImagePaths(Object.values(data))].filter((p) => !manifest.has(p));
  assert.deepEqual(missing, []);
});

test('every image slot has exactly one real photo source of the right shape', () => {
  const sources = new Map(PHOTOS.map((p) => [p.path, p]));
  assert.equal(sources.size, PHOTOS.length, 'two photos fill the same slot');
  const problems = IMAGES.flatMap((slot) => {
    const photo = sources.get(slot.path);
    if (!photo) return [`${slot.path}: no photo source`];
    if (photo.kind !== KIND_FOR_SIZE[slot.size]) return [`${slot.path}: kind ${photo.kind} but slot is ${slot.size}`];
    return [];
  });
  assert.deepEqual(problems, []);
  assert.deepEqual(PHOTOS.filter((p) => !IMAGES.some((i) => i.path === p.path)).map((p) => p.path), [], 'photo for an unknown slot');
});

test('photo crops stay inside the original picture', () => {
  PHOTOS.forEach(({ path, file, crop = {} }) => {
    assert.match(file, /^File:.+\.(jpe?g|png)$/i, `${path}: not a Commons file name`);
    const { x = 0.5, y = 0.5, zoom = 1 } = crop;
    [x, y].forEach((v) => assert.ok(v >= 0 && v <= 1, `${path}: focus ${v} outside 0–1`));
    assert.ok(zoom > 0.2 && zoom <= 1, `${path}: zoom ${zoom} outside 0.2–1`);
  });
});

test('signature dishes and dish ids are all valid', () => {
  data.SIGNATURES.forEach((id) => assert.ok(data.DISHES_BY_ID[id], `unknown signature ${id}`));
  assert.equal(new Set(data.DISHES.map((d) => d.id)).size, data.DISHES.length, 'duplicate dish id');
  data.DISHES.forEach((d) => assert.ok(data.CUISINES[d.cuisine], `${d.id} has unknown cuisine`));
});

test('every menu chapter has dishes or drinks to list', () => {
  data.MENU_CHAPTERS.forEach((c) => {
    const count = c.id === 'bar' ? data.COCKTAILS.length : data.DISHES.filter((d) => d.cuisine === c.id).length;
    assert.ok(count > 0, `${c.id} chapter is empty`);
  });
});
