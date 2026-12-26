import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import {
  Body,
  Card,
  EmptyState,
  ErrorState,
  Field,
  LoadingState,
  PrimaryButton,
  Screen,
  Title,
} from '@/components/ui';
import { apiClient } from '@/lib/api';
import { farmQueryKey } from '@/lib/query-client';
import { useLocaleStore } from '@/stores/locale-store';
import { canShowAction, useSessionStore } from '@/stores/session-store';

interface Member {
  id: string;
  roleSlug?: string;
  user?: { email: string; displayName: string };
}

export default function MembersScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const permissions = useSessionStore((state) => state.permissions);
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const members = useQuery({
    queryKey: farmQueryKey(farmId, 'members'),
    enabled: Boolean(farmId),
    queryFn: () => apiClient.get<Member[]>(`/api/v1/farms/${farmId}/members`),
  });

  if (!farmId) {
    return (
      <Screen>
        <EmptyState label={t('animals.selectFarm')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>{t('organization.membersTitle')}</Title>
      {members.isPending ? <LoadingState label={t('dashboard.loading')} /> : null}
      {canShowAction('farm.manage_members', permissions) ? (
        <>
          <Field
            label={t('auth.email')}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
          />
          <PrimaryButton
            label={t('organization.addMember')}
            onPress={() => {
              void apiClient
                .post(`/api/v1/farms/${farmId}/members`, { email, roleSlug: 'viewer' })
                .then(() => members.refetch())
                .catch(() => setError(t('errors.generic')));
            }}
          />
        </>
      ) : (
        <EmptyState label={t('organization.restricted')} />
      )}
      {error ? <ErrorState label={error} /> : null}
      {members.data?.map((member) => (
        <Card key={member.id}>
          <Body>
            {member.user?.displayName ?? member.user?.email ?? member.id} · {member.roleSlug ?? '—'}
          </Body>
        </Card>
      ))}
    </Screen>
  );
}
