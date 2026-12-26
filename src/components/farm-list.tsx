import { useQuery } from '@tanstack/react-query';

import { Body, Card, EmptyState, ErrorState, LoadingState, Screen, Title } from '@/components/ui';
import { apiClient } from '@/lib/api';
import { farmQueryKey } from '@/lib/query-client';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export function FarmListScreen({
  titleKey,
  path,
  emptyKey,
  renderItem,
}: {
  titleKey: Parameters<ReturnType<typeof useLocaleStore.getState>['t']>[0];
  path: (farmId: string) => string;
  emptyKey: Parameters<ReturnType<typeof useLocaleStore.getState>['t']>[0];
  renderItem: (item: Record<string, unknown>) => string;
}) {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const query = useQuery({
    queryKey: farmQueryKey(farmId, path(farmId ?? '')),
    enabled: Boolean(farmId),
    queryFn: () => apiClient.get<unknown>(path(farmId ?? '')),
  });
  const items = Array.isArray(query.data)
    ? query.data
    : query.data && typeof query.data === 'object' && 'items' in query.data
      ? ((query.data as { items: unknown[] }).items ?? [])
      : [];

  if (!farmId) {
    return (
      <Screen>
        <EmptyState label={t('animals.selectFarm')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>{t(titleKey)}</Title>
      {query.isPending ? <LoadingState label={t('dashboard.loading')} /> : null}
      {query.isError ? <ErrorState label={t('errors.generic')} /> : null}
      {items.length === 0 && !query.isPending ? <EmptyState label={t(emptyKey)} /> : null}
      {items.map((item, index) => {
        const record = item as Record<string, unknown>;
        return (
          <Card key={String(record.id ?? index)}>
            <Body>{renderItem(record)}</Body>
          </Card>
        );
      })}
    </Screen>
  );
}
