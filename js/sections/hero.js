// Hero: a round table seen from above. The ring rotates to bring one plate to the front.
import { $, h, plateImage, onVisible } from '../dom.js';
import { DISHES_BY_ID, SIGNATURES, CUISINES, HOURS } from '../data.js';
import { formatCedi } from '../lib/money.js';
import { openState } from '../lib/hours.js';
import { wrapIndex, nearestIndexForAngle, prefersReducedMotion } from '../lib/motion.js';
import { openDishDialog } from './dish-dialog.js';
import { t, weekdayName } from '../i18n.js';

const ENGLISH_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
/** openState names the reopening day in English ("today", "Fri"); say it in the page language. */
const dayWord = (day) => (day === 'today' || day === 'tomorrow' ? t(`when.${day}`) : weekdayName(ENGLISH_DAYS.indexOf(day)));

const AUTOPLAY_MS = 6500;
const DRAG_THRESHOLD_PX = 6;
const KORA_STRINGS = 21;

const pad = (n) => String(n).padStart(2, '0');

function drawStrings(svg) {
  const ns = 'http://www.w3.org/2000/svg';
  for (let k = 0; k < KORA_STRINGS; k += 1) {
    const x = 20 + k * 3;
    const half = Math.sqrt(Math.max(0, 40 ** 2 - (x - 50) ** 2));
    const line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', x); line.setAttribute('x2', x);
    line.setAttribute('y1', 50 - half); line.setAttribute('y2', 50 + half);
    svg.append(line);
  }
}

function renderTitle(el, name) {
  const words = name.split(' ');
  const last = words.pop();
  el.replaceChildren(words.length ? `${words.join(' ')} ` : '', h('em', { text: last }));
  el.classList.remove('is-swapping');
  void el.offsetWidth; // restart the CSS animation
  el.classList.add('is-swapping');
}

function initOpenPill() {
  const pill = $('[data-open-pill]');
  const text = $('[data-open-text]');
  const update = () => {
    const state = openState(HOURS, new Date());
    pill.classList.toggle('is-open', state.open);
    if (state.open) text.textContent = t('hero.openUntil', { time: state.until });
    else if (state.opensAt) text.textContent = t('hero.closedOpens', { time: state.opensAt, day: dayWord(state.day) });
    else text.textContent = t('hero.closed');
  };
  update();
  setInterval(update, 60_000);
}

export function initHero() {
  const hero = $('[data-hero]');
  const table = $('[data-table]');
  const ring = $('[data-ring]');
  const dashes = $('[data-hero-dashes]');
  const dishes = SIGNATURES.map((id) => DISHES_BY_ID[id]);
  const count = dishes.length;
  const step = 360 / count;
  const ui = {
    index: $('[data-hero-index]'), total: $('[data-hero-total]'), cuisine: $('[data-hero-cuisine]'),
    title: $('[data-hero-title]'), native: $('[data-hero-native]'), desc: $('[data-hero-desc]'), price: $('[data-hero-price]'),
  };

  let current = 0;
  let angle = 0; // unwrapped, so the table always turns the short way
  let dragged = false;

  drawStrings($('[data-strings]'));
  ui.total.textContent = pad(count);

  const seats = dishes.map((dish, i) => {
    const plate = h('button', {
      class: 'plate', type: 'button', 'aria-label': `${dish.name}, ${formatCedi(dish.price)}`,
      onclick: () => {
        if (dragged) return;
        if (i === current) openDishDialog(dish);
        else goTo(i, true);
      },
    }, [plateImage(dish, { eager: i < 3 })]);
    const seat = h('div', { class: 'seat', '--a': `${i * step}deg` }, [plate]);
    ring.append(seat);
    return seat;
  });

  const dashButtons = dishes.map((dish, i) => {
    const b = h('button', { type: 'button', 'aria-label': t('hero.show', { name: dish.name }), onclick: () => goTo(i, true) });
    dashes.append(b);
    return b;
  });

  function render() {
    const dish = dishes[current];
    ring.style.setProperty('--rot', `${angle}deg`);
    seats.forEach((s, i) => s.classList.toggle('is-front', i === current));
    dashButtons.forEach((b, i) => b.setAttribute('aria-current', String(i === current)));
    ui.index.textContent = pad(current + 1);
    ui.cuisine.textContent = CUISINES[dish.cuisine].label;
    renderTitle(ui.title, dish.name);
    ui.native.textContent = dish.native;
    ui.desc.textContent = dish.desc;
    ui.price.textContent = formatCedi(dish.price);
  }

  function goTo(i, byUser = false) {
    const target = wrapIndex(i, count);
    const delta = wrapIndex(target - current + Math.floor(count / 2), count) - Math.floor(count / 2);
    angle -= delta * step;
    current = target;
    if (byUser) stopAutoplay();
    render();
  }

  $('[data-hero-prev]').addEventListener('click', () => goTo(current - 1, true));
  $('[data-hero-next]').addEventListener('click', () => goTo(current + 1, true));
  $('[data-hero-view]').addEventListener('click', () => openDishDialog(dishes[current]));
  hero.addEventListener('keydown', (e) => {
    if (e.target.closest('input, dialog')) return;
    if (e.key === 'ArrowLeft') goTo(current - 1, true);
    if (e.key === 'ArrowRight') goTo(current + 1, true);
  });

  // Drag to spin: angle follows the pointer around the table centre, then snaps to a seat.
  let drag = null;
  const pointerAngle = (e) => {
    const r = table.getBoundingClientRect();
    return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
  };
  table.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, a0: pointerAngle(e), start: angle, active: false, id: e.pointerId };
    dragged = false;
  });
  table.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.active) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < DRAG_THRESHOLD_PX) return;
      drag.active = true;
      dragged = true;
      table.setPointerCapture(e.pointerId);
      table.classList.add('is-dragging');
      stopAutoplay();
    }
    let delta = pointerAngle(e) - drag.a0;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    angle = drag.start + delta;
    ring.style.setProperty('--rot', `${angle}deg`);
  });
  const endDrag = () => {
    if (!drag) return;
    const wasActive = drag.active;
    drag = null;
    table.classList.remove('is-dragging');
    if (!wasActive) return;
    angle = Math.round(angle / step) * step;
    current = nearestIndexForAngle(angle, count);
    render();
    setTimeout(() => { dragged = false; }, 50);
  };
  table.addEventListener('pointerup', endDrag);
  table.addEventListener('pointercancel', endDrag);

  // Gentle autoplay until the visitor touches anything; paused off-screen.
  let timer = 0;
  let autoplay = !prefersReducedMotion();
  function stopAutoplay() { autoplay = false; clearInterval(timer); }
  // Any interest in the hero (keyboard focus or pointer) stops the carousel for good (WCAG 2.2.2).
  hero.addEventListener('focusin', stopAutoplay);
  hero.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') stopAutoplay(); });
  onVisible(hero, (entry) => {
    clearInterval(timer);
    if (autoplay && entry.isIntersecting) timer = setInterval(() => goTo(current + 1), AUTOPLAY_MS);
  });

  render();
  initOpenPill();
}
