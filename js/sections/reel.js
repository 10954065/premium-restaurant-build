// Cocktail reel: the section is pinned and vertical scroll becomes sideways card movement.
// Cards tilt with scroll speed; a typed headline cycles verbs; a jelly ribbon runs underneath.
import { $, h, picture, pageTop, frameLoopWhileVisible, onVisible, onLayoutChange } from '../dom.js';
import { COCKTAILS } from '../data.js';
import { t } from '../i18n.js';
import { formatCedi } from '../lib/money.js';
import { clamp, progressWithin, prefersReducedMotion } from '../lib/motion.js';
import { startRibbon } from './ribbon.js';

const HOLD_SCREENS = 0.2;   // scroll distance with no movement at the start and end
const FOLLOW = 0.1;         // easing factor for the card track
const TILT_FACTOR = 0.025;
const MAX_TILT_DEG = 7;
const VERBS = t('reel.verbs').split('|');
const pad = (n) => String(n).padStart(2, '0');

function drinkCard(drink, i) {
  return h('article', { class: 'drink' }, [
    h('span', { class: 'drink__num', text: pad(i + 1), 'aria-hidden': 'true' }),
    picture(drink.img, { alt: drink.name, cls: 'drink__media media' }),
    h('div', { class: 'drink__body' }, [
      h('h3', { class: 'drink__name', text: drink.name }),
      h('p', { class: 'drink__notes', text: drink.notes }),
      h('p', { class: 'drink__price', text: formatCedi(drink.price) }),
    ]),
  ]);
}

function startTyping(el, section) {
  if (prefersReducedMotion()) return;
  let word = 0;
  let chars = VERBS[0].length;
  let deleting = true;
  let running = false;
  let timer = 0;
  const tick = () => {
    if (!running) return;
    const target = VERBS[word];
    chars += deleting ? -1 : 1;
    el.textContent = target.slice(0, Math.max(chars, 0));
    let delay = deleting ? 55 : 95;
    if (!deleting && chars >= target.length) { deleting = true; delay = 1800; }
    else if (deleting && chars <= 0) { deleting = false; word = (word + 1) % VERBS.length; delay = 300; }
    timer = setTimeout(tick, delay);
  };
  onVisible(section, (entry) => {
    running = entry.isIntersecting;
    clearTimeout(timer);
    if (running) timer = setTimeout(tick, 1200);
  });
}

export function initReel() {
  const reel = $('[data-reel]');
  const track = $('[data-reel-track]');
  const count = $('[data-reel-count]');
  const bar = $('[data-reel-bar]');
  track.append(...COCKTAILS.map(drinkCard));

  const m = { top: 0, span: 0, hold: 0, maxX: 0 };
  const measure = () => {
    m.maxX = Math.max(0, track.scrollWidth - window.innerWidth);
    m.hold = window.innerHeight * HOLD_SCREENS;
    reel.style.height = `${window.innerHeight + m.maxX + m.hold * 2}px`;
    m.top = pageTop(reel);
    m.span = m.maxX + m.hold * 2;
  };
  measure();
  onLayoutChange(measure);

  let x = 0;
  let lastP = -1;
  frameLoopWhileVisible(reel, () => {
    const p = progressWithin(window.scrollY, m.top + m.hold, m.span - m.hold * 2);
    const target = -p * m.maxX;
    if (p === lastP && Math.abs(target - x) < 0.1) return; // settled: skip the frame
    x += (target - x) * FOLLOW;
    track.style.transform = `translate3d(${x.toFixed(1)}px, var(--reel-y, -42%), 0)`;
    track.style.setProperty('--tilt', `${clamp((target - x) * TILT_FACTOR, -MAX_TILT_DEG, MAX_TILT_DEG).toFixed(2)}deg`);
    if (p !== lastP) {
      count.textContent = `${pad(Math.min(COCKTAILS.length, Math.floor(p * COCKTAILS.length) + 1))} / ${pad(COCKTAILS.length)}`;
      bar.style.transform = `scaleX(${p.toFixed(3)})`;
      lastP = p;
    }
  });

  startTyping($('[data-typed]'), reel);
  startRibbon($('[data-ribbon]'), COCKTAILS.map((c) => c.name));
}
