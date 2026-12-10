// Kitchen banner (photo with Ken Burns, or a lazy video if one is configured), embers, combo cards.
import { $, h, picture } from '../dom.js';
import { COMBOS, KITCHEN } from '../data.js';
import { formatCedi } from '../lib/money.js';
import { t } from '../i18n.js';
import { lazyVideo } from './lazy-video.js';
import { startEmbers } from './embers.js';

function comboCard(c) {
  return h('article', { class: 'combo' }, [
    picture(c.img, { alt: c.title, cls: 'combo__media media' }),
    h('span', { class: 'combo__tag', text: c.tag }),
    h('div', { class: 'combo__body' }, [
      h('p', { class: 'combo__rating', text: `★ ${c.rating.toFixed(1)}` }),
      h('h3', { class: 'combo__title', text: c.title }),
      h('p', { class: 'combo__note', text: c.note }),
      h('p', { class: 'combo__price' }, [
        h('b', { text: formatCedi(c.price) }),
        h('s', { text: formatCedi(c.was) }),
        h('span', { class: 'combo__save', text: t('combo.save', { amount: formatCedi(c.was - c.price) }) }),
      ]),
    ]),
  ]);
}

export function initKitchen() {
  const media = $('[data-kitchen-media]');
  $('[data-kitchen-title]').textContent = KITCHEN.headline;
  if (KITCHEN.video) media.append(lazyVideo(KITCHEN.video, KITCHEN.img));
  else media.append(h('img', { src: KITCHEN.img, alt: '', loading: 'lazy', decoding: 'async', onerror: () => media.classList.add('img-missing') }));
  media.dataset.label = 'Kitchen photo';
  startEmbers($('[data-embers]'), { density: 0.00005 });
  $('[data-combos]').append(...COMBOS.map(comboCard));
}
