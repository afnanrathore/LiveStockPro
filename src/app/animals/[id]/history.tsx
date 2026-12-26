import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';

import type { AnimalHistoryEvent } from '@livestockpro/shared-types';

import { Body, EmptyState, LoadingState, Screen, Title } from '@/components/ui';
import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';

export default function AnimalHistoryScreen() {
  const t = useLocaleStore((state) => state.t);
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery({
    queryKey: ['mobile-animal-history', id],
    enabled: Boolean(id),
    queryFn: () => apiClient.get<AnimalHistoryEvent[]>(`/api/v1/animals/${id}/history`),
  });

  return (
    <Screen>
      <Title>{t('animals.historyTitle')}</Title>
      {query.isPending ? <LoadingState label={t('animals.loading')} /> : null}
      {query.data?.length === 0 ? <EmptyState label={t('animals.empty')} /> : null}
      {query.data?.map((event) => (
        <Body key={event.id}>
          {event.eventType} · {event.createdAt}
        </Body>
      ))}
    </Screen>
  );
}
