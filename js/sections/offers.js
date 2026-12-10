// Offers slider: crossfading slides, arrows, dots, swipe, and autoplay while visible.
import { $, h, onVisible } from '../dom.js';
import { OFFERS } from '../data.js';
import { t } from '../i18n.js';
import { wrapIndex, prefersReducedMotion } from '../lib/motion.js';

const AUTOPLAY_MS = 6000;
const SWIPE_PX = 40;

function slide(offer) {
  const dish = { name: offer.title, img: offer.img };
  const plate = h('div', { class: 'plate__img', 'data-label': offer.title }, [
    h('img', { src: dish.img, alt: '', loading: 'lazy', decoding: 'async', onerror: (e) => e.target.parentElement.classList.add('img-missing') }),
  ]);
  return h('article', { class: 'offer', 'aria-roledescription': 'slide' }, [
    h('div', {}, [
      h('p', { class: 'offer__kicker', text: offer.kicker }),
      h('h3', { class: 'offer__title', text: offer.title }),
      h('p', { class: 'offer__text', text: offer.text }),
      h('span', { class: 'offer__badge', text: offer.badge }),
    ]),
    h('div', { class: 'offer__plate' }, [plate]),
  ]);
}

export function initOffers() {
  const root = $('[data-offers]');
  const slidesEl = $('[data-offer-slides]');
  const dotsEl = $('[data-offer-dots]');
  const slides = OFFERS.map(slide);
  slidesEl.append(...slides);
  const dots = OFFERS.map((o, i) => h('button', { type: 'button', 'aria-label': t('offers.dot', { n: i + 1, title: o.title }), onclick: () => go(i, true) }));
  dotsEl.append(...dots);

  let current = 0;
  let timer = 0;
  let visible = false;
  let hovering = false;

  function go(i, byUser = false) {
    current = wrapIndex(i, slides.length);
    slides.forEach((s, k) => {
      s.classList.toggle('is-active', k === current);
      s.setAttribute('aria-hidden', String(k !== current));
    });
    dots.forEach((d, k) => d.setAttribute('aria-current', String(k === current)));
    if (byUser) restart();
  }
  function restart() {
    clearInterval(timer);
    if (visible && !hovering && !prefersReducedMotion()) timer = setInterval(() => go(current + 1), AUTOPLAY_MS);
  }

  $('[data-offer-prev]').addEventListener('click', () => go(current - 1, true));
  $('[data-offer-next]').addEventListener('click', () => go(current + 1, true));
  root.addEventListener('mouseenter', () => { hovering = true; restart(); });
  root.addEventListener('mouseleave', () => { hovering = false; restart(); });
  root.addEventListener('focusin', () => { hovering = true; restart(); });
  root.addEventListener('focusout', (e) => { if (!root.contains(e.relatedTarget)) { hovering = false; restart(); } });

  let startX = null;
  slidesEl.addEventListener('pointerdown', (e) => { startX = e.clientX; });
  slidesEl.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > SWIPE_PX) go(current + (dx < 0 ? 1 : -1), true);
  });

  onVisible(root, (entry) => { visible = entry.isIntersecting; restart(); });
  go(0);
}
