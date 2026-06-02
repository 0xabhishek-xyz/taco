import { QueryClient } from '@tanstack/react-query';

/**
 * Shared TanStack Query client. Local SQLite reads are fast (<5ms),
 * so we keep cache times short and rely on react-query's stale-while-revalidate
 * behavior to keep the UI snappy.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60, // 1 min
      gcTime: 1000 * 60 * 5, // 5 min
      retry: 0,
      refetchOnWindowFocus: false, // RN doesn't have "window focus"
    },
    mutations: {
      retry: 0,
    },
  },
});

/**
 * Centralized query keys for invalidation. Hooks call these.
 */
export const qk = {
  transactions: {
    all: ['transactions'] as const,
    byDate: (epochMs: number) => ['transactions', 'byDate', epochMs] as const,
    byId: (id: string) => ['transactions', 'byId', id] as const,
  },
  categories: {
    all: ['categories'] as const,
  },
  accounts: {
    all: ['accounts'] as const,
  },
  merchants: {
    all: ['merchants'] as const,
    byName: (query: string) => ['merchants', 'byName', query] as const,
  },
};
