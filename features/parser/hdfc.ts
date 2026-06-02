/**
 * HDFC bank SMS parser.
 *
 * Regex-per-pattern approach. Each pattern is independent + tested in isolation.
 * Real-world SMS formats vary by year, by customer segment, by message type.
 * Tune patterns against samples in samples/hdfc.txt.
 */
import { parseAmount, parseSmsDate } from './shared';
import type { ParsedTransaction, ParserResult } from './types';

// ----- Pattern detectors (in order — first match wins) ----------

interface Pattern {
  name: ParsedTransaction['smsType'];
  direction: ParsedTransaction['direction'];
  /**
   * If `regex` matches, capture groups should yield:
   *   1 = amount (digits + optional decimal)
   *   2 = account/card last 4 (optional, may be NULL)
   *   3 = merchant or upi-id (optional)
   *   4 = date (optional)
   */
  regex: RegExp;
}

const PATTERNS: Pattern[] = [
  // Card debit: "Spent Rs.670 on HDFC Bank Card xx4521 at HP PETROL PUMP on 24-05-26"
  {
    name: 'card_debit',
    direction: 'debit',
    regex:
      /Spent\s+Rs\.?\s*([\d,]+(?:\.\d+)?)\s+on\s+HDFC\s+Bank\s+Card\s+\w*?(\d{4})\s+at\s+([^.]+?)\s+on\s+(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})/i,
  },

  // UPI sent: "Sent Rs.500 from HDFC Bank A/c **5678 to abc@upi on 24-05-26"
  {
    name: 'upi_sent',
    direction: 'debit',
    regex:
      /Sent\s+Rs\.?\s*([\d,]+(?:\.\d+)?)\s+from\s+HDFC\s+Bank\s+A\/c\s+\W*(\d{4}).*?to\s+([\w.@\-]+).*?on\s+(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})/i,
  },

  // Generic debit (catch-all)
  {
    name: 'card_debit',
    direction: 'debit',
    regex:
      /Rs\.?\s*([\d,]+(?:\.\d+)?)\s+(?:debited|debit)\s+from\s+(?:HDFC[^.]*?)A\/c\s+\W*(\d{4})(?:.*?(?:to|at)\s+([^.]+?))?(?:.*?on\s+(\d{1,2}[-/]\d{1,2}[-/]\d{2,4}))?/i,
  },

  // ATM withdrawal: "Rs.5000 withdrawn from HDFC Bank A/c **5678 at ATM on 24-05-26"
  {
    name: 'atm_withdrawal',
    direction: 'debit',
    regex:
      /Rs\.?\s*([\d,]+(?:\.\d+)?)\s+(?:withdrawn|WDL|ATM[\s-]*WDL)\s+(?:from\s+)?HDFC[^.]*?A\/c\s+\W*(\d{4}).*?(?:on\s+(\d{1,2}[-/]\d{1,2}[-/]\d{2,4}))?/i,
  },

  // Reversal / refund: "Rs.500 has been reversed/credited back to HDFC Bank Card xx4521"
  {
    name: 'reversal',
    direction: 'credit',
    regex:
      /Rs\.?\s*([\d,]+(?:\.\d+)?)\s+has\s+been\s+(?:reversed|credited\s+back|refunded).*?HDFC.*?(?:Card|A\/c)\s+\W*(\d{4})/i,
  },

  // Credit (NEFT/IMPS/UPI received): "Rs.50000 credited to HDFC Bank A/c xx5678 on 24-05-26"
  {
    name: 'neft_credit',
    direction: 'credit',
    regex:
      /Rs\.?\s*([\d,]+(?:\.\d+)?)\s+(?:credited|credit)\s+to\s+HDFC\s+Bank\s+A\/c\s+\W*(\d{4})(?:.*?from\s+([\w.@\-\s]+?))?(?:.*?on\s+(\d{1,2}[-/]\d{1,2}[-/]\d{2,4}))?/i,
  },
];

export function parseHdfc(raw: string): ParserResult {
  for (const p of PATTERNS) {
    const m = raw.match(p.regex);
    if (!m) continue;

    const amount = parseAmount(m[1]);
    if (!Number.isFinite(amount) || amount <= 0) {
      return { ok: false, reason: `hdfc: amount parse failed for "${m[1]}"` };
    }

    const accountHint = m[2] ?? null;
    const merchantHint = (m[3] ?? null)?.trim() || null;
    const occurredAt = parseSmsDate(m[4]) ?? Date.now();

    return {
      ok: true,
      parsed: {
        bank: 'HDFC',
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

  return { ok: false, reason: 'hdfc: no pattern matched' };
}
