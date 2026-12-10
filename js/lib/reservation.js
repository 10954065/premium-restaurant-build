// Pure helpers for the reservation: services, written dates, the reference and a calendar file.
// Accra keeps UTC all year, so every date here is built and read in UTC.

const LUNCH_ENDS = '16:00';
const DINNER_STARTS = '18:00';
const EARLY_HOURS_END = '05:00'; // slots after midnight still belong to dinner
const SITTING_MINUTES = 120;
const WORDS = {
  en: {
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    party: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'],
  },
  fr: {
    days: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
    months: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
    party: ['zéro', 'une personne', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze'],
  },
};
const words = (lang) => WORDS[lang] ?? WORDS.en;

const SERVICES = [
  { id: 'lunch', label: 'Lunch', fr: 'Déjeuner', has: (t) => t >= EARLY_HOURS_END && t < LUNCH_ENDS },
  { id: 'afternoon', label: 'Afternoon', fr: 'Après-midi', has: (t) => t >= LUNCH_ENDS && t < DINNER_STARTS },
  { id: 'dinner', label: 'Dinner', fr: 'Dîner', has: (t) => t >= DINNER_STARTS || t < EARLY_HOURS_END },
];

/** Group "HH:MM" slots by service (lunch, afternoon, dinner), leaving out services with no slots. */
export function servicesFor(slots) {
  return SERVICES
    .map(({ has, ...service }) => ({ ...service, times: slots.filter(has) }))
    .filter((s) => s.times.length > 0);
}

const utcDate = (iso) => new Date(`${iso}T00:00:00Z`);

/** "2026-12-11" → "Friday 11 December" / "vendredi 11 décembre" (and "1er" for the first, in French). */
export function longDate(iso, lang = 'en') {
  const d = utcDate(iso);
  const w = words(lang);
  const day = d.getUTCDate();
  const num = lang === 'fr' && day === 1 ? '1er' : String(day);
  return `${w.days[d.getUTCDay()]} ${num} ${w.months[d.getUTCMonth()]}`;
}

/** Small parties in words ("a table for two"), larger ones in figures. */
export const partyWords = (n, lang = 'en') => words(lang).party[n] ?? String(n);

/** A reference the guest can quote: KORA-MMDD-HHMM-GG. Same request, same reference. */
export function bookingReference({ date, time, guests }) {
  return `KORA-${date.slice(5).replace('-', '')}-${time.replace(':', '')}-${String(guests).padStart(2, '0')}`;
}

/** RFC 5545 text escaping: backslash, semicolon, comma and newlines. */
const icsText = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const icsStamp = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

const ICS_TEXT = {
  en: {
    summary: (zone) => `Table at KORA · ${zone}`,
    description: (party, name, ref) => `Table for ${party}, under ${name}. Reference ${ref}. Requested, awaiting confirmation.`,
    party: (n) => `${n} ${n === 1 ? 'guest' : 'guests'}`,
  },
  fr: {
    summary: (zone) => `Table chez KORA · ${zone}`,
    description: (party, name, ref) => `Table pour ${party}, au nom de ${name}. Référence ${ref}. Demande en attente de confirmation.`,
    party: (n) => `${n} ${n === 1 ? 'convive' : 'convives'}`,
  },
};

/** A one-event calendar file for the reservation, starting at the booked time for two hours. */
export function reservationIcs({ date, time, guests, zoneName, name, ref, address, now, lang = 'en' }) {
  const text = ICS_TEXT[lang] ?? ICS_TEXT.en;
  const start = new Date(`${date}T${time}:00Z`);
  const end = new Date(start.getTime() + SITTING_MINUTES * 60_000);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//KORA Accra//Reservations//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${ref}@kora.example`,
    `DTSTAMP:${icsStamp(now)}`,
    `DTSTART:${icsStamp(start)}`,
    `DTEND:${icsStamp(end)}`,
    `SUMMARY:${icsText(text.summary(zoneName))}`,
    `LOCATION:${icsText(address)}`,
    `DESCRIPTION:${icsText(text.description(text.party(guests), name, ref))}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

/** A wa.me link that opens a chat with `number` (any formatting) and `text` already typed. */
export function whatsappLink(number, text) {
  const digits = String(number ?? '').replace(/\D/g, '');
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}` : '';
}

const MESSAGE_TEXT = {
  en: {
    open: 'Good evening, KORA.',
    ask: (party, date, time, zone) => `I would like to request a table for ${party} on ${date} at ${time} (${zone}).`,
    occasion: (o) => `Occasion: ${o}`,
    note: (n) => `Note: ${n}`,
    ref: (r) => `Reference ${r}`,
  },
  fr: {
    open: 'Bonsoir KORA.',
    ask: (party, date, time, zone) => `Je souhaiterais réserver une table pour ${party} le ${date} à ${time} (${zone}).`,
    occasion: (o) => `Occasion : ${o}`,
    note: (n) => `Note : ${n}`,
    ref: (r) => `Référence ${r}`,
  },
};

/** The request a guest sends on WhatsApp, one fact per line, signed with their name. */
export function reservationMessage({ ref, name, guests, date, time, zoneName, occasion = '', notes = '' }, lang = 'en') {
  const m = MESSAGE_TEXT[lang] ?? MESSAGE_TEXT.en;
  return [
    `${m.open} ${m.ask(partyWords(guests, lang), longDate(date, lang), time, zoneName)}`,
    occasion && m.occasion(occasion),
    notes.trim() && m.note(notes.trim()),
    m.ref(ref),
    name.trim(),
  ].filter(Boolean).join('\n');
}
