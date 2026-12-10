import { $, $$, h, onVisible } from '../dom.js';
import { TICKER } from '../data.js';
import { t } from '../i18n.js';

const HIDE_AFTER_PX = 160;

function initHideOnScroll(nav) {
  let lastY = window.scrollY;
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      nav.classList.toggle('is-hidden', y > lastY && y > HIDE_AFTER_PX);
      lastY = y;
      ticking = false;
    });
  }, { passive: true });
}

function initActiveLinks(nav) {
  $$('.nav__links a', nav).forEach((link) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    onVisible(target, (entry) => link.classList.toggle('is-active', entry.isIntersecting), { rootMargin: '-45% 0px -45% 0px' });
  });
}

function initBurger() {
  const burger = $('[data-burger]');
  const menu = $('[data-mobile-menu]');
  const setOpen = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', t(open ? 'nav.closeMenu' : 'nav.openMenu'));
    menu.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setOpen(burger.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) setOpen(false); });
}

function initTicker() {
  const track = $('[data-ticker]');
  // Rendered twice so the CSS translateX(-50%) loop is seamless.
  [...TICKER, ...TICKER].forEach((line) => track.append(h('span', { text: line })));
}

function initReveal() {
  $$('.section__head, .combo, .strips, .offers__card, .wipe, .booking__card').forEach((el) => {
    el.classList.add('reveal');
    let stop = () => {};
    stop = onVisible(el, (entry) => {
      if (!entry.isIntersecting) return;
      el.classList.add('is-in');
      stop();
    }, { rootMargin: '0px 0px -10% 0px' });
  });
}

export function initNav() {
  const nav = $('[data-nav]');
  initHideOnScroll(nav);
  initActiveLinks(nav);
  initBurger();
  initTicker();
  initReveal();
}
