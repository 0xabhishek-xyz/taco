import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { qk } from '@lib/query';
import { log } from '@lib/utils/log';

import { accountRepo } from './repository';
import type { Account } from '@lib/db/schema';

export function useAccounts() {
  return useQuery({
    queryKey: qk.accounts.all,
    queryFn: () => accountRepo.findAll(),
  });
}

export function useInsertAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: accountRepo.insert.bind(accountRepo),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: qk.accounts.all });
    },
    onError: (err) => log.error('account: insert failed', err),
  });
}

export function useUpdateAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Account> }) => {
      await accountRepo.update(id, patch);
      return id;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: qk.accounts.all });
    },
    onError: (err) => log.error('account: update failed', err),
  });
}

export function useArchiveAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: accountRepo.archive.bind(accountRepo),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: qk.accounts.all });
    },
    onError: (err) => log.error('account: archive failed', err),
  });
}
