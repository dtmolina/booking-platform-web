/**
 * Calendar dates are plain YYYY-MM-DD strings. Arithmetic runs in UTC so a
 * date never shifts with the browser's time zone.
 */
const DAY_MS = 86_400_000;

export function parseIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function toIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function isIsoDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return toIso(parseIso(value)) === value;
}

/** Today in the visitor's own time zone. */
export function todayIso(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(iso: string, days: number): string {
  return toIso(new Date(parseIso(iso).getTime() + days * DAY_MS));
}

export function diffDays(a: string, b: string): number {
  return Math.round((parseIso(a).getTime() - parseIso(b).getTime()) / DAY_MS);
}

/** 0 = Sunday ... 6 = Saturday. */
export function weekday(iso: string): number {
  return parseIso(iso).getUTCDay();
}

export function monthOf(iso: string): string {
  return iso.slice(0, 7);
}

export function addMonths(month: string, n: number): string {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return d.toISOString().slice(0, 7);
}

export function daysOfMonth(month: string): string[] {
  const first = `${month}-01`;
  const out: string[] = [];
  for (let d = first; monthOf(d) === month; d = addDays(d, 1)) out.push(d);
  return out;
}

/** Monday of the week that holds this date. */
export function startOfWeek(iso: string): string {
  return addDays(iso, -((weekday(iso) + 6) % 7));
}

const fmt = (opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...opts });
const long = fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const medium = fmt({ weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
const short = fmt({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const dayMonth = fmt({ day: 'numeric', month: 'short' });
const wdDayMonth = fmt({ weekday: 'short', day: 'numeric', month: 'short' });
const wdDayMonthLong = fmt({ weekday: 'short', day: 'numeric', month: 'long' });
const dayMonthYear = fmt({ day: 'numeric', month: 'short', year: 'numeric' });
const monthYear = fmt({ month: 'long', year: 'numeric' });
const wd = fmt({ weekday: 'short', day: 'numeric' });
const longNoYear = fmt({ weekday: 'long', day: 'numeric', month: 'long' });

const strip = (s: string) => s.replace(/,/g, '');

/** Saturday 13 June 2027 */
export const formatLong = (iso: string) => strip(long.format(parseIso(iso)));
/** Sat 13 June 2027 */
export const formatMedium = (iso: string) => strip(medium.format(parseIso(iso)));
/** Sat 13 Jun 2027 */
export const formatShort = (iso: string) => strip(short.format(parseIso(iso)));
/** 13 Jun */
export const formatDayMonth = (iso: string) => dayMonth.format(parseIso(iso));
/** Sat 13 Jun */
export const formatWdDayMonth = (iso: string) => strip(wdDayMonth.format(parseIso(iso)));
/** Fri 12 June */
export const formatWdDayMonthLong = (iso: string) => strip(wdDayMonthLong.format(parseIso(iso)));
/** 13 Jun 2027 */
export const formatDayMonthYear = (iso: string) => dayMonthYear.format(parseIso(iso));
/** June 2027 (takes YYYY-MM) */
export const formatMonth = (month: string) => monthYear.format(parseIso(`${month}-01`));
/** Mon 8 */
export const formatWdDay = (iso: string) => strip(wd.format(parseIso(iso)));
/** Saturday 13 June */
export const formatLongNoYear = (iso: string) => strip(longNoYear.format(parseIso(iso)));
