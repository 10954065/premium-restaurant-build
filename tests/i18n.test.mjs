import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pickLang, createTranslator, localize } from '../js/i18n.js';
import { UI } from '../js/i18n/ui.js';
import { FR } from '../js/i18n/content-fr.js';
import * as data from '../js/data.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('pickLang prefers the URL, then the stored choice, then English', () => {
  assert.equal(pickLang({ search: '?lang=fr', stored: 'en' }), 'fr');
  assert.equal(pickLang({ search: '', stored: 'fr' }), 'fr');
  assert.equal(pickLang({ search: '?lang=de', stored: '' }), 'en'); // unknown languages are ignored
  assert.equal(pickLang({}), 'en');
});

test('translator falls back to English, then to the key, and fills {vars}', () => {
  const t = createTranslator({ en: { hi: 'Hello {name}', only: 'English only' }, fr: { hi: 'Bonjour {name}' } }, 'fr');
  assert.equal(t('hi', { name: 'Ama' }), 'Bonjour Ama');
  assert.equal(t('only'), 'English only');
  assert.equal(t('missing'), 'missing');
});

test('localize merges overrides into new objects without touching the originals', () => {
  const base = [{ id: 'a', name: 'A', price: 1 }, { id: 'b', name: 'B', price: 2 }];
  const out = localize(base, { a: { name: 'Â' } });
  assert.deepEqual(out, [{ id: 'a', name: 'Â', price: 1 }, { id: 'b', name: 'B', price: 2 }]);
  assert.equal(base[0].name, 'A');
  assert.deepEqual(localize(['x', 'y'].map((s) => ({ s })), [{ s: 'X' }], (_, i) => i).map((o) => o.s), ['X', 'y']);
});

test('every interface string has a French version', () => {
  const missing = Object.keys(UI.en).filter((k) => !UI.fr[k]);
  assert.deepEqual(missing, []);
});

test('every translatable piece of the page has a French version', () => {
  const keys = [
    ...[...html.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]),
    ...[...html.matchAll(/data-i18n-attr="([^"]+)"/g)].flatMap((m) => m[1].split(';').map((p) => p.split(':')[1].trim())),
  ];
  assert.ok(keys.length > 60, `expected the page to be tagged, found ${keys.length} keys`);
  assert.deepEqual(keys.filter((k) => !UI.fr[k]), []);
});

test('every dish tells its story and names a pairing, in both languages', () => {
  data.DISHES.forEach((d) => {
    assert.ok(d.story?.length > 20, `${d.id} story`);
    assert.ok(d.pairWith && d.pairNote, `${d.id} pairing`);
    const fr = FR.dishes[d.id];
    assert.ok(fr?.name && fr.desc && fr.story && fr.pairNote, `${d.id} French`);
  });
});

test('French content covers every list it overrides, item for item', () => {
  const byId = (list, map, label) => list.forEach((x) => assert.ok(map[x.id], `${label} ${x.id}`));
  byId(data.SPACES, FR.spaces, 'space');
  byId(data.ZONES, FR.zones, 'zone');
  byId(data.OCCASIONS, FR.occasions, 'occasion');
  byId(data.MENU_CHAPTERS, FR.chapters, 'chapter');
  byId(data.TASTING.courses, FR.tasting.courses, 'course');
  byId(data.GIFTS, FR.gifts, 'gift');
  Object.keys(data.CUISINES).forEach((k) => assert.ok(FR.cuisines[k], `cuisine ${k}`));
  [['cocktails', data.COCKTAILS], ['combos', data.COMBOS], ['offers', data.OFFERS], ['nights', data.NIGHTS]]
    .forEach(([key, list]) => assert.equal(FR[key].length, list.length, key));
  assert.equal(FR.ticker.length, data.TICKER.length);
  assert.equal(FR.houseNotes.length, data.HOUSE_NOTES.length);
});
