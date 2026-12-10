// Language: English by default, French on request. The choice comes from ?lang= (so a link can
// carry it), else the visitor's last choice. Switching languages reloads the page, so every
// section simply renders once, in the chosen language, with no re-render plumbing.
import { UI } from './i18n/ui.js';

export const LANGS = ['en', 'fr'];
const STORE_KEY = 'kora-lang';

/** @param {{ search?: string, stored?: string }} source @returns {'en'|'fr'} */
export function pickLang({ search = '', stored = '' } = {}) {
  const fromUrl = new URLSearchParams(search).get('lang');
  if (LANGS.includes(fromUrl)) return fromUrl;
  return LANGS.includes(stored) ? stored : 'en';
}

const readStored = () => {
  try { return localStorage.getItem(STORE_KEY) ?? ''; } catch { return ''; }
};
const remember = (lang) => {
  try { localStorage.setItem(STORE_KEY, lang); } catch { /* private mode: the URL still carries the choice */ }
};

const inBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';
export const LANG = inBrowser ? pickLang({ search: window.location.search, stored: readStored() }) : 'en';
export const LOCALE = LANG === 'fr' ? 'fr-FR' : 'en-GB';

/** A t(key, vars) for one language: falls back to English, then to the key itself. */
export function createTranslator(dicts, lang) {
  return (key, vars = {}) => {
    const s = dicts[lang]?.[key] ?? dicts.en?.[key];
    if (s === undefined) return key;
    return s.replace(/\{(\w+)\}/g, (_, name) => (name in vars ? String(vars[name]) : `{${name}}`));
  };
}
export const t = createTranslator(UI, LANG);

/** New objects with overrides merged in, matched by id (or by index with keyOf = (_, i) => i). */
export function localize(list, overrides = {}, keyOf = (item) => item.id) {
  return list.map((item, i) => ({ ...item, ...(overrides?.[keyOf(item, i)] ?? {}) }));
}

/** Weekday name for getUTCDay() index 0–6 in the page language ("Fri" / "ven."). */
export function weekdayName(index, style = 'short') {
  const sunday = Date.UTC(2023, 0, 1); // 1 January 2023 was a Sunday
  return new Date(sunday + index * 86_400_000).toLocaleDateString(LOCALE, { weekday: style, timeZone: 'UTC' });
}

/**
 * Translate the static page: [data-i18n] sets text, [data-i18n-attr="aria-label:key;placeholder:key"]
 * sets attributes. English is the markup itself, so only other languages are applied, and a
 * missing translation leaves the English in place.
 */
export function applyStaticText(root = document) {
  document.documentElement.lang = LANG;
  if (LANG === 'en') return;
  const dict = UI[LANG];
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    const s = dict[el.dataset.i18n];
    if (s) el.textContent = s;
  });
  root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(';').forEach((pair) => {
      const [attr, key] = pair.split(':').map((p) => p.trim());
      if (dict[key]) el.setAttribute(attr, dict[key]);
    });
  });
  if (dict['meta.title']) document.title = dict['meta.title'];
}

/** The EN · FR links: mark the current one and remember a choice before the page reloads. */
export function initLangSwitch() {
  remember(LANG);
  document.querySelectorAll('[data-lang]').forEach((a) => {
    a.setAttribute('aria-current', String(a.dataset.lang === LANG));
    a.addEventListener('click', () => remember(a.dataset.lang));
  });
}
