import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable } from 'react-native';

import type { Animal } from '@livestockpro/shared-types';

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

export default function AnimalListScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const token = useSessionStore((state) => state.accessToken);
  const setActiveFarmId = useSessionStore((state) => state.setActiveFarmId);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const farmsQuery = useQuery({
    queryKey: ['mobile-farms', token],
    enabled: Boolean(token),
    queryFn: () => apiClient.get<Array<{ id: string }>>('/api/v1/me/farms'),
  });

  useEffect(() => {
    if (!farmId && farmsQuery.data?.[0]?.id) {
      setActiveFarmId(farmsQuery.data[0].id);
    }
  }, [farmId, farmsQuery.data, setActiveFarmId]);

  const query = useQuery({
    queryKey: farmQueryKey(farmId, 'animals', search, page),
    enabled: Boolean(token && farmId),
    queryFn: () =>
      apiClient.get<{ items: Animal[]; totalPages: number; page: number }>(
        `/api/v1/animals?farmId=${farmId}&search=${encodeURIComponent(search)}&page=${page}&pageSize=25`,
      ),
  });

  if (!token) {
    return (
      <Screen>
        <EmptyState label={t('auth.required')} />
        <Link href={'/login' as never}>
          <Body>{t('nav.login')}</Body>
        </Link>
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>{t('animals.listTitle')}</Title>
      <Field
        label={t('animals.search')}
        value={search}
        onChangeText={(value) => {
          setSearch(value);
          setPage(1);
        }}
      />
      <Link href={'/animals/new' as never} asChild>
        <Pressable>
          <Body>{t('nav.registerAnimal')}</Body>
        </Pressable>
      </Link>
      <Link href={'/animals/scan' as never} asChild>
        <Pressable>
          <Body>{t('nav.scan')}</Body>
        </Pressable>
      </Link>
      {query.isPending ? <LoadingState label={t('animals.loading')} /> : null}
      {query.data?.items.length === 0 ? <EmptyState label={t('animals.empty')} /> : null}
      {query.data?.items.map((animal) => (
        <Link key={animal.id} href={`/animals/${animal.id}` as never} asChild>
          <Pressable>
            <Card>
              <Body>{animal.name}</Body>
              <Body>{animal.identificationNumber}</Body>
            </Card>
          </Pressable>
        </Link>
      ))}
      <PrimaryButton
        label={t('animals.previous')}
        disabled={page <= 1}
        onPress={() => setPage((value) => Math.max(1, value - 1))}
      />
      <Body>
        {t('animals.page')} {page} / {query.data?.totalPages ?? 1}
      </Body>
      <PrimaryButton
        label={t('animals.next')}
        disabled={page >= (query.data?.totalPages ?? 1)}
        onPress={() => setPage((value) => value + 1)}
      />
    </Screen>
  );
}
