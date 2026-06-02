/**
 * Indian rupee formatting.
 *
 * All amounts in Taco are stored in PAISE (integer). Use these helpers
 * at the UI boundary to convert to / from rupees and to render with the
 * Indian lakhs/crores grouping (₹1,25,000 — NOT ₹125,000).
 */

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrCompact = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  notation: 'compact',
  maximumFractionDigits: 1,
});

const paisaToRupee = (paise: number) => paise / 100;
const rupeeToPaisa = (rupees: number) => Math.round(rupees * 100);

/**
 * Format paise as a rupee string with the Indian grouping.
 *   formatINR(12500000) → "₹1,25,000"
 */
export const formatINR = (paise: number): string => inr.format(paisaToRupee(paise));

/**
 * Compact form for large totals.
 *   formatINRCompact(12500000) → "₹1.25L"
 */
export const formatINRCompact = (paise: number): string =>
  inrCompact.format(paisaToRupee(paise));

/**
 * Parse a user-entered rupee string (digits only or with decimals) to paise.
 *   parseRupees("1250.50") → 125050
 *   parseRupees("1,250")   → 125000
 *   parseRupees("")        → 0
 */
export const parseRupees = (input: string): number => {
  const cleaned = input.replace(/[^0-9.]/g, '');
  if (!cleaned) return 0;
  const n = Number.parseFloat(cleaned);
  if (!Number.isFinite(n) || n < 0) return 0;
  return rupeeToPaisa(n);
};

export { paisaToRupee, rupeeToPaisa };
