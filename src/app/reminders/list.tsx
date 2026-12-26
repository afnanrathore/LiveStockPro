import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';

import type { Reminder } from '@livestockpro/shared-types';

import {
  Body,
  Card,
  EmptyState,
  Field,
  LoadingState,
  PrimaryButton,
  Screen,
  Title,
} from '@/components/ui';
import { apiClient } from '@/lib/api';
import { farmQueryKey } from '@/lib/query-client';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function ReminderListScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const query = useQuery({
    queryKey: farmQueryKey(farmId, 'reminders', search, page),
    enabled: Boolean(farmId),
    queryFn: () =>
      apiClient.get<{ items: Reminder[]; totalPages: number }>(
        `/api/v1/reminders?farmId=${farmId}&search=${encodeURIComponent(search)}&page=${page}&pageSize=25`,
      ),
  });

  return (
    <Screen>
      <Title>{t('reminders.listTitle')}</Title>
      <Field
        label={t('reminders.title')}
        value={search}
        onChangeText={(value) => {
          setSearch(value);
          setPage(1);
        }}
      />
      <Link href={'/reminders/new' as never}>
        <Body>{t('reminders.createTitle')}</Body>
      </Link>
      {query.isPending ? <LoadingState label={t('reminders.loading')} /> : null}
      {query.data?.items.length === 0 ? <EmptyState label={t('reminders.empty')} /> : null}
      {query.data?.items.map((item) => (
        <Link key={item.id} href={`/reminders/${item.id}` as never} asChild>
          <Pressable>
            <Card>
              <Body>
                {item.title} · {item.timing} · {item.status}
              </Body>
            </Card>
          </Pressable>
        </Link>
      ))}
      <PrimaryButton
        label={t('animals.previous')}
        disabled={page <= 1}
        onPress={() => setPage((value) => Math.max(1, value - 1))}
      />
      <PrimaryButton
        label={t('animals.next')}
        disabled={page >= (query.data?.totalPages ?? 1)}
        onPress={() => setPage((value) => value + 1)}
      />
    </Screen>
  );
}
