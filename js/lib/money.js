const CEDI = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/**
 * Format an amount in Ghana cedis, e.g. 2760 -> "GH₵ 2,760".
 * @param {number} amount
 * @returns {string}
 */
export function formatCedi(amount) {
  return `GH₵ ${CEDI.format(Math.round(amount))}`;
}
