import { test } from 'node:test';
import assert from 'node:assert/strict';
import { servicesFor, bookingReference, longDate, partyWords, reservationIcs, whatsappLink, reservationMessage } from '../js/lib/reservation.js';
import { validateBooking } from '../js/lib/booking-rules.js';
import { giftCode } from '../js/lib/gift.js';

test('servicesFor splits slots into lunch, afternoon and dinner, dropping an empty service', () => {
  assert.deepEqual(servicesFor(['12:00', '12:30', '15:30', '16:00', '17:30', '18:00', '20:00']).map((s) => [s.id, s.times]), [
    ['lunch', ['12:00', '12:30', '15:30']],
    ['afternoon', ['16:00', '17:30']],
    ['dinner', ['18:00', '20:00']],
  ]);
  assert.deepEqual(servicesFor(['00:00']).map((s) => s.id), ['dinner']); // after midnight is still dinner
  assert.deepEqual(servicesFor(['20:00', '20:30']).map((s) => s.id), ['dinner']);
  assert.deepEqual(servicesFor([]), []);
});

test('longDate and partyWords read like a written invitation', () => {
  assert.equal(longDate('2026-12-11'), 'Friday 11 December');
  assert.equal(longDate('2027-01-03'), 'Sunday 3 January');
  assert.equal(partyWords(1), 'one');
  assert.equal(partyWords(2), 'two');
  assert.equal(partyWords(12), 'twelve');
  assert.equal(partyWords(14), '14');
});

test('bookingReference is stable for the same request', () => {
  const req = { date: '2026-12-11', time: '20:00', guests: 2 };
  assert.equal(bookingReference(req), 'KORA-1211-2000-02');
  assert.equal(bookingReference(req), bookingReference({ ...req }));
});

test('reservationIcs builds a valid two-hour event in Accra time (UTC)', () => {
  const ics = reservationIcs({
    date: '2026-12-11', time: '20:00', guests: 2, zoneName: "Chef's Counter", name: 'Ama, Mensah',
    ref: 'KORA-1211-2000-02', address: 'Level 12, Airport City, Accra', now: new Date('2026-12-10T09:30:00Z'),
  });
  const lines = ics.split('\r\n');
  assert.equal(lines[0], 'BEGIN:VCALENDAR');
  assert.ok(lines.includes('DTSTART:20261211T200000Z'));
  assert.ok(lines.includes('DTEND:20261211T220000Z'));
  assert.ok(lines.includes('DTSTAMP:20261210T093000Z'));
  assert.ok(lines.includes('UID:KORA-1211-2000-02@kora.example'));
  assert.ok(lines.includes('LOCATION:Level 12\\, Airport City\\, Accra'), 'commas are escaped');
  assert.ok(ics.includes('Ama\\, Mensah'), 'guest name is escaped');
  assert.ok(!/[^\r]\n/.test(ics), 'every line ends in CRLF');
  assert.equal(lines.at(-2), 'END:VCALENDAR');
});

test('reservationIcs rolls the end time past midnight', () => {
  const ics = reservationIcs({ date: '2026-12-11', time: '23:00', guests: 4, zoneName: 'Lounge', name: 'Kofi', ref: 'R', address: 'A', now: new Date('2026-12-10T00:00:00Z') });
  assert.ok(ics.includes('DTEND:20261212T010000Z'));
});

test('validateBooking keeps special requests to a note, not an essay', () => {
  const base = { date: '2026-12-11', time: '20:00', guests: 2, name: 'Ama', phone: '024 123 4567' };
  assert.equal(validateBooking({ ...base, notes: 'No nuts, please' }).ok, true);
  assert.match(validateBooking({ ...base, notes: 'x'.repeat(301) }).errors.notes, /300/);
});

test('dates and party sizes read naturally in French too', () => {
  assert.equal(longDate('2026-12-11', 'fr'), 'vendredi 11 décembre');
  assert.equal(longDate('2027-01-01', 'fr'), 'vendredi 1er janvier'); // the first of the month is "1er"
  assert.equal(partyWords(2, 'fr'), 'deux');
  assert.equal(partyWords(1, 'fr'), 'une personne');
  assert.equal(partyWords(15, 'fr'), '15');
});

test('reservationIcs writes the event in the guest’s language', () => {
  const ics = reservationIcs({ date: '2026-12-11', time: '20:00', guests: 2, zoneName: 'Le Salon', name: 'Ama', ref: 'R', address: 'A', now: new Date('2026-12-10T00:00:00Z'), lang: 'fr' });
  assert.ok(ics.includes('SUMMARY:Table chez KORA · Le Salon'));
  assert.ok(ics.includes('DESCRIPTION:Table pour 2 convives\\, au nom de Ama.'));
});

test('whatsappLink keeps only the digits and encodes the message', () => {
  assert.equal(whatsappLink('+233 30 000 0000', 'Hi & bye?'), 'https://wa.me/233300000000?text=Hi%20%26%20bye%3F');
  assert.equal(whatsappLink('', 'x'), '', 'no number, no link');
});

test('reservationMessage writes the request the guest sends on WhatsApp', () => {
  const details = { ref: 'KORA-1211-2000-02', name: 'Ama Mensah', guests: 2, date: '2026-12-11', time: '20:00', zoneName: 'Sky Terrace', occasion: 'Anniversary', notes: 'No nuts' };
  const en = reservationMessage(details, 'en');
  assert.match(en, /^Good evening, KORA\./);
  assert.match(en, /table for two on Friday 11 December at 20:00 \(Sky Terrace\)/);
  assert.match(en, /Occasion: Anniversary/);
  assert.match(en, /Note: No nuts/);
  assert.match(en, /Reference KORA-1211-2000-02/);
  assert.match(en, /Ama Mensah$/);
  const fr = reservationMessage({ ...details, occasion: '', notes: '' }, 'fr');
  assert.match(fr, /^Bonsoir KORA\./);
  assert.match(fr, /table pour deux le vendredi 11 décembre à 20:00 \(Sky Terrace\)/);
  assert.doesNotMatch(fr, /Occasion|Note/);
});

test('giftCode is stable for the same voucher and changes with it', () => {
  const v = { amount: 1000, to: 'Akosua', from: 'Kwame' };
  assert.match(giftCode(v), /^KORA-GIFT-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/); // no I, L, O or U
  assert.equal(giftCode(v), giftCode({ ...v }));
  assert.notEqual(giftCode(v), giftCode({ ...v, to: 'Abena' }));
});
