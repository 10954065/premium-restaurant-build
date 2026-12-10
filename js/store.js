// Shared, immutable order state. The hero dialog, "Set your own table" and the booking form
// all read from and write to this store; subscribers re-render on every change.
import { addItem, removeItem } from './lib/order.js';

let order = Object.freeze({});
const listeners = new Set();

const commit = (next, change) => {
  order = Object.freeze(next);
  listeners.forEach((fn) => fn(order, change));
};

export const getOrder = () => order;
export const add = (id) => commit(addItem(order, id), { type: 'add', id });
export const remove = (id) => commit(removeItem(order, id), { type: 'remove', id });
export const clear = () => commit({}, { type: 'clear' });

/** Subscribe to order changes; returns an unsubscribe function. */
export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
