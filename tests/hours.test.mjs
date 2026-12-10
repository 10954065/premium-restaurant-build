import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openState, upcomingDays, timeSlots, toMinutes, formatClock } from '../js/lib/hours.js';

// Weekday keys follow Date#getUTCDay(): 0 = Sunday. Accra runs on UTC all year.
const HOURS = {
  0: { open: '11:00', close: '22:30' },
  1: null, // closed Mondays in this fixture
  2: { open: '12:00', close: '23:00' },
  3: { open: '12:00', close: '23:00' },
  4: { open: '12:00', close: '23:00' },
  5: { open: '12:00', close: '00:30' }, // Friday runs past midnight
  6: { open: '12:00', close: '00:30' },
};

const at = (iso) => new Date(iso);

test('toMinutes and formatClock round-trip, wrapping past midnight', () => {
  assert.equal(toMinutes('12:30'), 750);
  assert.equal(formatClock(750), '12:30');
  assert.equal(formatClock(1470), '00:30');
});

test('open during normal hours reports the closing time', () => {
  // 2026-12-09 is a Wednesday
  assert.deepEqual(openState(HOURS, at('2026-12-09T19:00:00Z')), { open: true, until: '23:00' });
});

test('Friday late hours stay open after midnight into Saturday', () => {
  // 2026-12-12 00:10 UTC is Saturday, still inside Friday's window
  assert.deepEqual(openState(HOURS, at('2026-12-12T00:10:00Z')), { open: true, until: '00:30' });
});

test('before opening reports opening later today', () => {
  assert.deepEqual(openState(HOURS, at('2026-12-09T09:00:00Z')), { open: false, opensAt: '12:00', day: 'today' });
});

test('after closing skips closed days to the next opening', () => {
  // Sunday 23:00 -> Monday closed -> Tuesday 12:00
  assert.deepEqual(openState(HOURS, at('2026-12-13T23:00:00Z')), { open: false, opensAt: '12:00', day: 'Tue' });
});

test('upcomingDays labels today/tomorrow and flags closed days', () => {
  const days = upcomingDays(HOURS, at('2026-12-13T10:00:00Z'), 3);
  assert.deepEqual(
    days.map((d) => [d.iso, d.label, d.closed]),
    [
      ['2026-12-13', 'Today', false],
      ['2026-12-14', 'Tomorrow', true],
      ['2026-12-15', 'Tue', false],
    ],
  );
});

test('timeSlots stop 90 minutes before close and drop past times today', () => {
  const future = timeSlots(HOURS, '2026-12-16', { now: at('2026-12-09T10:00:00Z') });
  assert.equal(future[0], '12:00');
  assert.equal(future.at(-1), '21:30');

  const today = timeSlots(HOURS, '2026-12-09', { now: at('2026-12-09T18:05:00Z') });
  assert.equal(today[0], '19:00'); // needs 30 min notice, rounded up to the next slot

  const lateNight = timeSlots(HOURS, '2026-12-11', { now: at('2026-12-09T10:00:00Z') });
  assert.equal(lateNight.at(-1), '23:00');

  assert.deepEqual(timeSlots(HOURS, '2026-12-14', { now: at('2026-12-09T10:00:00Z') }), []);
});
