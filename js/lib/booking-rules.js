const MAX_GUESTS = 20;
export const MAX_NOTES = 300;

/** Ghana numbers (024…, 233…, +233…) become +233…; other +country numbers pass through. */
export function normalizePhone(raw) {
  const s = String(raw ?? '').replace(/[\s\-().]/g, '');
  if (/^0\d{9}$/.test(s)) return `+233${s.slice(1)}`;
  if (/^233\d{9}$/.test(s)) return `+${s}`;
  if (/^\+\d{8,15}$/.test(s)) return s;
  return null;
}

export function validateBooking({ date, time, guests, name, phone, notes = '' }) {
  const errors = {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) errors.date = 'Pick a day';
  if (!/^\d{2}:\d{2}$/.test(time ?? '')) errors.time = 'Pick a time';
  if (!Number.isInteger(guests) || guests < 1 || guests > MAX_GUESTS) {
    errors.guests = `Choose 1 to ${MAX_GUESTS} guests`;
  }
  if (String(name ?? '').trim().length < 2) errors.name = 'Tell us your name';
  if (!normalizePhone(phone)) errors.phone = 'Enter a valid phone number, e.g. 024 123 4567';
  if (String(notes ?? '').length > MAX_NOTES) errors.notes = `Keep requests to ${MAX_NOTES} characters; we'll call to plan the rest`;
  return { ok: Object.keys(errors).length === 0, errors };
}
