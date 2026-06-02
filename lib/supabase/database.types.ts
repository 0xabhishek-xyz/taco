// AUTO-GENERATED — do not edit by hand.
// Regenerate when the cloud schema changes:
//   ask Claude to run mcp__supabase__generate_typescript_types
// or locally:
//   npx supabase gen types typescript --project-id nigezpmjbazbkhcupzhf > lib/supabase/database.types.ts

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '14.5';
  };
  public: {
    Tables: {
      accounts: {
        Row: {
          bank: string;
          created_at: string;
          default_bucket: string | null;
          id: string;
          is_archived: boolean;
          last4: string | null;
          nickname: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          bank: string;
          created_at?: string;
          default_bucket?: string | null;
          id?: string;
          is_archived?: boolean;
          last4?: string | null;
          nickname: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          bank?: string;
          created_at?: string;
          default_bucket?: string | null;
          id?: string;
          is_archived?: boolean;
          last4?: string | null;
          nickname?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      budgets: {
        Row: {
          alert_at_100: boolean;
          alert_at_80: boolean;
          created_at: string;
          id: string;
          is_active: boolean;
          monthly_limit: number;
          scope_id: string;
          scope_type: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          alert_at_100?: boolean;
          alert_at_80?: boolean;
          created_at?: string;
          id?: string;
          is_active?: boolean;
          monthly_limit: number;
          scope_id: string;
          scope_type: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          alert_at_100?: boolean;
          alert_at_80?: boolean;
          created_at?: string;
          id?: string;
          is_active?: boolean;
          monthly_limit?: number;
          scope_id?: string;
          scope_type?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      cash_pool_entries: {
        Row: {
          account_id: string | null;
          amount: number;
          balance_remaining: number;
          created_at: string;
          id: string;
          occurred_at: string;
          source: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          account_id?: string | null;
          amount: number;
          balance_remaining: number;
          created_at?: string;
          id?: string;
          occurred_at: string;
          source?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          account_id?: string | null;
          amount?: number;
          balance_remaining?: number;
          created_at?: string;
          id?: string;
          occurred_at?: string;
          source?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'cash_pool_entries_account_id_fkey';
            columns: ['account_id'];
            isOneToOne: false;
            referencedRelation: 'accounts';
            referencedColumns: ['id'];
          },
        ];
      };
      categories: {
        Row: {
          color_token: string;
          created_at: string;
          icon: string;
          id: string;
          is_business_friendly: boolean;
          is_starter: boolean;
          name: string;
          sort_order: number;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          color_token: string;
          created_at?: string;
          icon: string;
          id?: string;
          is_business_friendly?: boolean;
          is_starter?: boolean;
          name: string;
          sort_order?: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          color_token?: string;
          created_at?: string;
          icon?: string;
          id?: string;
          is_business_friendly?: boolean;
          is_starter?: boolean;
          name?: string;
          sort_order?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      merchant_patterns: {
        Row: {
          account_id: string | null;
          amount_max: number | null;
          amount_min: number | null;
          bucket: string | null;
          category_id: string | null;
          consecutive_confirmations: number;
          consecutive_overrides: number;
          created_at: string;
          day_of_week_band: string | null;
          id: string;
          last_seen_at: string | null;
          merchant_id: string;
          time_of_day_band: string | null;
          trust_tier: string;
          trusted_since_at: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          account_id?: string | null;
          amount_max?: number | null;
          amount_min?: number | null;
          bucket?: string | null;
          category_id?: string | null;
          consecutive_confirmations?: number;
          consecutive_overrides?: number;
          created_at?: string;
          day_of_week_band?: string | null;
          id?: string;
          last_seen_at?: string | null;
          merchant_id: string;
          time_of_day_band?: string | null;
          trust_tier?: string;
          trusted_since_at?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          account_id?: string | null;
          amount_max?: number | null;
          amount_min?: number | null;
          bucket?: string | null;
          category_id?: string | null;
          consecutive_confirmations?: number;
          consecutive_overrides?: number;
          created_at?: string;
          day_of_week_band?: string | null;
          id?: string;
          last_seen_at?: string | null;
          merchant_id?: string;
          time_of_day_band?: string | null;
          trust_tier?: string;
          trusted_since_at?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'merchant_patterns_account_id_fkey';
            columns: ['account_id'];
            isOneToOne: false;
            referencedRelation: 'accounts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'merchant_patterns_category_id_fkey';
            columns: ['category_id'];
            isOneToOne: false;
            referencedRelation: 'categories';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'merchant_patterns_merchant_id_fkey';
            columns: ['merchant_id'];
            isOneToOne: false;
            referencedRelation: 'merchants';
            referencedColumns: ['id'];
          },
        ];
      };
      merchants: {
        Row: {
          canonical_name: string;
          created_at: string;
          id: string;
          normalized_name: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          canonical_name: string;
          created_at?: string;
          id?: string;
          normalized_name: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          canonical_name?: string;
          created_at?: string;
          id?: string;
          normalized_name?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      refund_pairs: {
        Row: {
          credit_txn_id: string;
          debit_txn_id: string;
          id: string;
          paired_at: string;
          user_id: string;
        };
        Insert: {
          credit_txn_id: string;
          debit_txn_id: string;
          id?: string;
          paired_at?: string;
          user_id: string;
        };
        Update: {
          credit_txn_id?: string;
          debit_txn_id?: string;
          id?: string;
          paired_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'refund_pairs_credit_txn_id_fkey';
            columns: ['credit_txn_id'];
            isOneToOne: false;
            referencedRelation: 'transactions';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'refund_pairs_debit_txn_id_fkey';
            columns: ['debit_txn_id'];
            isOneToOne: false;
            referencedRelation: 'transactions';
            referencedColumns: ['id'];
          },
        ];
      };
      transactions: {
        Row: {
          account_id: string | null;
          amount: number;
          bucket: string | null;
          calendar_evidence: string | null;
          cash_pool_source_id: string | null;
          category_id: string | null;
          code: string | null;
          created_at: string;
          direction: string;
          id: string;
          merchant_id: string | null;
          notes: string | null;
          occurred_at: string;
          pattern_id: string | null;
          possible_duplicate_of: string | null;
          refund_pair_id: string | null;
          source: string;
          status: string;
          updated_at: string;
          user_id: string;
          voice_captured: boolean;
        };
        Insert: {
          account_id?: string | null;
          amount: number;
          bucket?: string | null;
          calendar_evidence?: string | null;
          cash_pool_source_id?: string | null;
          category_id?: string | null;
          code?: string | null;
          created_at?: string;
          direction: string;
          id?: string;
          merchant_id?: string | null;
          notes?: string | null;
          occurred_at: string;
          pattern_id?: string | null;
          possible_duplicate_of?: string | null;
          refund_pair_id?: string | null;
          source?: string;
          status?: string;
          updated_at?: string;
          user_id: string;
          voice_captured?: boolean;
        };
        Update: {
          account_id?: string | null;
          amount?: number;
          bucket?: string | null;
          calendar_evidence?: string | null;
          cash_pool_source_id?: string | null;
          category_id?: string | null;
          code?: string | null;
          created_at?: string;
          direction?: string;
          id?: string;
          merchant_id?: string | null;
          notes?: string | null;
          occurred_at?: string;
          pattern_id?: string | null;
          possible_duplicate_of?: string | null;
          refund_pair_id?: string | null;
          source?: string;
          status?: string;
          updated_at?: string;
          user_id?: string;
          voice_captured?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: 'transactions_account_id_fkey';
            columns: ['account_id'];
            isOneToOne: false;
            referencedRelation: 'accounts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'transactions_cash_pool_source_id_fkey';
            columns: ['cash_pool_source_id'];
            isOneToOne: false;
            referencedRelation: 'cash_pool_entries';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'transactions_category_id_fkey';
            columns: ['category_id'];
            isOneToOne: false;
            referencedRelation: 'categories';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'transactions_merchant_id_fkey';
            columns: ['merchant_id'];
            isOneToOne: false;
            referencedRelation: 'merchants';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'transactions_pattern_id_fkey';
            columns: ['pattern_id'];
            isOneToOne: false;
            referencedRelation: 'merchant_patterns';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'transactions_possible_duplicate_of_fkey';
            columns: ['possible_duplicate_of'];
            isOneToOne: false;
            referencedRelation: 'transactions';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'transactions_refund_pair_id_fkey';
            columns: ['refund_pair_id'];
            isOneToOne: false;
            referencedRelation: 'transactions';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
