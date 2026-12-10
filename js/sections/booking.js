// Booking card, set out like a carte in five parts: the day (a week at a time, closed days
// disabled), the hour (lunch and dinner), the seating, the party and occasion, and the guest's
// details. Every change rewrites the place card on the left; the "Set your table" order rides
// along as a pre-order. A valid request gives way to a confirmation. Demo only: nothing is sent.
import { $, $$, h, picture, onVisible } from '../dom.js';
import { HOURS, ZONES, OCCASIONS, HOUSE_NOTES, LARGE_PARTY, DISHES_BY_ID } from '../data.js';
import { formatCedi } from '../lib/money.js';
import { upcomingDays, timeSlots } from '../lib/hours.js';
import { validateBooking, MAX_NOTES } from '../lib/booking-rules.js';
import { servicesFor, longDate, partyWords } from '../lib/reservation.js';
import { orderLines, orderTotal } from '../lib/order.js';
import { getOrder, subscribe } from '../store.js';
import { prefersReducedMotion } from '../lib/motion.js';
import { showConfirmation } from './booking-confirm.js';
import { t, LANG, LOCALE } from '../i18n.js';

const DAYS_AHEAD = 14;
const WEEK = 7;
const MIN_GUESTS = 1;
const MAX_GUESTS = 20;
const ROTATE_MS = 4500;

let state = Object.freeze({ date: '', time: '', zone: ZONES[0].id, guests: 2, occasion: '', name: '', phone: '', notes: '' });
let requested = false;
const listeners = [];
const setState = (patch, { silent = false } = {}) => {
  state = Object.freeze({ ...state, ...patch });
  if (!silent) listeners.forEach((fn) => fn(state));
};

const preorderLines = () => orderLines(getOrder(), DISHES_BY_ID);
function preorderSummary(lines) {
  if (!lines.length) return '';
  return t('booking.preorder', { total: formatCedi(orderTotal(lines)), lines: lines.map((l) => `${l.qty} × ${l.name}`).join(', ') });
}

/** Toggle aria-pressed on a chip group without rebuilding it (keeps keyboard focus). */
const syncPressed = (selector, isOn) => $$(selector).forEach((b) => b.setAttribute('aria-pressed', String(isOn(b))));

const utc = (iso) => new Date(`${iso}T00:00:00Z`);
const weekdayShort = (iso) => utc(iso).toLocaleDateString(LOCALE, { weekday: 'short', timeZone: 'UTC' });
const monthYear = (iso) => utc(iso).toLocaleDateString(LOCALE, { month: 'long', year: 'numeric', timeZone: 'UTC' });
function monthLabel(days) {
  const first = monthYear(days[0].iso);
  const last = monthYear(days.at(-1).iso);
  return first === last ? first : `${first.split(' ')[0]} – ${last}`;
}

/** A rolling week of day chips with earlier/later paging. Returns a function that shows a day's week. */
function createCalendar(days) {
  const grid = $('[data-days]');
  const pages = Math.ceil(days.length / WEEK);
  let page = 0;
  grid.replaceChildren(...days.map((d, i) => h('button', {
    class: `day-chip${i === 0 ? ' is-today' : ''}`, type: 'button', disabled: d.closed, 'aria-pressed': 'false',
    'aria-label': [i === 0 && t('when.Today'), i === 1 && t('when.Tomorrow'), longDate(d.iso, LANG), d.closed && t('booking.closedDay')].filter(Boolean).join(', '),
    dataset: { iso: d.iso, page: String(Math.floor(i / WEEK)) },
    onclick: () => setState({ date: d.iso, time: '' }),
  }, [h('small', { text: weekdayShort(d.iso) }), h('b', { text: String(d.dayNum) })])));

  const show = (p) => {
    page = Math.min(pages - 1, Math.max(0, p));
    $$('.day-chip', grid).forEach((b) => { b.hidden = Number(b.dataset.page) !== page; });
    $('[data-cal-month]').textContent = monthLabel(days.slice(page * WEEK, (page + 1) * WEEK));
    $('[data-cal-prev]').disabled = page === 0;
    $('[data-cal-next]').disabled = page === pages - 1;
  };
  $('[data-cal-prev]').addEventListener('click', () => show(page - 1));
  $('[data-cal-next]').addEventListener('click', () => show(page + 1));
  return (iso) => show(Math.floor(Math.max(0, days.findIndex((d) => d.iso === iso)) / WEEK));
}

function buildTimes(date) {
  const services = date ? servicesFor(timeSlots(HOURS, date)) : [];
  $('[data-times]').replaceChildren(...(services.length
    ? services.map((s) => h('div', { class: 'service' }, [
      // In English the service carries its French name in italics; in French it needs no echo.
      h('p', { class: 'service__name' }, LANG === 'fr' ? [s.fr] : [s.label, h('em', { lang: 'fr', text: s.fr })]),
      h('div', { class: 'chip-row chip-row--wrap' }, s.times.map((t) => h('button', {
        class: 'time-chip', type: 'button', 'aria-pressed': 'false', text: t, dataset: { time: t },
        onclick: () => setState({ time: t }),
      }))),
    ]))
    : [h('p', { class: 'times-empty', text: t('booking.noTables') })]));
}

function buildZones() {
  $('[data-zones]').replaceChildren(...ZONES.map((z) => h('button', {
    class: 'zone', type: 'button', 'aria-pressed': 'false', dataset: { zone: z.id }, onclick: () => setState({ zone: z.id }),
  }, [picture(z.img, { alt: '', label: '' }), h('span', { class: 'zone__text' }, [h('b', { text: z.name }), h('small', { text: z.note })])])));
}

function buildOccasions() {
  $('[data-occasions]').replaceChildren(...OCCASIONS.map((o) => h('button', {
    class: 'occasion-chip', type: 'button', 'aria-pressed': 'false', text: o.label, dataset: { occasion: o.id },
    onclick: () => setState({ occasion: state.occasion === o.id ? '' : o.id }), // tap again to clear
  })));
}

const firstName = () => state.name.trim().split(/\s+/)[0];

function placeRow(label, value, pending) {
  return h('div', { class: value ? '' : 'is-pending' }, [h('dt', { text: label }), h('dd', { text: value || pending })]);
}

/** The written place card on the photo: it fills in as the guest chooses. */
function renderPlaceCard() {
  const zone = ZONES.find((z) => z.id === state.zone);
  const occasion = OCCASIONS.find((o) => o.id === state.occasion);
  const name = firstName();
  const pre = preorderSummary(preorderLines());
  $('[data-booking-ticket]').replaceChildren(...[
    h('p', { class: 'place__kicker', lang: 'fr', text: 'Réservation' }),
    h('p', { class: 'place__title', text: t('place.title', { party: partyWords(state.guests, LANG) }) }),
    h('p', { class: `place__name${name ? '' : ' is-pending'}`, text: name ? t('place.for', { name }) : t('place.namePending') }),
    h('dl', { class: 'place__grid' }, [
      placeRow(t('place.day'), state.date ? longDate(state.date, LANG) : '', t('place.pickDay')),
      placeRow(t('place.hour'), state.time, '—:—'),
      placeRow(t('place.seat'), zone?.name, t('place.anywhere')),
      occasion && placeRow(t('place.occasion'), occasion.label, ''),
    ]),
    pre && h('p', { class: 'booking__ticket-pre', text: pre }),
    requested && h('span', { class: 'seal', 'aria-hidden': 'true' }, [h('span', { lang: 'fr', text: 'Réservé' })]),
  ].filter(Boolean));
}

function renderPreorder() {
  const el = $('[data-preorder]');
  el.textContent = preorderSummary(preorderLines());
  el.hidden = !el.textContent;
}

let shownErrors = {};
function showErrors(errors) {
  shownErrors = errors;
  const limits = { guests: MAX_GUESTS, notes: MAX_NOTES };
  $$('[data-error]').forEach((el) => {
    const key = el.dataset.error;
    el.textContent = errors[key] ? t(`error.${key}`, { max: limits[key] }) : '';
  });
  ['name', 'phone', 'notes'].forEach((field) => {
    $(`[name="${field}"]`).setAttribute('aria-invalid', String(Boolean(errors[field])));
  });
}

/** After a failed submit, each message disappears as soon as its field is put right (none are added). */
function refreshErrors() {
  if (!Object.keys(shownErrors).length) return;
  const still = validateBooking(state).errors;
  showErrors(Object.fromEntries(Object.entries(shownErrors).filter(([key]) => still[key])));
}

function focusFirstError(form, errors) {
  const key = Object.keys(errors)[0];
  const first = form.elements[key] || form.querySelector(`[data-field="${key}"]`);
  first?.focus({ preventScroll: true });
  first?.scrollIntoView({ block: 'center', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

function startRotation(visual) {
  const imgs = ZONES.map((z) => h('img', { src: z.img, alt: '', loading: 'lazy', decoding: 'async', dataset: { zone: z.id } }));
  visual.prepend(...imgs);
  imgs[0].addEventListener('error', () => visual.classList.add('img-missing'));
  let i = 0;
  let timer = 0;
  let pinned = false;
  const show = (k) => imgs.forEach((img, j) => img.classList.toggle('is-active', j === k));
  show(0);
  onVisible(visual, (entry) => {
    clearInterval(timer);
    if (entry.isIntersecting && !pinned && !prefersReducedMotion()) {
      timer = setInterval(() => { i = (i + 1) % imgs.length; show(i); }, ROTATE_MS);
    }
  });
  return (zoneId) => { pinned = true; clearInterval(timer); show(ZONES.findIndex((z) => z.id === zoneId)); };
}

function bindInputs(form) {
  $('[data-guests-minus]').addEventListener('click', () => setState({ guests: Math.max(MIN_GUESTS, state.guests - 1) }));
  $('[data-guests-plus]').addEventListener('click', () => setState({ guests: Math.min(MAX_GUESTS, state.guests + 1) }));
  form.elements.name.addEventListener('input', (e) => setState({ name: e.target.value })); // the place card writes the name
  form.elements.phone.addEventListener('input', (e) => { setState({ phone: e.target.value }, { silent: true }); refreshErrors(); });
  form.elements.notes.addEventListener('input', (e) => { setState({ notes: e.target.value }, { silent: true }); refreshErrors(); });
}

function submit(form) {
  const result = validateBooking(state);
  showErrors(result.errors);
  if (!result.ok) {
    focusFirstError(form, result.errors);
    return;
  }
  requested = true;
  renderPlaceCard();
  const lines = preorderLines();
  showConfirmation({
    form,
    panel: $('[data-booking-confirm]'),
    state,
    zone: ZONES.find((z) => z.id === state.zone),
    occasion: OCCASIONS.find((o) => o.id === state.occasion),
    preorderTotal: lines.length ? formatCedi(orderTotal(lines)) : '',
    onEdit: () => { requested = false; renderPlaceCard(); },
  });
  $('[data-booking-status]').textContent = t('booking.requested');
}

export function initBooking() {
  const form = $('[data-booking-form]');
  const days = upcomingDays(HOURS, new Date(), DAYS_AHEAD);
  const firstOpen = days.find((d) => !d.closed && timeSlots(HOURS, d.iso).length > 0);
  state = Object.freeze({ ...state, date: firstOpen?.iso ?? '' });

  const pinZone = startRotation($('[data-booking-visual]'));
  const showWeekOf = createCalendar(days);
  let lastZone = state.zone;
  let lastDate = null;
  buildZones();
  buildOccasions();
  $('[data-house-notes]').replaceChildren(...HOUSE_NOTES.map((note) => h('li', { text: note })));

  const render = () => {
    if (state.date !== lastDate) { lastDate = state.date; buildTimes(state.date); }
    syncPressed('.day-chip', (b) => b.dataset.iso === state.date);
    syncPressed('.time-chip', (b) => b.dataset.time === state.time);
    syncPressed('.zone', (b) => b.dataset.zone === state.zone);
    syncPressed('.occasion-chip', (b) => b.dataset.occasion === state.occasion);
    $('[data-guests]').textContent = String(state.guests);
    $('[data-guests-unit]').textContent = t(state.guests === 1 ? 'booking.guest' : 'booking.guests');
    $('[data-large-party]').hidden = state.guests < LARGE_PARTY;
    renderPlaceCard();
    refreshErrors();
    if (state.zone !== lastZone) { lastZone = state.zone; pinZone(state.zone); }
  };
  listeners.push(render);
  subscribe(() => { renderPreorder(); renderPlaceCard(); });
  bindInputs(form);
  form.addEventListener('submit', (e) => { e.preventDefault(); submit(form); });

  showWeekOf(state.date);
  render();
  renderPreorder();
}
