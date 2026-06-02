/**
 * Bank-agnostic SMS parser router.
 *
 * Detects the bank from the SMS content (looks for "HDFC" / "SBI" tokens),
 * dispatches to the right parser, returns a normalized ParsedTransaction.
 *
 * Why not detect from sender ID? Because Expo Go doesn't expose sender — only
 * the body. In the native Kotlin receiver (sub-batch 2) we'll get both and
 * prefer sender. For now, body content is reliable enough.
 */
import { parseHdfc } from './hdfc';
import { parseSbi } from './sbi';
import type { ParserResult } from './types';

export function parseSms(raw: string): ParserResult {
  const upper = raw.toUpperCase();

  if (upper.includes('HDFC')) return parseHdfc(raw);
  if (upper.includes('SBI')) return parseSbi(raw);

  return { ok: false, reason: 'unknown bank — only HDFC + SBI parsers in v1' };
}

export { parseHdfc, parseSbi };
export type { ParsedTransaction, ParserResult } from './types';
