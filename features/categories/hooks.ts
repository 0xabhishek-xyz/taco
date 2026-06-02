import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { qk } from '@lib/query';
import { log } from '@lib/utils/log';

import { categoryRepo } from './repository';

export function useCategories() {
  return useQuery({
    queryKey: qk.categories.all,
    queryFn: () => categoryRepo.findAll(),
  });
}

export function useInsertCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: categoryRepo.insert.bind(categoryRepo),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: qk.categories.all });
    },
    onError: (err) => log.error('category: insert failed', err),
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: categoryRepo.remove.bind(categoryRepo),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: qk.categories.all });
    },
    onError: (err) => log.error('category: delete failed', err),
  });
}
