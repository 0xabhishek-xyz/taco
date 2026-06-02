/**
 * Shared parser helpers.
 */

/**
 * Parse a captured "Rs.XX,XXX.50" string to paise (integer).
 *   "1,250"     → 125000
 *   "1,250.50"  → 125050
 *   "670.00"    → 67000
 */
export const parseAmount = (raw: string | undefined): number => {
  if (!raw) return NaN;
  const cleaned = raw.replace(/,/g, '');
  const n = Number.parseFloat(cleaned);
  if (!Number.isFinite(n)) return NaN;
  return Math.round(n * 100);
};

/**
 * Parse an SMS date stamp into unix ms.
 * Accepts: "24-05-26", "24/05/2026", "24-MAY-2026", "24 May 26", etc.
 * Returns null if unparseable; caller falls back to Date.now().
 *
 * Assumes IST (the only timezone we care about for Indian bank SMS).
 */
export const parseSmsDate = (raw: string | undefined): number | null => {
  if (!raw) return null;

  // Normalize separators
  const cleaned = raw.replace(/\s+/g, ' ').replace(/[\/]/g, '-').trim();

  // Try ISO-like dd-mm-yy or dd-mm-yyyy
  const numeric = cleaned.match(/^(\d{1,2})-(\d{1,2})-(\d{2,4})$/);
  if (numeric) {
    const dd = Number(numeric[1]);
    const mm = Number(numeric[2]);
    let yyyy = Number(numeric[3]);
    if (yyyy < 100) yyyy += 2000;
    // Construct in IST (UTC+5:30) by interpreting as local date
    const d = new Date(yyyy, mm - 1, dd, 12, 0, 0);
    return d.getTime();
  }

  // dd-MON-yyyy
  const monStr = cleaned.match(/^(\d{1,2})-([A-Za-z]{3})-(\d{2,4})$/);
  if (monStr) {
    const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    const dd = Number(monStr[1]);
    const mm = months.indexOf(monStr[2]!.toLowerCase());
    if (mm < 0) return null;
    let yyyy = Number(monStr[3]);
    if (yyyy < 100) yyyy += 2000;
    const d = new Date(yyyy, mm, dd, 12, 0, 0);
    return d.getTime();
  }

  return null;
};
