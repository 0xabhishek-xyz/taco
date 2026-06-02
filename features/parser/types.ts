/**
 * Output of any bank SMS parser.
 *
 * All amounts in paise. occurredAt is unix ms (parsed from SMS or fallback now).
 */
import type { Bank, Direction } from '@lib/db/schema';

export interface ParsedTransaction {
  bank: Bank;
  amount: number; // paise
  direction: Direction; // 'debit' | 'credit'
  merchantHint: string | null; // raw merchant name extracted; null if not in this SMS
  accountHint: string | null; // last4 digits or similar identifier
  occurredAt: number; // unix ms
  rawSms: string; // for debug; NEVER stored in cloud
  smsType:
    | 'card_debit'
    | 'card_credit'
    | 'upi_sent'
    | 'upi_received'
    | 'neft_credit'
    | 'atm_withdrawal'
    | 'reversal'
    | 'unknown';
}

export interface ParserResult {
  ok: boolean;
  parsed?: ParsedTransaction;
  reason?: string; // why parsing failed
}
