/**
 * Normalize a merchant name for fuzzy matching.
 *
 *   "Mahmood Tea Stall"  →  "mahmood tea stall"
 *   "HP PETROL  PUMP"    →  "hp petrol pump"
 *   "Swiggy Order #1234" →  "swiggy order 1234"
 */
export const normalizeMerchantName = (raw: string): string =>
  raw
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Short alphanumeric "initial" — first letter of each word, max 2 chars.
 *   "Mahmood Tea Stall" → "MT"
 *   "swiggy"            → "S"
 */
export const initials = (raw: string): string => {
  const words = raw.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '?';
  if (words.length === 1) return words[0]!.charAt(0).toUpperCase();
  return (words[0]!.charAt(0) + words[1]!.charAt(0)).toUpperCase();
};
