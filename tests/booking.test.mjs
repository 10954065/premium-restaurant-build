import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizePhone, validateBooking } from '../js/lib/booking-rules.js';
import { clamp, wrapIndex, progressWithin, nearestIndexForAngle, wrapDegrees, spinVelocity } from '../js/lib/motion.js';

test('normalizePhone accepts Ghana local and international formats', () => {
  assert.equal(normalizePhone('024 123 4567'), '+233241234567');
  assert.equal(normalizePhone('+233 24-123-4567'), '+233241234567');
  assert.equal(normalizePhone('233241234567'), '+233241234567');
  assert.equal(normalizePhone('+44 7700 900123'), '+447700900123');
  assert.equal(normalizePhone('12345'), null);
  assert.equal(normalizePhone(''), null);
});

const valid = { date: '2026-12-16', time: '19:30', guests: 4, name: 'Ama Mensah', phone: '0241234567', zone: 'terrace' };

test('validateBooking passes a complete request', () => {
  assert.deepEqual(validateBooking(valid), { ok: true, errors: {} });
});

test('validateBooking reports each missing or bad field', () => {
  const result = validateBooking({ ...valid, time: '', guests: 0, name: ' A ', phone: '999' });
  assert.equal(result.ok, false);
  assert.deepEqual(Object.keys(result.errors).sort(), ['guests', 'name', 'phone', 'time']);
});

test('motion helpers clamp, wrap and map progress', () => {
  assert.equal(clamp(5, 0, 1), 1);
  assert.equal(wrapIndex(-1, 8), 7);
  assert.equal(wrapIndex(9, 8), 1);
  assert.equal(progressWithin(150, 100, 200), 0.25);
  assert.equal(progressWithin(0, 100, 200), 0);
  assert.equal(progressWithin(100, 100, 0), 1);
  assert.equal(nearestIndexForAngle(-95, 8), 2); // 8 seats = 45deg each
  assert.equal(nearestIndexForAngle(20, 8), 0);
  assert.equal(nearestIndexForAngle(30, 8), 7);
});

test('wrapDegrees takes the short way across the ±180° seam', () => {
  assert.equal(wrapDegrees(10), 10);
  assert.equal(wrapDegrees(350), -10); // pointer crossed from -179° to +171°
  assert.equal(wrapDegrees(-350), 10);
  assert.equal(wrapDegrees(180), 180);
});

test('spinVelocity turns a drag step into degrees per frame, capped', () => {
  assert.equal(spinVelocity(4, 16, 24), 4); // a 60 fps step keeps its size
  assert.equal(spinVelocity(4, 32, 24), 2); // the same turn over two frames is half as fast
  assert.equal(spinVelocity(90, 16, 24), 24); // a wild fling is capped
  assert.equal(spinVelocity(-90, 16, 24), -24);
  assert.equal(spinVelocity(5, 0, 24), 5); // no time elapsed: treat as one frame
});
