// "View the dish" dialog: the plate spins in and garnish flecks scatter around it. Beneath the
// description, a line on where the dish comes from and what the sommelier would pour with it.
import { $, h, plateImage } from '../dom.js';
import { CUISINES } from '../data.js';
import { formatCedi } from '../lib/money.js';
import { add } from '../store.js';
import { t } from '../i18n.js';

const FLECK_COUNT = 22;
const FLECK_COLOURS = ['#e6c88a', '#c9a25a', '#b5543a', '#d9442b', '#3f7a4e', '#f3ece0'];
const ADDED_FEEDBACK_MS = 1600;

let dialog;
let currentDish = null;

function flecks() {
  return Array.from({ length: FLECK_COUNT }, (_, i) => {
    const theta = (i / FLECK_COUNT) * Math.PI * 2 + Math.random() * 0.4;
    const dist = 52 + Math.random() * 14; // in cqi: % of the plate box width
    return h('i', {
      class: 'fleck',
      '--x': `${(Math.cos(theta) * dist).toFixed(1)}cqi`,
      '--y': `${(Math.sin(theta) * dist).toFixed(1)}cqi`,
      '--r': `${Math.round(Math.random() * 360)}deg`,
      '--size': `${4 + Math.round(Math.random() * 9)}px`,
      '--shape': Math.random() > 0.5 ? '50%' : '2px 60% 2px 60%',
      '--c': FLECK_COLOURS[i % FLECK_COLOURS.length],
      '--delay': `${200 + Math.round(Math.random() * 250)}ms`,
    });
  });
}

function ensureDialog() {
  if (dialog) return dialog;
  dialog = $('[data-dish-dialog]');
  $('[data-dialog-close]', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  const addBtn = $('[data-dialog-add]', dialog);
  addBtn.addEventListener('click', () => {
    if (!currentDish) return;
    add(currentDish.id);
    addBtn.textContent = t('dialog.added');
    setTimeout(() => { addBtn.textContent = t('dialog.add'); }, ADDED_FEEDBACK_MS);
  });
  return dialog;
}

export function openDishDialog(dish) {
  const d = ensureDialog();
  currentDish = dish;
  $('[data-dialog-cuisine]', d).textContent = `${CUISINES[dish.cuisine].label} · ${CUISINES[dish.cuisine].native}`;
  $('[data-dialog-title]', d).textContent = dish.name;
  $('[data-dialog-native]', d).textContent = dish.native;
  $('[data-dialog-desc]', d).textContent = dish.desc;
  $('[data-dialog-story]', d).textContent = dish.story ?? '';
  $('[data-dialog-pair]', d).textContent = dish.pairWith ?? '';
  $('[data-dialog-pair-note]', d).textContent = dish.pairNote ? ` — ${dish.pairNote}` : '';
  $('.dish-dialog__pairing', d).hidden = !dish.pairWith;
  $('[data-dialog-price]', d).textContent = formatCedi(dish.price);
  $('[data-dialog-plate]', d).replaceChildren(plateImage(dish, { eager: true }), ...flecks());
  if (typeof d.showModal === 'function') d.showModal();
  else d.setAttribute('open', '');
}
