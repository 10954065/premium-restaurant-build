// Gift voucher code: KORA-GIFT-XXXX-XXXX in Crockford base 32 (no I, L, O or U to misread).
// It is derived from the voucher's details, so the same voucher always prints the same code.
// A real voucher would get its code from the till once paid; this one only fills the demo card.

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const SEED_A = 0x811c9dc5;
const SEED_B = 0x9747b28c;

/** FNV-1a, 32-bit. */
function hash(text, seed) {
  let h = seed;
  for (const ch of text) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

const fourChars = (n) => Array.from({ length: 4 }, (_, i) => ALPHABET[(n >>> (i * 5)) & 31]).join('');

/** @param {{ amount: number, to?: string, from?: string }} voucher */
export function giftCode({ amount, to = '', from = '' }) {
  const key = [amount, to.trim().toLowerCase(), from.trim().toLowerCase()].join('|');
  return `KORA-GIFT-${fourChars(hash(key, SEED_A))}-${fourChars(hash(key, SEED_B))}`;
}
