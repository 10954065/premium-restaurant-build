// The "Merci" panel that takes the form's place once a request is valid: what we have, a reference
// the guest can quote, a WhatsApp message to the house already written, a calendar file to keep,
// and a way back to change the details.
import { h } from '../dom.js';
import { BRAND } from '../data.js';
import { bookingReference, longDate, partyWords, reservationIcs, reservationMessage, whatsappLink } from '../lib/reservation.js';
import { t, LANG } from '../i18n.js';

let calendarUrl = '';
const releaseCalendar = () => {
  if (calendarUrl) URL.revokeObjectURL(calendarUrl);
  calendarUrl = '';
};

function calendarLink(state, zone, ref) {
  releaseCalendar();
  const ics = reservationIcs({ ...state, zoneName: zone.name, ref, address: BRAND.address, now: new Date(), lang: LANG });
  calendarUrl = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  return h('a', { class: 'btn btn--quiet', href: calendarUrl, download: `${ref}.ics` }, [t('confirm.calendar')]);
}

/** WhatsApp is how Accra confirms a table: open a chat with the house, the request already typed. */
function whatsappButton(state, zone, occasion, ref) {
  const text = reservationMessage({ ...state, ref, zoneName: zone.name, occasion: occasion?.label ?? '' }, LANG);
  const href = whatsappLink(BRAND.whatsapp, text);
  if (!href) return null;
  return h('a', { class: 'btn btn--whatsapp', href, target: '_blank', rel: 'noopener', 'aria-describedby': 'whatsapp-hint' }, [
    h('span', { class: 'btn__wa', 'aria-hidden': 'true' }),
    t('confirm.whatsapp'),
  ]);
}

function occasionLine(occasion) {
  if (!occasion) return null;
  const key = occasion.id === 'proposal' ? 'confirm.discreet' : 'confirm.occasion';
  return h('p', { class: 'confirm__note', text: t(key, { occasion: occasion.noted }) });
}

/**
 * @param {{ form: HTMLFormElement, panel: HTMLElement, state: object, zone: object,
 *   occasion?: object, preorderTotal?: string, onEdit: () => void }} opts
 */
export function showConfirmation({ form, panel, state, zone, occasion, preorderTotal, onEdit }) {
  const ref = bookingReference(state);
  const firstName = state.name.trim().split(/\s+/)[0];
  const title = h('h3', { class: 'confirm__title', tabindex: '-1' }, [h('span', { lang: 'fr', text: 'Merci' }), `, ${firstName}.`]);
  const edit = () => {
    releaseCalendar();
    panel.hidden = true;
    form.hidden = false;
    onEdit();
    form.querySelector('[type="submit"]').focus();
  };
  const lede = t('confirm.lede', {
    party: partyWords(state.guests, LANG), date: longDate(state.date, LANG), time: state.time, where: zone.where,
  });

  panel.replaceChildren(h('div', { class: 'confirm' }, [
    h('p', { class: 'kicker', lang: 'fr', text: 'Votre réservation' }),
    title,
    h('p', { class: 'confirm__lede', text: lede }),
    h('p', { text: t('confirm.call', { phone: state.phone.trim() }) }),
    occasionLine(occasion),
    state.notes.trim() && h('p', { class: 'confirm__note', text: t('confirm.note') }),
    preorderTotal && h('p', { class: 'confirm__note', text: t('confirm.preorder', { total: preorderTotal }) }),
    h('dl', { class: 'confirm__ref' }, [h('dt', { text: t('confirm.ref') }), h('dd', { text: ref })]),
    h('div', { class: 'confirm__actions' }, [
      whatsappButton(state, zone, occasion, ref),
      calendarLink(state, zone, ref),
      h('button', { class: 'btn btn--quiet', type: 'button', text: t('confirm.edit'), onclick: edit }),
    ]),
    h('p', { class: 'confirm__hint', id: 'whatsapp-hint', text: t('confirm.whatsappHint') }),
    h('p', { class: 'booking__note', text: t('confirm.demo') }),
  ]));
  form.hidden = true;
  panel.hidden = false;
  panel.scrollIntoView({ block: 'start' });
  title.focus({ preventScroll: true });
}
