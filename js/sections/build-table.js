// "Set your own table": tabs per kitchen, +/- per dish, plates drop onto a round table,
// and a live ticket totals the pre-order (shared with the booking form through the store).
import { $, $$, h, plateImage } from '../dom.js';
import { CUISINES, DISHES, DISHES_BY_ID } from '../data.js';
import { formatCedi } from '../lib/money.js';
import { orderLines, orderTotal, itemCount } from '../lib/order.js';
import { add, remove, clear, getOrder, subscribe } from '../store.js';
import { makeTurntable } from './turntable.js';
import { t } from '../i18n.js';

const SPOTS = 10;
const SPOT_RADIUS = 33; // % from the table centre
// Fill seats across the table rather than round one side, so even 3–4 plates look set.
const SPOT_ORDER = [0, 5, 3, 8, 1, 6, 4, 9, 2, 7];
const spotPosition = (i) => {
  const a = ((-90 + SPOT_ORDER[i] * (360 / SPOTS)) * Math.PI) / 180;
  return { left: `${50 + SPOT_RADIUS * Math.cos(a)}%`, top: `${50 + SPOT_RADIUS * Math.sin(a)}%` };
};

function dishRow(dish) {
  const qtyOut = h('output', { 'aria-live': 'polite', dataset: { qty: dish.id } });
  return h('li', { class: 'dish-row' }, [
    h('div', { class: 'dish-row__thumb' }, [plateImage(dish, { upgrade: false })]),
    h('div', {}, [
      h('p', {}, [
        h('span', { class: 'dish-row__name', text: dish.name }),
        h('span', { class: 'dish-row__native', text: dish.native }),
        h('span', { class: 'dish-row__tags' }, [
          dish.veg && h('abbr', { class: 'tag tag--veg', title: t('build.veg'), text: 'V' }),
          dish.spicy && h('abbr', { class: 'tag tag--spicy', title: t('build.spicy'), text: '🌶' }),
        ]),
      ]),
      h('p', { class: 'dish-row__desc', text: dish.desc }),
    ]),
    h('div', { class: 'dish-row__side' }, [
      h('span', { class: 'dish-row__price', text: formatCedi(dish.price) }),
      h('div', { class: 'qty' }, [
        h('button', { type: 'button', 'aria-label': t('build.remove', { name: dish.name }), dataset: { remove: dish.id }, hidden: true, text: '−' }),
        qtyOut,
        h('button', { type: 'button', 'aria-label': t('build.add', { name: dish.name }), dataset: { add: dish.id }, text: '+' }),
      ]),
    ]),
  ]);
}

function initMenu() {
  const tabs = $('[data-build-tabs]');
  const list = $('[data-build-list]');
  const keys = Object.keys(CUISINES);

  const show = (key) => {
    [...tabs.children].forEach((t) => {
      const on = t.dataset.key === key;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1; // roving tabindex: arrow keys move between kitchens
    });
    list.replaceChildren(...DISHES.filter((d) => d.cuisine === key).map(dishRow));
    syncQuantities(getOrder());
  };

  keys.forEach((key) => tabs.append(h('button', {
    class: 'tab', type: 'button', role: 'tab', 'aria-controls': 'build-panel', dataset: { key }, text: CUISINES[key].label, onclick: () => show(key),
  })));
  tabs.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const idx = keys.indexOf(tabs.querySelector('[aria-selected="true"]').dataset.key);
    const next = keys[(idx + (e.key === 'ArrowRight' ? 1 : keys.length - 1)) % keys.length];
    show(next);
    tabs.querySelector(`[data-key="${next}"]`).focus();
  });
  list.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-add]');
    const removeBtn = e.target.closest('[data-remove]');
    if (addBtn) add(addBtn.dataset.add);
    if (removeBtn) {
      remove(removeBtn.dataset.remove);
      // The "−" hides at zero; keep keyboard focus on the row instead of dropping to <body>.
      if (removeBtn.hidden) removeBtn.parentElement.querySelector('[data-add]').focus();
    }
  });
  show('ghana');
}

function syncQuantities(order) {
  document.querySelectorAll('[data-qty]').forEach((out) => {
    const qty = order[out.dataset.qty] || 0;
    out.textContent = qty ? String(qty) : '';
    out.previousElementSibling.hidden = qty === 0;
  });
}

function createTableRenderer() {
  const table = $('[data-mini-table]');
  const turn = $('[data-mini-turn]'); // plates ride the turning layer; labels stay upright outside it
  const empty = $('[data-mini-empty]');
  const plates = new Map(); // dishId -> element
  let more = null;

  return (order) => {
    const ids = Object.keys(order);
    plates.forEach((el, id) => { if (!order[id]) { el.remove(); plates.delete(id); } });
    ids.slice(0, SPOTS).forEach((id, i) => {
      let el = plates.get(id);
      if (!el) {
        el = h('div', { class: 'mini-plate' }, [plateImage(DISHES_BY_ID[id], { upgrade: false })]);
        plates.set(id, el);
        turn.append(el);
      }
      Object.assign(el.style, spotPosition(i));
      el.querySelector('.mini-plate__qty')?.remove();
      if (order[id] > 1) el.append(h('span', { class: 'mini-plate__qty', text: `×${order[id]}` }));
    });
    more?.remove();
    more = ids.length > SPOTS ? h('span', { class: 'mini-table__more', text: t('build.more', { n: ids.length - SPOTS }) }) : null;
    if (more) table.append(more);
    empty.hidden = ids.length > 0;
  };
}

function renderTicket(order) {
  const lines = orderLines(order, DISHES_BY_ID);
  const count = itemCount(order);
  $('[data-ticket-count]').textContent = t(count === 1 ? 'build.plate' : 'build.plates', { n: count });
  $('[data-ticket-lines]').replaceChildren(...(lines.length
    ? lines.map((l) => h('li', {}, [h('span', { text: `${l.qty} × ${l.name}` }), h('b', { text: formatCedi(l.lineTotal) })]))
    : [h('li', { class: 'is-empty', text: t('build.nothing') })]));
  $('[data-ticket-total]').textContent = formatCedi(orderTotal(lines));
  $('[data-ticket-go]').setAttribute('aria-disabled', String(count === 0));
}

export function initBuildTable() {
  initMenu();
  const renderTable = createTableRenderer();
  const update = (order) => { syncQuantities(order); renderTable(order); renderTicket(order); };
  $('[data-ticket-clear]').addEventListener('click', clear);
  makeTurntable($('[data-mini-table]'), $('[data-mini-turn]'), $$('[data-turn]'));
  subscribe(update);
  update(getOrder());
}
