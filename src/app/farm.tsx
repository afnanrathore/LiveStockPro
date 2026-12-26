import { useQuery } from '@tanstack/react-query';
import { Link, router } from 'expo-router';
import { Pressable } from 'react-native';

import { Body, Card, EmptyState, LoadingState, PrimaryButton, Screen, Title } from '@/components/ui';
import { apiClient } from '@/lib/api';
import { farmQueryKey, invalidateFarmQueries } from '@/lib/query-client';
import { clearRefreshToken } from '@/lib/secure-tokens';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

interface FarmOption {
  id: string;
  tenantId: string;
  name: string;
  code?: string;
}

export default function FarmScreen() {
  const t = useLocaleStore((state) => state.t);
  const token = useSessionStore((state) => state.accessToken);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const setFarmContext = useSessionStore((state) => state.setFarmContext);
  const clear = useSessionStore((state) => state.clear);
  const farms = useQuery({
    queryKey: ['mobile-farms', token],
    enabled: Boolean(token),
    queryFn: () => apiClient.get<FarmOption[]>('/api/v1/me/farms'),
  });
  const permissions = useQuery({
    queryKey: farmQueryKey(farmId, 'permissions'),
    enabled: Boolean(token && farmId),
    queryFn: () =>
      apiClient.get<{ farmRoleSlug: string | null; permissions: string[] }>(
        `/api/v1/me/farm-permissions?farmId=${farmId}`,
      ),
  });

  if (!token) {
    return (
      <Screen>
        <EmptyState label={t('auth.required')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>{t('nav.activeFarm')}</Title>
      {farms.isPending ? <LoadingState label={t('dashboard.loading')} /> : null}
      {farms.data?.map((farm) => (
        <Pressable
          key={farm.id}
          onPress={() => {
            void apiClient.post('/api/v1/me/active-farm', { farmId: farm.id }).then(() => {
              setFarmContext({ activeFarmId: farm.id, tenantId: farm.tenantId });
              invalidateFarmQueries();
            });
          }}
        >
          <Card>
            <Body>
              {farm.name}
              {farm.id === farmId ? ` · ${t('nav.activeFarm')}` : ''}
            </Body>
          </Card>
        </Pressable>
      ))}
      <Body>
        {t('organization.rolesTitle')}: {permissions.data?.farmRoleSlug ?? '—'}
      </Body>
      <Body>
        {t('nav.roles')}: {permissions.data?.permissions.length ?? 0}
      </Body>
      <Link href={'/members' as never}>
        <Body>{t('organization.membersTitle')}</Body>
      </Link>
      <PrimaryButton
        label={t('nav.logout')}
        onPress={() => {
          void apiClient.post('/api/v1/auth/logout', {}).finally(async () => {
            await clearRefreshToken();
            clear();
            invalidateFarmQueries();
            router.replace('/login' as never);
          });
        }}
      />
    </Screen>
  );
}
