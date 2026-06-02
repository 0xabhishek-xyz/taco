/**
 * SBI bank SMS parser.
 *
 * Same pattern-router approach as HDFC. SBI tends to use "Dear Customer"
 * prefix and "-SBI" suffix; many variants over the years.
 */
import { parseAmount, parseSmsDate } from './shared';
import type { ParsedTransaction, ParserResult } from './types';

interface Pattern {
  name: ParsedTransaction['smsType'];
  direction: ParsedTransaction['direction'];
  regex: RegExp;
}

const PATTERNS: Pattern[] = [
  // Card debit: "Rs.500.00 debited from your SBI A/c xx1234 at MERCHANT NAME on 24-05-26"
  {
    name: 'card_debit',
    direction: 'debit',
    regex:
      /Rs\.?\s*([\d,]+(?:\.\d+)?)\s+(?:debited|debit)\s+from\s+(?:your\s+)?SBI\s+A\/c\s+\W*(\d{4})(?:.*?(?:at|to)\s+([^.]+?))?(?:.*?on\s+(\d{1,2}[-/]\w{3}[-/]\d{2,4}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4}))?/i,
  },

  // UPI sent: "Rs.X transferred from SBI A/c xx1234 to UPI:abc@bank on 24-05-26"
  {
    name: 'upi_sent',
    direction: 'debit',
    regex:
      /Rs\.?\s*([\d,]+(?:\.\d+)?)\s+(?:transferred|trf|sent)\s+from\s+(?:your\s+)?SBI\s+A\/c\s+\W*(\d{4}).*?to\s+(?:UPI:)?([\w.@\-]+).*?(?:on\s+(\d{1,2}[-/]\d{1,2}[-/]\d{2,4}))?/i,
  },

  // ATM withdrawal: "Rs.X withdrawn from SBI A/c xx1234 at ATM on 24-05-26"
  {
    name: 'atm_withdrawal',
    direction: 'debit',
    regex:
      /Rs\.?\s*([\d,]+(?:\.\d+)?)\s+(?:withdrawn|WDL)\s+(?:from\s+)?(?:your\s+)?SBI\s+A\/c\s+\W*(\d{4}).*?(?:on\s+(\d{1,2}[-/]\d{1,2}[-/]\d{2,4}))?/i,
  },

  // Reversal / refund
  {
    name: 'reversal',
    direction: 'credit',
    regex:
      /Rs\.?\s*([\d,]+(?:\.\d+)?)\s+(?:reversed|refunded|credited\s+back).*?SBI.*?A\/c\s+\W*(\d{4})/i,
  },

  // Credit
  {
    name: 'neft_credit',
    direction: 'credit',
    regex:
      /Rs\.?\s*([\d,]+(?:\.\d+)?)\s+(?:credited|credit)\s+to\s+(?:your\s+)?SBI\s+A\/c\s+\W*(\d{4})(?:.*?from\s+([\w.@\-\s]+?))?(?:.*?on\s+(\d{1,2}[-/]\d{1,2}[-/]\d{2,4}))?/i,
  },
];

export function parseSbi(raw: string): ParserResult {
  for (const p of PATTERNS) {
    const m = raw.match(p.regex);
    if (!m) continue;

    const amount = parseAmount(m[1]);
    if (!Number.isFinite(amount) || amount <= 0) {
      return { ok: false, reason: `sbi: amount parse failed for "${m[1]}"` };
    }

    const accountHint = m[2] ?? null;
    const merchantHint = (m[3] ?? null)?.trim() || null;
    const occurredAt = parseSmsDate(m[4]) ?? Date.now();

    return {
      ok: true,
      parsed: {
        bank: 'SBI',
        amount,
        direction: p.direction,
        merchantHint,
        accountHint,
        occurredAt,
        rawSms: raw,
        smsType: p.name,
      },
    };
  }

  return { ok: false, reason: 'sbi: no pattern matched' };
}
