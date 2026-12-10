// "Every night has a mood": an endless strip of tilted cards. Hover (laptop) or tap (phone)
// lifts a card and opens its details; the strip pauses while a card is open.
import { $, h, picture, isPhone } from '../dom.js';
import { NIGHTS } from '../data.js';
import { t } from '../i18n.js';

function nightCard(night, { clone }) {
  const details = h('div', { class: 'night__details' }, [
    h('div', {}, [h('dl', {}, [
      h('dt', { text: t('nights.category') }), h('dd', { text: night.category }),
      h('dt', { text: t('nights.when') }), h('dd', { text: night.when }),
      h('p', { text: night.text }),
    ])]),
  ]);
  const button = h('button', {
    class: 'night__card', type: 'button', 'aria-expanded': 'false', tabindex: clone ? '-1' : undefined,
  }, [
    h('div', { class: 'night__media' }, [
      h('span', { class: 'night__day', text: night.day }),
      picture(night.img, { alt: '', label: night.title, cls: 'media' }),
    ]),
    h('div', { class: 'night__bar' }, [
      h('span', { class: 'night__title', text: night.title }),
      h('span', { class: 'night__arrow', 'aria-hidden': 'true', text: '→' }),
    ]),
  ]);
  return h('article', { class: 'night', 'aria-hidden': clone ? 'true' : undefined }, [button, details]);
}

export function initNights() {
  const track = $('[data-nights-track]');
  // The list is rendered twice so the CSS translateX(-50%) loop is seamless.
  const cards = [
    ...NIGHTS.map((n) => nightCard(n, { clone: false })),
    ...NIGHTS.map((n) => nightCard(n, { clone: true })),
  ];
  track.append(...cards);

  let openCard = null;
  const setOpen = (card) => {
    if (openCard && openCard !== card) {
      openCard.classList.remove('is-open');
      openCard.querySelector('.night__card').setAttribute('aria-expanded', 'false');
    }
    openCard = card;
    if (card) {
      card.classList.add('is-open');
      card.querySelector('.night__card').setAttribute('aria-expanded', 'true');
    }
    track.classList.toggle('is-paused', Boolean(card));
  };

  cards.forEach((card) => {
    const button = card.querySelector('.night__card');
    button.addEventListener('click', () => setOpen(openCard === card ? null : card));
    card.addEventListener('mouseenter', () => { if (!isPhone()) setOpen(card); });
    card.addEventListener('mouseleave', () => { if (!isPhone()) setOpen(null); });
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(null); });
}
