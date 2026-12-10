// Opening-hours logic. Accra is on UTC with no daylight saving, so all maths uses UTC
// getters: the "open now" pill is correct for any visitor's timezone.

const MINUTES_PER_DAY = 1440;
const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function toMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function formatClock(minutes) {
  const m = ((minutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

/** Window for a weekday in minutes from that day's midnight; close may exceed 1440. */
function windowFor(hours, weekday) {
  const day = hours[weekday];
  if (!day) return null;
  const open = toMinutes(day.open);
  const rawClose = toMinutes(day.close);
  return { open, close: rawClose <= open ? rawClose + MINUTES_PER_DAY : rawClose };
}

const minutesOfDay = (date) => date.getUTCHours() * 60 + date.getUTCMinutes();
const isoDay = (date) => date.toISOString().slice(0, 10);

export function openState(hours, now) {
  const weekday = now.getUTCDay();
  const m = minutesOfDay(now);

  const yesterday = windowFor(hours, (weekday + 6) % 7);
  if (yesterday && yesterday.close > MINUTES_PER_DAY && m < yesterday.close - MINUTES_PER_DAY) {
    return { open: true, until: formatClock(yesterday.close) };
  }

  const today = windowFor(hours, weekday);
  if (today && m >= today.open && m < today.close) return { open: true, until: formatClock(today.close) };
  if (today && m < today.open) return { open: false, opensAt: formatClock(today.open), day: 'today' };

  for (let k = 1; k <= 7; k += 1) {
    const next = windowFor(hours, (weekday + k) % 7);
    if (next) {
      return { open: false, opensAt: formatClock(next.open), day: k === 1 ? 'tomorrow' : DAY_SHORT[(weekday + k) % 7] };
    }
  }
  return { open: false, opensAt: null, day: null };
}

export function upcomingDays(hours, from, count) {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate() + i));
    const weekday = d.getUTCDay();
    return {
      iso: isoDay(d),
      label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : DAY_SHORT[weekday],
      dayNum: d.getUTCDate(),
      month: MONTH_SHORT[d.getUTCMonth()],
      closed: !hours[weekday],
    };
  });
}

/**
 * Bookable start times for a day. Last seating is `lastSeating` minutes before close;
 * same-day slots need `notice` minutes and snap up to the next `step`.
 */
export function timeSlots(hours, iso, { now = new Date(), step = 30, lastSeating = 90, notice = 30 } = {}) {
  const win = windowFor(hours, new Date(`${iso}T00:00:00Z`).getUTCDay());
  if (!win) return [];
  let start = win.open;
  if (iso === isoDay(now)) {
    start = Math.max(start, Math.ceil((minutesOfDay(now) + notice) / step) * step);
  }
  const slots = [];
  for (let t = start; t <= win.close - lastSeating; t += step) slots.push(formatClock(t));
  return slots;
}
