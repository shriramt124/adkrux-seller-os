// Day 0 of the demo history is 26 Dec 2024; the last day is 25 Dec 2026 (index 729).
export const DAY0_UTC = Date.UTC(2024, 11, 26);
export const N_DAYS = 730;
export const LAST_DAY = N_DAYS - 1;
const DAY_MS = 86_400_000;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function dayToDate(day: number): Date {
  return new Date(DAY0_UTC + day * DAY_MS);
}

export function dayToISO(day: number): string {
  return dayToDate(day).toISOString().slice(0, 10);
}

export function isoToDay(iso: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (Number.isNaN(t)) return null;
  return Math.round((t - DAY0_UTC) / DAY_MS);
}

/** "26 Nov" */
export function fmtDayShort(day: number): string {
  const d = dayToDate(day);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

/** "26 Nov 2026" */
export function fmtDay(day: number): string {
  const d = dayToDate(day);
  return `${fmtDayShort(day)} ${d.getUTCFullYear()}`;
}

/** "26 Nov – 25 Dec 2026", or "25 Dec 2026" for a single day. */
export function fmtRange(start: number, end: number, withYear = true): string {
  if (start === end) return withYear ? fmtDay(start) : fmtDayShort(start);
  const a = dayToDate(start);
  const b = dayToDate(end);
  const left = a.getUTCFullYear() !== b.getUTCFullYear() && withYear ? fmtDay(start) : fmtDayShort(start);
  return `${left} – ${withYear ? fmtDay(end) : fmtDayShort(end)}`;
}

export function weekday(day: number): number {
  return dayToDate(day).getUTCDay();
}

/** "Mar 26", for chart axes that span many months. */
export function fmtMonthYear(day: number): string {
  const d = dayToDate(day);
  return `${MONTHS[d.getUTCMonth()]} ${String(d.getUTCFullYear()).slice(2)}`;
}
