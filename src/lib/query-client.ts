import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (
          typeof error === 'object' &&
          error &&
          'status' in error &&
          (error as { status: number }).status === 401
        ) {
          return false;
        }
        return failureCount < 1;
      },
    },
  },
});

export function farmQueryKey(farmId: string | null | undefined, ...parts: unknown[]) {
  return ['farm', farmId ?? 'none', ...parts];
}

export function invalidateFarmQueries(): void {
  void queryClient.removeQueries({
    predicate: (query) =>
      query.queryKey[0] === 'farm' || String(query.queryKey[0] ?? '').startsWith('mobile-'),
  });
}
