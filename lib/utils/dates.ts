/**
 * Date helpers — Taco.
 *
 * The whole app pretends to live in IST. We never show times in another
 * timezone (single-user, India-first). Storage uses Date.now() (UTC ms)
 * but display always formats in IST.
 */
import {
  addDays,
  endOfDay,
  format,
  isSameDay,
  isToday,
  isYesterday,
  startOfDay,
  subDays,
} from 'date-fns';

/**
 * Today's date at 00:00 local — useful as a "selected day" anchor.
 */
export const today = (): Date => startOfDay(new Date());

/**
 * Format the date strip pill — three-letter day + day number.
 *   stripLabel(new Date('2026-05-25')) → { dow: 'mon', day: '25' }
 */
export const stripLabel = (d: Date) => ({
  dow: format(d, 'EEE').toLowerCase(),
  day: format(d, 'd'),
});

/**
 * Date strip — 21 days centered on `anchor` (10 before, anchor, 10 after).
 * Future days included so user can plan/log ahead.
 */
export const dateStrip = (anchor: Date, before = 14, after = 7): Date[] => {
  const days: Date[] = [];
  for (let i = -before; i <= after; i++) {
    days.push(addDays(anchor, i));
  }
  return days;
};

/**
 * Human-friendly relative header above the transaction list.
 *   "today" / "yesterday" / "mon 25 may"
 */
export const dayHeader = (d: Date): string => {
  if (isToday(d)) return 'today';
  if (isYesterday(d)) return 'yesterday';
  return format(d, 'EEE d MMM').toLowerCase();
};

/**
 * Short time label for a transaction row, e.g. "9:28 am".
 */
export const timeLabel = (ts: number): string => format(new Date(ts), 'h:mm a').toLowerCase();

/**
 * [start, end] of a day as unix ms — used to filter Drizzle queries by occurredAt.
 */
export const dayRange = (d: Date): { start: number; end: number } => ({
  start: startOfDay(d).getTime(),
  end: endOfDay(d).getTime(),
});

export { addDays, isSameDay, subDays };
