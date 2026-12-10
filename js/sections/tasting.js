// Le menu dégustation, set like a printed carte: numbered courses with no prices beside them,
// then one price at the foot, as Michelin houses present it.
import { $, h } from '../dom.js';
import { TASTING, CUISINES } from '../data.js';
import { formatCedi } from '../lib/money.js';
import { t } from '../i18n.js';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

const course = (c, i) => h('li', { class: 'course' }, [
  h('span', { class: 'course__num', 'aria-hidden': 'true', text: ROMAN[i] }),
  h('p', { class: 'course__label', lang: 'fr', text: c.course }),
  h('p', { class: 'course__name', text: c.name }),
  h('p', { class: 'course__line', text: c.line }),
  h('p', { class: 'course__kitchen', text: CUISINES[c.kitchen].label }),
]);

export function initTasting() {
  $('[data-tasting-courses]').replaceChildren(...TASTING.courses.map(course));
  $('[data-tasting-mignardises]').replaceChildren(h('span', { lang: 'fr', text: 'Mignardises' }), ` · ${TASTING.mignardises}`);
  $('[data-tasting-price]').replaceChildren(
    h('p', { class: 'tasting__amount', text: t('tasting.perGuest', { price: formatCedi(TASTING.pricePerGuest) }) }),
    h('p', { class: 'tasting__pairing', text: t('tasting.pairing', { price: formatCedi(TASTING.pairingPerGuest) }) }),
  );
}
