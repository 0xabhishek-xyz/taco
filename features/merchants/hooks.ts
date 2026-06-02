import { useQuery } from '@tanstack/react-query';

import { qk } from '@lib/query';

import { merchantRepo } from './repository';

/**
 * Debounced merchant-memory suggestion for the manual-entry sheet.
 *
 * Caller debounces input itself (or uses a small useDebouncedValue hook);
 * this just runs the lookup keyed on the current value.
 */
export function useMerchantSuggestion(name: string) {
  return useQuery({
    queryKey: qk.merchants.byName(name),
    queryFn: () => merchantRepo.suggestForName(name),
    enabled: name.trim().length >= 2,
    staleTime: 1000 * 10,
  });
}
