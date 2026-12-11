export const SLOTS = ['Morning (fasting)', 'After breakfast', 'After lunch', 'After dinner'];

export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);

/** sameDay = the user's other readings on that date */
export function validate({ date, slot, value }, sameDay = [], now = today()) {
  if (value === '' || value === undefined || value === null) return 'Please enter a glucose value.';
  const n = Number(value);
  if (!Number.isInteger(n) || n < 40 || n > 600) return 'Value must be between 40 and 600 mg/dl.';
  if (!isDate(date)) return 'Please choose a valid date.';
  if (date > now) return 'Date cannot be in the future.';
  if (!SLOTS.includes(slot)) return 'Please select a time slot.';
  if (sameDay.length >= 4) return 'You can add only 4 readings per day.';
  if (sameDay.some((r) => r.slot === slot)) return `You already have an ${slot} reading for this date.`.replace('an Morning', 'a Morning');
  return null;
}

export function range(type, date) {
  const [y, m] = date.split('-').map(Number);
  const iso = (year, month, day) => new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
  if (type === 'daily') return [date, date];
  if (type === 'mtd') return [iso(y, m - 1, 1), date];
  return [iso(y, m - 2, 1), iso(y, m - 1, 0)]; // previous month
}

export function stats(readings) {
  const v = readings.map((r) => r.value);
  if (!v.length) return { count: 0, highest: null, lowest: null, average: null };
  const average = Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10;
  return { count: v.length, highest: Math.max(...v), lowest: Math.min(...v), average };
}
