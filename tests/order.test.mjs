import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addItem, removeItem, orderLines, orderTotal, itemCount } from '../js/lib/order.js';
import { formatCedi } from '../js/lib/money.js';

const dishes = {
  jollof: { id: 'jollof', name: 'Lobster Jollof', price: 890 },
  duck: { id: 'duck', name: 'Peking Duck', price: 980 },
};

test('addItem returns a new order and never mutates the original', () => {
  const empty = Object.freeze({});
  const once = addItem(empty, 'jollof');
  const twice = addItem(once, 'jollof');
  assert.deepEqual(empty, {});
  assert.deepEqual(once, { jollof: 1 });
  assert.deepEqual(twice, { jollof: 2 });
});

test('removeItem decrements, then drops the dish at zero', () => {
  const order = Object.freeze({ jollof: 2, duck: 1 });
  assert.deepEqual(removeItem(order, 'jollof'), { jollof: 1, duck: 1 });
  assert.deepEqual(removeItem(order, 'duck'), { jollof: 2 });
  assert.deepEqual(removeItem(order, 'missing'), order);
});

test('orderLines skips unknown dishes and computes line totals', () => {
  const lines = orderLines({ jollof: 2, ghost: 3, duck: 1 }, dishes);
  assert.deepEqual(lines, [
    { id: 'jollof', name: 'Lobster Jollof', qty: 2, price: 890, lineTotal: 1780 },
    { id: 'duck', name: 'Peking Duck', qty: 1, price: 980, lineTotal: 980 },
  ]);
  assert.equal(orderTotal(lines), 2760);
  assert.equal(itemCount({ jollof: 2, duck: 1 }), 3);
});

test('formatCedi groups thousands and rounds', () => {
  assert.equal(formatCedi(2760), 'GH₵ 2,760');
  assert.equal(formatCedi(99.6), 'GH₵ 100');
  assert.equal(formatCedi(0), 'GH₵ 0');
});
