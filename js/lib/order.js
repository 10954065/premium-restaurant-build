// An order is a plain object { dishId: quantity }. Every function returns a new object.

export function addItem(order, id) {
  return { ...order, [id]: (order[id] || 0) + 1 };
}

export function removeItem(order, id) {
  const qty = order[id];
  if (!qty) return order;
  if (qty > 1) return { ...order, [id]: qty - 1 };
  const { [id]: _removed, ...rest } = order;
  return rest;
}

export function orderLines(order, dishesById) {
  return Object.entries(order)
    .filter(([id]) => dishesById[id])
    .map(([id, qty]) => {
      const { name, price } = dishesById[id];
      return { id, name, qty, price, lineTotal: price * qty };
    });
}

export function orderTotal(lines) {
  return lines.reduce((sum, line) => sum + line.lineTotal, 0);
}

export function itemCount(order) {
  return Object.values(order).reduce((sum, qty) => sum + qty, 0);
}
