// Menu book: a stack of leaves that turn with scroll. Leaf i has a front (right page) and a back
// (left page). Flat leaves get exactly zero 3D depth so the text stays pixel-sharp, and only the
// top leaf of each pile is drawn.
import { $, h, picture, pageTop, frameLoopWhileVisible, onLayoutChange } from '../dom.js';
import { MENU_CHAPTERS, DISHES, COCKTAILS, BRAND } from '../data.js';
import { t } from '../i18n.js';
import { formatCedi } from '../lib/money.js';
import { clamp, easeInOutCubic, progressWithin, prefersReducedMotion } from '../lib/motion.js';

const SCREENS_PER_PAGE = 0.8;
const FOLLOW = 0.09;
const TURN_START = 0.1;
const TURN_SPAN = 0.8;

function menuLine({ name, native, price, desc, veg }, showMark) {
  return h('div', { class: 'menu-line' }, [
    h('p', { class: 'menu-line__top' }, [
      showMark && h('span', { class: `mark ${veg ? 'mark--veg' : 'mark--meat'}`, title: veg ? 'Vegetarian' : 'Contains meat or fish' }),
      h('span', {}, [name, native && native !== name ? h('span', { class: 'menu-line__native', text: ` · ${native}` }) : null]),
      h('span', { class: 'menu-line__price', text: formatCedi(price) }),
    ]),
    h('p', { class: 'menu-line__desc', text: desc }),
  ]);
}

function listPage(chapter, pageNum) {
  const isBar = chapter.id === 'bar';
  const items = isBar
    ? COCKTAILS.map((c) => ({ name: c.name, price: c.price, desc: c.notes }))
    : DISHES.filter((d) => d.cuisine === chapter.id);
  return h('div', { class: 'face page' }, [
    h('div', { class: 'page__banner' }, [picture(chapter.img, { alt: '', label: chapter.title, cls: 'media' })]),
    h('div', { class: 'page__head' }, [
      h('span', { class: 'page__title', text: chapter.title }),
      h('span', { class: 'page__native', text: chapter.native }),
    ]),
    ...items.map((item) => menuLine(item, !isBar)),
    h('p', { class: 'page__foot' }, [h('span', { text: BRAND.name }), h('span', { text: String(pageNum) })]),
  ]);
}

function photoPage(chapter) {
  return h('div', { class: 'face face--back photo-page', 'data-label': chapter.title }, [
    h('img', { src: chapter.img, alt: '', loading: 'lazy', decoding: 'async', onerror: (e) => e.target.parentElement.classList.add('img-missing') }),
    h('div', { class: 'photo-page__label' }, [
      h('p', { class: 'photo-page__title', text: chapter.title }),
      h('p', { class: 'photo-page__line', text: chapter.line }),
    ]),
  ]);
}

const cover = () => h('div', { class: 'face cover' }, [
  h('span', { class: 'cover__emblem' }),
  h('p', { class: 'cover__name', text: BRAND.name }),
  h('p', { class: 'cover__sub', text: `${BRAND.tagline} · Accra` }),
]);
const endPage = () => h('div', { class: 'face face--back end-page', text: t('book.end') });

function buildLeaves(inner) {
  const n = MENU_CHAPTERS.length;
  const leaves = Array.from({ length: n + 1 }, (_, i) => {
    const front = i === 0 ? cover() : listPage(MENU_CHAPTERS[i - 1], i * 2);
    const back = i < n ? photoPage(MENU_CHAPTERS[i]) : endPage();
    if (i > 0) front.classList.add('face--front');
    const leaf = h('div', { class: 'leaf is-flat' }, [front, back]);
    inner.append(leaf);
    return leaf;
  });
  return leaves;
}

export function initBook() {
  const section = $('[data-book]');
  const inner = $('[data-book-inner]');
  const chipsEl = $('[data-book-chips]');
  const turns = MENU_CHAPTERS.length;
  const leaves = buildLeaves(inner);

  const m = { top: 0, range: 1, innerWidth: 0 };
  const measure = () => {
    section.style.height = `${window.innerHeight * (1 + turns * SCREENS_PER_PAGE)}px`;
    m.top = pageTop(section);
    m.range = section.offsetHeight - window.innerHeight;
    m.innerWidth = inner.offsetWidth; // cached: reading it per frame would force layout
    drawnP = -1;
  };

  let p = 0;
  let drawnP = -1;
  let chip = -1;
  measure();
  onLayoutChange(measure);

  const chipLabels = ['Cover', ...MENU_CHAPTERS.map((c) => c.title)];
  const chips = chipLabels.map((label, k) => h('button', {
    class: 'chip', type: 'button', text: label, 'aria-label': t('book.turnTo', { label }),
    onclick: () => window.scrollTo({ top: m.top + (k / turns) * m.range + 2, behavior: prefersReducedMotion() ? 'auto' : 'smooth' }),
  }));
  chipsEl.append(...chips);

  const draw = () => {
    const target = progressWithin(window.scrollY, m.top, m.range) * turns;
    p = Math.abs(target - p) < 0.001 ? target : p + (target - p) * FOLLOW;
    if (p === drawnP) return;
    drawnP = p;

    const ts = leaves.map((_, i) => (i >= turns ? 0 : easeInOutCubic(clamp((p - i - TURN_START) / TURN_SPAN, 0, 1))));
    const topRight = ts.findIndex((t) => t === 0);
    const topLeft = ts.findLastIndex((t) => t === 1);
    leaves.forEach((leaf, i) => {
      const t = ts[i];
      const moving = t > 0 && t < 1;
      leaf.style.setProperty('--t', t.toFixed(4));
      leaf.style.setProperty('--lift', moving ? Math.sin(Math.PI * t).toFixed(3) : '0');
      leaf.classList.toggle('is-flat', !moving);
      leaf.classList.toggle('is-buried', !moving && i !== topRight && i !== topLeft);
      leaf.style.zIndex = String(moving ? 100 : t === 1 ? i + 1 : turns * 2 - i);
    });

    // Closed cover sits centred; once open, the spread is centred. Whole pixels keep text crisp.
    const open = clamp(p, 0, 1);
    inner.style.setProperty('--shift', `${Math.round(-0.25 * m.innerWidth * (1 - open))}px`);

    const nextChip = clamp(Math.round(p), 0, turns);
    if (nextChip !== chip) {
      chip = nextChip;
      chips.forEach((c, k) => (k === chip ? c.setAttribute('aria-current', 'true') : c.removeAttribute('aria-current')));
    }
  };
  draw();
  frameLoopWhileVisible(section, draw);
}
