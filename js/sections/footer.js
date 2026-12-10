// Footer hours, agency links, and hiding the floating demo badge once the footer pitch is on screen.
import { $, $$, h, onVisible } from '../dom.js';
import { BRAND, HOURS } from '../data.js';
import { PHOTO_CREDITS } from '../photo-credits.js';
import { t, weekdayName } from '../i18n.js';

const WEEK = [1, 2, 3, 4, 5, 6, 0]; // Monday first, as the hours are printed
const capitalise = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Credits come from Commons metadata: only ever link to https URLs.
const safeUrl = (url) => (/^https:\/\//.test(url) ? url : undefined);

// One credit line per photo: title (linked to its Commons page), author, licence (linked).
const creditLine = (c) => h('li', {}, [
  h('a', { href: safeUrl(c.source), target: '_blank', rel: 'noopener', text: c.title }),
  h('span', { text: t('footer.by', { author: c.author }) }),
  h('a', { href: safeUrl(c.licenseUrl), target: '_blank', rel: 'noopener license', text: c.license }),
]);

export function initFooter() {
  $('[data-footer-address]').textContent = BRAND.address;
  $('[data-footer-hours]').append(...WEEK.map((key) => h('li', {}, [
    h('span', { text: capitalise(weekdayName(key, 'long')) }),
    h('span', { text: HOURS[key] ? `${HOURS[key].open} – ${HOURS[key].close}` : t('footer.closed') }),
  ])));
  $$('[data-agency-link]').forEach((a) => { a.href = BRAND.agency.url; });
  $('[data-photo-credits]').append(...PHOTO_CREDITS.map(creditLine));

  onVisible($('[data-hero]'), (entry) => document.body.classList.toggle('is-past-hero', !entry.isIntersecting), { rootMargin: '-60% 0px 0px 0px' });
  const badge = $('.demo-badge');
  onVisible($('.footer__pitch'), (entry) => {
    badge.style.opacity = entry.isIntersecting ? '0' : '';
    badge.style.pointerEvents = entry.isIntersecting ? 'none' : '';
  });
}
