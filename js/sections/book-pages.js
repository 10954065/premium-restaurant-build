// The pages of the menu book: a leather cover, then for each chapter a mounted photograph on the
// left and the dishes on the right, set like a printed carte.
import { h, picture } from '../dom.js';
import { DISHES, COCKTAILS, BRAND } from '../data.js';
import { t } from '../i18n.js';
import { formatCedi } from '../lib/money.js';

function menuLine({ name, native, price, desc, veg }, showMark) {
  const markLabel = t(veg ? 'book.veg' : 'book.meat');
  const hasNative = Boolean(native) && native !== name;
  return h('div', { class: 'menu-line' }, [
    h('p', { class: 'menu-line__top' }, [
      showMark && h('span', { class: `mark ${veg ? 'mark--veg' : 'mark--meat'}`, role: 'img', 'aria-label': markLabel, title: markLabel }),
      h('span', { class: 'menu-line__name', text: name }),
      h('span', { class: 'menu-line__price', text: formatCedi(price) }),
    ]),
    h('p', { class: 'menu-line__desc' }, [
      hasNative && h('span', { class: 'menu-line__native', text: native }),
      hasNative && desc && ' · ',
      desc || null,
    ]),
  ]);
}

/** A chapter's dish list (or the bar's cocktails). The banner photo only shows on phones. */
export function listPage(chapter, pageNum) {
  const isBar = chapter.id === 'bar';
  const items = isBar
    ? COCKTAILS.map((c) => ({ name: c.name, price: c.price, desc: c.notes }))
    : DISHES.filter((d) => d.cuisine === chapter.id);
  return h('div', { class: 'page page--list' }, [
    h('div', { class: 'page__banner' }, [picture(chapter.img, { alt: '', label: chapter.title, cls: 'media' })]),
    h('header', { class: 'page__head' }, [
      h('h3', { class: 'page__title', text: chapter.title }),
      h('p', { class: 'page__native', text: chapter.native }),
    ]),
    h('div', { class: 'page__lines' }, items.map((item) => menuLine(item, !isBar))),
    h('p', { class: 'page__foot' }, [h('span', { text: BRAND.name }), h('span', { text: String(pageNum) })]),
  ]);
}

/** The chapter's photograph, mounted on the paper with a caption, as in a printed menu. */
export function photoPage(chapter) {
  return h('div', { class: 'page page--photo' }, [
    h('figure', { class: 'photo' }, [
      picture(chapter.img, { alt: '', label: chapter.title, cls: 'photo__frame media' }),
      h('figcaption', { class: 'photo__caption' }, [
        h('p', { class: 'photo__title', text: chapter.title }),
        h('p', { class: 'photo__line', text: chapter.line }),
      ]),
    ]),
  ]);
}

export const coverPage = () => h('div', { class: 'page page--cover' }, [
  h('p', { class: 'cover__kicker', lang: 'fr', text: 'La Carte' }),
  h('span', { class: 'cover__emblem' }),
  h('p', { class: 'cover__name', text: BRAND.name }),
  h('p', { class: 'cover__sub', text: `${BRAND.tagline} · Accra` }),
]);

export const endPage = () => h('div', { class: 'page page--end' }, [h('p', { text: t('book.end') })]);
