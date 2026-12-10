// Dining strips: hover opens on laptops; on phones scrolling opens the strip under 55% of the
// screen, but a tap wins until the visitor scrolls about a third of a screen further.
import { $, h, picture, isPhone } from '../dom.js';
import { SPACES } from '../data.js';

const SCROLL_LINE = 0.55;
const TAP_LOCK_SCREENS = 1 / 3;
const pad = (n) => String(n).padStart(2, '0');

export function initStrips() {
  const root = $('[data-strips]');
  let tapLockY = null;

  const strips = SPACES.map((space, i) => h('button', {
    class: 'strip', type: 'button', 'aria-label': `${space.name}: ${space.note}`,
  }, [
    picture(space.img, { alt: '', label: space.name }),
    h('span', { class: 'strip__label', text: space.name, 'aria-hidden': 'true' }),
    h('span', { class: 'strip__info', 'aria-hidden': 'true' }, [
      h('span', { class: 'strip__num', text: `${pad(i + 1)} / ${pad(SPACES.length)}` }),
      h('span', { class: 'strip__name', text: space.name }),
      h('span', { class: 'strip__note', text: space.note }),
    ]),
  ]));
  root.append(...strips);

  const open = (i) => strips.forEach((s, k) => {
    s.classList.toggle('is-open', k === i);
    s.setAttribute('aria-expanded', String(k === i));
  });

  strips.forEach((strip, i) => {
    strip.addEventListener('mouseenter', () => { if (!isPhone()) open(i); });
    strip.addEventListener('focus', () => open(i));
    strip.addEventListener('click', () => { open(i); tapLockY = window.scrollY; });
  });

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!isPhone() || ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      if (tapLockY !== null) {
        if (Math.abs(window.scrollY - tapLockY) < window.innerHeight * TAP_LOCK_SCREENS) return;
        tapLockY = null;
      }
      const line = window.innerHeight * SCROLL_LINE;
      const hit = strips.findIndex((s) => {
        const r = s.getBoundingClientRect();
        return r.top <= line && r.bottom >= line;
      });
      if (hit >= 0 && !strips[hit].classList.contains('is-open')) open(hit);
    });
  }, { passive: true });

  open(0);
}
