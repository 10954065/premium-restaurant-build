// Menu book: a stack of leaves that turn as you scroll, drag a page, click it or press the arrow keys.
// Each leaf is drawn as two halves so the outer half can run ahead and the paper bends as it turns.
// The book measures the space it has: a spread on wide screens, one page on phones, and each dish
// page eases its type down (then drops the descriptions) rather than ever cutting a line off.
// Flat leaves get no 3D depth so the text stays sharp, and only the top leaf of each pile is drawn.
import { $, h, pageTop, frameLoopWhileVisible, onLayoutChange } from '../dom.js';
import { MENU_CHAPTERS } from '../data.js';
import { t } from '../i18n.js';
import { clamp, progressWithin, prefersReducedMotion } from '../lib/motion.js';
import { bookLayout, leafTurn, curl, shade, foreEdge, isMidTurn, dragTurns, releaseTarget } from '../lib/book-geometry.js';
import { coverPage, listPage, photoPage, endPage } from './book-pages.js';

const SCREENS_PER_PAGE = 0.8;
const FOLLOW = 0.09;
const DRAG_FOLLOW = 0.32;
const BOARD = 10; // px the cover boards reach past the pages (book.css: --board)
const RIBBON_TAIL = 34; // px the silk ribbon hangs below the book
const SHADE_MAX = 0.42;
const CAST_MAX = 0.5;
const EDGE_PX = 1.5; // fore-edge thickness per leaf in a pile
const SETTLE_MS = 220;
const CLICK_SLOP = 6;
const SINGLE_BACK_ZONE = 0.3; // on one page, a tap on the left third goes back
const COVER_LANDS = 0.72; // the left board shows only as the cover comes down onto it
const COVER_LANDING = 0.16;
const FIT_STEPS = 7;
const FIT_FLOOR = 0.8; // smallest type scale before the descriptions give way
const FIT_FLOOR_COMPACT = 0.6;

/** A leaf: the front and back pages, each drawn once per half. The second copy is decorative. */
function makeLeaf(front, back) {
  front.classList.add('page--recto');
  back.classList.add('page--verso');
  const twins = [front, back].map((page) => page.cloneNode(true));
  twins.forEach((twin) => twin.querySelectorAll('img').forEach((img) => {
    img.addEventListener('error', () => img.parentElement.classList.add('img-missing'), { once: true });
  }));
  const face = (side, page) => h('div', { class: `face face--${side}` }, [page]);
  const el = h('div', { class: 'leaf is-flat' }, [
    h('div', { class: 'seg seg--in' }, [face('front', front), face('back', back)]),
    h('div', { class: 'seg seg--out', 'aria-hidden': 'true' }, [face('front', twins[0]), face('back', twins[1])]),
  ]);
  return { el, pairs: [[front, twins[0]], [back, twins[1]]] };
}

/** Shrink a dish page's type just enough to fit; past the floor, hide descriptions and try again. */
function fitPage([page, twin]) {
  const apply = (scale, compact) => [page, twin].forEach((el) => {
    el.style.setProperty('--fit', scale.toFixed(3));
    el.classList.toggle('is-compact', compact);
  });
  const fits = () => page.scrollHeight <= page.clientHeight + 1;
  for (const [compact, floor] of [[false, FIT_FLOOR], [true, FIT_FLOOR_COMPACT]]) {
    apply(1, compact);
    if (fits()) return;
    apply(floor, compact);
    if (!fits()) continue;
    let lo = floor;
    let hi = 1;
    for (let k = 0; k < FIT_STEPS; k++) {
      const mid = (lo + hi) / 2;
      apply(mid, compact);
      if (fits()) lo = mid;
      else hi = mid;
    }
    apply(lo, compact);
    return;
  }
}

/** A paper leaf curls as it turns; the cover is a board, so it swings rigid. */
function styleTurning(el, turn, rigid) {
  const { inner, outer: curled } = curl(turn);
  const outer = rigid ? inner : curled;
  const dark = (deg) => (shade(deg) * SHADE_MAX).toFixed(3);
  el.style.setProperty('--t', turn.toFixed(4));
  el.style.setProperty('--lift', Math.sin(Math.PI * turn).toFixed(3));
  el.style.setProperty('--bend', `${(outer - inner).toFixed(2)}deg`);
  el.style.setProperty('--s-spine', dark(inner));
  el.style.setProperty('--s-joint', dark((inner + outer) / 2));
  el.style.setProperty('--s-edge', dark(outer));
}

function styleFlat(el, turn) {
  el.style.setProperty('--t', String(turn));
  ['--lift', '--s-spine', '--s-joint', '--s-edge'].forEach((name) => el.style.setProperty(name, '0'));
  el.style.setProperty('--bend', '0deg');
}

/** The boards, fore-edges, ribbon and shadows that make the stack of leaves read as a book. */
function dressBook(inner) {
  const cast = h('div', { class: 'book__cast' });
  inner.prepend(
    h('div', { class: 'book__base' }),
    h('div', { class: 'book__board book__board--left' }),
    h('div', { class: 'book__board book__board--right' }),
    h('div', { class: 'book__edges book__edges--left' }),
    h('div', { class: 'book__edges book__edges--right' }),
  );
  inner.append(cast, h('span', { class: 'book__ribbon' }));
  return cast;
}

export function initBook() {
  const section = $('[data-book]');
  const stage = $('[data-book-stage]');
  const book = $('[data-book-object]');
  const inner = $('[data-book-inner]');
  const prevBtn = $('[data-book-prev]');
  const nextBtn = $('[data-book-next]');
  const turns = MENU_CHAPTERS.length;
  const reduced = prefersReducedMotion();

  const leaves = Array.from({ length: turns + 1 }, (_, i) => makeLeaf(
    i === 0 ? coverPage() : listPage(MENU_CHAPTERS[i - 1], i * 2),
    i < turns ? photoPage(MENU_CHAPTERS[i]) : endPage(),
  ));
  inner.append(...leaves.map((leaf) => leaf.el));
  const cast = dressBook(inner);
  const dishPages = leaves.flatMap((leaf) => leaf.pairs).filter(([page]) => page.classList.contains('page--list'));

  const m = { top: 0, range: 1 };
  let layout = { spread: true, pageW: 400, pageH: 552 };
  let fittedFor = '';
  let p = 0;
  let drawnP = -1;
  let here = -1;
  let drag = null;
  const flatAt = leaves.map(() => null);

  const measure = (force = false) => {
    layout = bookLayout(stage.clientWidth - BOARD * 2, stage.clientHeight - BOARD * 2 - RIBBON_TAIL);
    book.classList.toggle('is-spread', layout.spread);
    book.classList.toggle('is-single', !layout.spread);
    book.style.setProperty('--pw', `${layout.pageW}px`);
    book.style.setProperty('--ph', `${layout.pageH}px`);
    const key = `${layout.pageW}x${layout.pageH}:${layout.spread}`;
    if (force || key !== fittedFor) {
      fittedFor = key;
      dishPages.forEach(fitPage);
    }
    section.style.height = `${window.innerHeight * (1 + turns * SCREENS_PER_PAGE)}px`;
    m.top = pageTop(section);
    m.range = section.offsetHeight - window.innerHeight;
    drawnP = -1;
  };

  const targetTurns = () => progressWithin(window.scrollY, m.top, m.range) * turns;
  const scrollToTurns = (k, behavior) => window.scrollTo({ top: Math.round(m.top + (k / turns) * m.range), behavior });
  const goTo = (k) => scrollToTurns(clamp(k, 0, turns), reduced ? 'instant' : 'smooth');
  const step = (dir) => goTo(Math.round(targetTurns()) + dir);

  const chips = [t('book.cover'), ...MENU_CHAPTERS.map((c) => c.title)].map((label, k) => h('button', {
    class: 'chip', type: 'button', text: label, 'aria-label': t('book.turnTo', { label }), onclick: () => goTo(k),
  }));
  $('[data-book-chips]').append(...chips);
  prevBtn.addEventListener('click', () => step(-1));
  nextBtn.addEventListener('click', () => step(1));

  const castShadow = (turn) => {
    if (turn < 0) {
      cast.style.setProperty('--cast', '0');
      return;
    }
    const edge = foreEdge(turn); // page widths from the spine
    const x = 0.5 + edge * 0.5; // as a share of the spread
    const right = edge >= 0;
    cast.style.setProperty('--cast', (CAST_MAX * Math.sin(Math.PI * turn)).toFixed(3));
    cast.style.setProperty('--cast-dir', right ? '90deg' : '270deg');
    cast.style.setProperty('--cast-x', `${((right ? x : 1 - x) * 100).toFixed(2)}%`);
  };

  const showPlace = (k) => {
    if (k === here) return;
    here = k;
    chips.forEach((c, i) => (i === k ? c.setAttribute('aria-current', 'true') : c.removeAttribute('aria-current')));
    prevBtn.disabled = k === 0;
    nextBtn.disabled = k === turns;
    const tabs = chips[k].parentElement; // on phones the tabs scroll: keep the current one in view
    if (tabs.scrollWidth > tabs.clientWidth) {
      const left = chips[k].offsetLeft - (tabs.clientWidth - chips[k].offsetWidth) / 2;
      tabs.scrollTo({ left, behavior: reduced ? 'instant' : 'smooth' });
    }
  };

  const draw = () => {
    const target = targetTurns();
    const follow = drag?.moved ? DRAG_FOLLOW : FOLLOW;
    p = reduced || Math.abs(target - p) < 0.0005 ? target : p + (target - p) * follow;
    if (p === drawnP) return;
    drawnP = p;

    const ts = leaves.map((_, i) => leafTurn(p, i, turns, { snap: reduced }));
    const topRight = ts.findIndex((v) => v === 0);
    const topLeft = ts.findLastIndex((v) => v === 1);
    let turning = -1;
    leaves.forEach(({ el }, i) => {
      const turn = ts[i];
      const moving = turn > 0 && turn < 1;
      if (moving) {
        turning = turn;
        flatAt[i] = null;
        styleTurning(el, turn, i === 0);
      } else if (flatAt[i] !== turn) {
        flatAt[i] = turn;
        styleFlat(el, turn);
      }
      el.classList.toggle('is-flat', !moving);
      el.classList.toggle('is-buried', !moving && i !== topRight && i !== topLeft);
      el.style.zIndex = String(moving ? 100 : turn === 1 ? i + 1 : turns * 2 - i);
    });
    castShadow(turning);

    // The closed cover sits centred; once open, the spread is centred. Whole pixels keep text crisp.
    const open = clamp(p, 0, 1);
    inner.style.setProperty('--open', open.toFixed(3));
    inner.style.setProperty('--landed', clamp((p - COVER_LANDS) / COVER_LANDING, 0, 1).toFixed(3));
    inner.style.setProperty('--shift', layout.spread ? `${Math.round(-0.5 * layout.pageW * (1 - open))}px` : '0px');
    inner.style.setProperty('--edge-r', `${Math.max(0, ts.filter((v) => v === 0).length - 1) * EDGE_PX}px`);
    inner.style.setProperty('--edge-l', `${Math.max(0, ts.filter((v) => v === 1).length - 1) * EDGE_PX}px`);
    book.classList.toggle('is-open', p >= 0.5);
    showPlace(clamp(Math.round(p), 0, turns));
  };

  // Drag a page to turn it; a tap turns one page, back on the left, onward on the right.
  const tapTurn = (clientX) => {
    const box = book.getBoundingClientRect();
    const x = (clientX - box.left) / box.width;
    const at = Math.round(targetTurns());
    const back = layout.spread ? at > 0 && x < 0.5 : x < SINGLE_BACK_ZONE;
    goTo(at + (back ? -1 : 1));
  };
  book.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, start: targetTurns(), moved: false };
  });
  book.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(dx) < CLICK_SLOP) return;
      drag.moved = true;
      book.setPointerCapture(e.pointerId);
      book.classList.add('is-dragging');
    }
    scrollToTurns(dragTurns(drag.start, dx, layout.pageW, turns), 'instant');
  });
  const endDrag = (e, cancelled) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { moved, start } = drag;
    drag = null;
    book.classList.remove('is-dragging');
    if (cancelled) return;
    if (moved) goTo(releaseTarget(start, targetTurns(), turns));
    else tapTurn(e.clientX);
  };
  book.addEventListener('pointerup', (e) => endDrag(e, false));
  book.addEventListener('pointercancel', (e) => endDrag(e, true));

  book.addEventListener('keydown', (e) => {
    const at = Math.round(targetTurns());
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: turns }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    goTo(to);
  });

  // A page never stays standing half-turned: when scrolling stops mid-turn, finish the turn.
  let settleTimer = 0;
  const settle = () => {
    if (drag) return;
    const y = window.scrollY;
    if (y <= m.top || y >= m.top + m.range) return;
    const target = targetTurns();
    if (isMidTurn(target)) goTo(Math.round(target));
  };
  window.addEventListener('scroll', () => {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(settle, SETTLE_MS);
  }, { passive: true });

  measure();
  onLayoutChange(() => measure());
  if ('ResizeObserver' in window) {
    let queued = false;
    new ResizeObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; measure(); });
    }).observe(stage);
  }
  document.fonts?.ready.then(() => measure(true)).catch(() => { /* system fonts: already fitted */ });
  draw();
  frameLoopWhileVisible(section, draw);
}
