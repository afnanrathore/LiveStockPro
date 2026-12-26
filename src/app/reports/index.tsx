import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { Pressable, Text } from 'react-native';

import type { FarmReport } from '@livestockpro/shared-types';

import { Body, Card, EmptyState, ErrorState, LoadingState, Screen, Title } from '@/components/ui';
import { apiClient } from '@/lib/api';
import { farmQueryKey } from '@/lib/query-client';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

const LINKS = [
  ['/reports/animals', 'reports.animals'],
  ['/reports/reproduction', 'reports.reproduction'],
  ['/reports/breeding', 'reports.breeding'],
  ['/reports/health', 'reports.health'],
  ['/reports/vaccinations', 'reports.vaccinations'],
  ['/reports/feed', 'reports.feed'],
  ['/reports/milk', 'reports.milk'],
  ['/reports/reminders', 'reports.reminders'],
] as const;

export default function ReportsHomeScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const token = useSessionStore((state) => state.accessToken);
  const query = useQuery({
    queryKey: farmQueryKey(farmId, 'reports-overview'),
    enabled: Boolean(token && farmId),
    queryFn: () => apiClient.get<FarmReport>(`/api/v1/reports/overview?farmId=${farmId}`),
  });

  if (!token) {
    return (
      <Screen>
        <EmptyState label={t('auth.required')} />
      </Screen>
    );
  }
  if (!farmId) {
    return (
      <Screen>
        <EmptyState label={t('reports.selectFarm')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>{t('reports.title')}</Title>
      {query.isPending ? <LoadingState label={t('reports.loading')} /> : null}
      {query.isError ? <ErrorState label={t('errors.generic')} /> : null}
      {query.data ? (
        <Card>
          <Body>
            {query.data.farmName} · {query.data.period.from} – {query.data.period.to}
          </Body>
          {query.data.metrics.slice(0, 8).map((metric) => (
            <Body key={metric.key}>
              {metric.label}: {metric.value ?? t('reports.unavailable')} {metric.unit ?? ''}
            </Body>
          ))}
        </Card>
      ) : null}
      {LINKS.map(([href, key]) => (
        <Link key={href} href={href as never} asChild>
          <Pressable
            style={{
              backgroundColor: '#14532d',
              borderRadius: 12,
              paddingVertical: 14,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: '#ffffff', fontWeight: '600' }}>{t(key)}</Text>
          </Pressable>
        </Link>
      ))}
    </Screen>
  );
}
