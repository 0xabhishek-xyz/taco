import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { qk } from '@lib/query';
import { dayRange } from '@lib/utils/dates';
import { log } from '@lib/utils/log';

import { txnRepo } from './repository';
import type { Transaction } from '@lib/db/schema';

export function useDayTransactions(date: Date) {
  const { start } = dayRange(date);
  return useQuery({
    queryKey: qk.transactions.byDate(start),
    queryFn: () => txnRepo.findByDate(date),
  });
}

export function useDayTotals(date: Date) {
  const { start } = dayRange(date);
  return useQuery({
    queryKey: [...qk.transactions.byDate(start), 'totals'],
    queryFn: () => txnRepo.dayTotals(date),
  });
}

export function useTransaction(id: string | undefined) {
  return useQuery({
    queryKey: qk.transactions.byId(id ?? ''),
    queryFn: () => (id ? txnRepo.findById(id) : Promise.resolve(undefined)),
    enabled: !!id,
  });
}

export function usePendingTransactions() {
  return useQuery({
    queryKey: ['transactions', 'pending'],
    queryFn: () => txnRepo.findPending(),
    refetchInterval: 1000 * 30, // pick up new pending from SMS pipeline
  });
}

export function usePendingCount() {
  return useQuery({
    queryKey: ['transactions', 'pending-count'],
    queryFn: () => txnRepo.pendingCount(),
    refetchInterval: 1000 * 15,
  });
}

export function useInsertTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: txnRepo.insert.bind(txnRepo),
    onSuccess: (row) => {
      log.info('txn: inserted', { id: row.id, amount: row.amount, status: row.status });
      void qc.invalidateQueries({ queryKey: qk.transactions.all });
      void qc.invalidateQueries({ queryKey: ['transactions', 'pending'] });
      void qc.invalidateQueries({ queryKey: ['transactions', 'pending-count'] });
    },
    onError: (err) => log.error('txn: insert failed', err),
  });
}

export function useUpdateTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Transaction> }) => {
      await txnRepo.update(id, patch);
      return id;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: qk.transactions.all });
    },
    onError: (err) => log.error('txn: update failed', err),
  });
}

export function useConfirmPending() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch?: Partial<Transaction> }) => {
      await txnRepo.confirmPending(id, patch ?? {});
      return id;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: qk.transactions.all });
      void qc.invalidateQueries({ queryKey: ['transactions', 'pending'] });
      void qc.invalidateQueries({ queryKey: ['transactions', 'pending-count'] });
    },
    onError: (err) => log.error('txn: confirm failed', err),
  });
}

export function useDismissPending() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: txnRepo.dismissPending.bind(txnRepo),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: qk.transactions.all });
      void qc.invalidateQueries({ queryKey: ['transactions', 'pending'] });
      void qc.invalidateQueries({ queryKey: ['transactions', 'pending-count'] });
    },
    onError: (err) => log.error('txn: dismiss failed', err),
  });
}

export function useDeleteTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: txnRepo.remove.bind(txnRepo),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: qk.transactions.all });
    },
    onError: (err) => log.error('txn: delete failed', err),
  });
}
