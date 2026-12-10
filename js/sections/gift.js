// "Offrir KORA": choose a gift, write the names and a line, and the voucher fills in beside the
// form in the place-card style. "Print the voucher" prints the card alone.
import { $, $$, h } from '../dom.js';
import { GIFTS, BRAND } from '../data.js';
import { formatCedi } from '../lib/money.js';
import { giftCode } from '../lib/gift.js';
import { t, LANG, LOCALE } from '../i18n.js';

const VALID_MONTHS = 12;
let state = Object.freeze({ gift: GIFTS[1].id, to: '', from: '', message: '' });

const optionLabel = (g) => g.title ?? formatCedi(g.amount);
const quote = (text) => (LANG === 'fr' ? `« ${text} »` : `“${text}”`);

function validUntil(now) {
  const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + VALID_MONTHS, 1));
  return month.toLocaleDateString(LOCALE, { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

const metaRow = (label, value) => h('div', {}, [h('dt', { text: label }), h('dd', { text: value })]);

function renderVoucher(el) {
  const gift = GIFTS.find((g) => g.id === state.gift);
  const to = state.to.trim();
  const from = state.from.trim();
  const message = state.message.trim();
  el.replaceChildren(h('div', { class: 'voucher__card' }, [
    h('p', { class: 'voucher__brand' }, [h('span', { class: 'logo-mark', 'aria-hidden': 'true' }), 'KORA']),
    h('p', { class: 'voucher__kicker', lang: 'fr', text: t('gift.kicker') }),
    h('p', { class: 'voucher__value', text: gift.title ?? t('gift.value', { amount: formatCedi(gift.amount) }) }),
    h('p', { class: `voucher__to${to ? '' : ' is-pending'}`, text: to ? t('gift.for', { name: to }) : t('gift.forPending') }),
    message && h('p', { class: 'voucher__msg', text: quote(message) }),
    from && h('p', { class: 'voucher__from', text: t('gift.from', { name: from }) }),
    h('dl', { class: 'voucher__meta' }, [
      metaRow(t('gift.code'), giftCode({ amount: gift.amount, to, from })),
      metaRow(t('gift.valid'), validUntil(new Date())),
    ]),
    h('p', { class: 'voucher__addr', text: t('gift.address', { address: BRAND.address, phone: BRAND.phoneDisplay }) }),
  ]));
}

/** Print only the card: a body class scopes the print styles to it until the dialog closes. */
function printVoucher() {
  document.body.classList.add('is-printing-voucher');
  const done = () => {
    document.body.classList.remove('is-printing-voucher');
    window.removeEventListener('afterprint', done);
  };
  window.addEventListener('afterprint', done);
  window.print();
}

export function initGift() {
  const form = $('[data-gift-form]');
  const voucher = $('[data-voucher]');
  const update = (patch) => {
    state = Object.freeze({ ...state, ...patch });
    $$('.gift-option').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.gift === state.gift)));
    renderVoucher(voucher);
  };
  $('[data-gift-options]').replaceChildren(...GIFTS.map((g) => h('button', {
    class: 'gift-option', type: 'button', 'aria-pressed': 'false', dataset: { gift: g.id }, text: optionLabel(g),
    onclick: () => update({ gift: g.id }),
  })));
  ['to', 'from', 'message'].forEach((name) => {
    form.elements[name].addEventListener('input', (e) => update({ [name]: e.target.value }));
  });
  $('[data-gift-print]').addEventListener('click', printVoucher);
  update({});
}
