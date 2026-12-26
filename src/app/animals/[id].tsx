import { useQuery } from '@tanstack/react-query';
import { Link, useLocalSearchParams } from 'expo-router';

import type { Animal, AnimalHistoryEvent } from '@livestockpro/shared-types';

import { Body, Card, EmptyState, ErrorState, LoadingState, Screen, Title } from '@/components/ui';
import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';
import { canShowAction, useSessionStore } from '@/stores/session-store';

export default function AnimalProfileScreen() {
  const t = useLocaleStore((state) => state.t);
  const permissions = useSessionStore((state) => state.permissions);
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery({
    queryKey: ['mobile-animal', id],
    enabled: Boolean(id),
    queryFn: () => apiClient.get<Animal>(`/api/v1/animals/${id}`),
  });
  const history = useQuery({
    queryKey: ['mobile-animal-history', id],
    enabled: Boolean(id),
    queryFn: () => apiClient.get<AnimalHistoryEvent[]>(`/api/v1/animals/${id}/history`),
  });
  const animal = query.data;

  if (query.isPending) {
    return (
      <Screen>
        <LoadingState label={t('animals.loading')} />
      </Screen>
    );
  }
  if (query.isError || !animal) {
    return (
      <Screen>
        <ErrorState label={t('errors.generic')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>{animal.name}</Title>
      <Card>
        <Body>
          {t('animals.identificationNumber')}: {animal.identificationNumber}
        </Body>
        <Body>
          {t('animals.status')}: {animal.lifecycleStatus}
        </Body>
        <Body>
          {t('animals.gender')}: {animal.sex}
        </Body>
        <Body>
          {t('animals.qrToken')}: {animal.qrToken}
        </Body>
        <Body>
          {t('animals.mother')}: {animal.motherId ?? '—'}
        </Body>
        <Body>
          {t('animals.father')}: {animal.fatherId ?? '—'}
        </Body>
      </Card>
      {canShowAction('animals.update', permissions) ? (
        <Link href={`/animals/${id}/edit` as never}>
          <Body>{t('animals.edit')}</Body>
        </Link>
      ) : null}
      {canShowAction('animals.transfer', permissions) ? (
        <Link href={`/animals/${id}/transfer` as never}>
          <Body>{t('animals.transfer')}</Body>
        </Link>
      ) : null}
      <Link href={`/animals/${id}/history` as never}>
        <Body>{t('animals.history')}</Body>
      </Link>
      <Link href={`/animals/${id}/vaccinations` as never}>
        <Body>{t('vaccination.historyTitle')}</Body>
      </Link>
      <Link href={`/animals/${id}/feeding` as never}>
        <Body>{t('feed.historyTitle')}</Body>
      </Link>
      <Link href={`/animals/${id}/breeding` as never}>
        <Body>{t('breeding.historyTitle')}</Body>
      </Link>
      <Link href={`/animals/${id}/milk` as never}>
        <Body>{t('milk.historyTitle')}</Body>
      </Link>
      {history.data?.length ? (
        history.data.slice(0, 5).map((event) => (
          <Body key={event.id}>
            {event.eventType} · {event.createdAt}
          </Body>
        ))
      ) : (
        <EmptyState label={t('animals.empty')} />
      )}
    </Screen>
  );
}
