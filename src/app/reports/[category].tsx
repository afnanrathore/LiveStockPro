import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';

import type { FarmReport, ReportCategory } from '@livestockpro/shared-types';

import { Body, Card, EmptyState, ErrorState, LoadingState, Screen, Title } from '@/components/ui';
import { apiClient } from '@/lib/api';
import { farmQueryKey } from '@/lib/query-client';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function ReportCategoryScreen() {
  const t = useLocaleStore((state) => state.t);
  const { category } = useLocalSearchParams<{ category: ReportCategory }>();
  const farmId = useSessionStore((state) => state.activeFarmId);
  const query = useQuery({
    queryKey: farmQueryKey(farmId, 'reports', category),
    enabled: Boolean(farmId && category),
    queryFn: () =>
      apiClient.get<FarmReport>(`/api/v1/reports/${category}?farmId=${farmId}&pageSize=10`),
  });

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
          {query.data.metrics.map((metric) => (
            <Body key={metric.key}>
              {metric.label}: {metric.value ?? t('reports.unavailable')} {metric.unit ?? ''}
            </Body>
          ))}
          {query.data.table.rows.slice(0, 8).map((row, index) => (
            <Body key={index}>{Object.values(row).filter(Boolean).slice(0, 3).join(' · ')}</Body>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}
