import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Animal } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function AnimalListScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const token = useSessionStore((state) => state.accessToken);
  const setActiveFarmId = useSessionStore((state) => state.setActiveFarmId);
  const [search, setSearch] = useState('');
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
    queryKey: ['mobile-animals', farmId, search],
    enabled: Boolean(token && farmId),
    queryFn: () =>
      apiClient.get<{ items: Animal[] }>(
        `/api/v1/animals?farmId=${farmId}&search=${encodeURIComponent(search)}&pageSize=25`,
      ),
  });

  if (!token) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Text style={styles.body}>{t('auth.required')}</Text>
        <Link href={'/login' as never}>{t('nav.login')}</Link>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('animals.listTitle')}</Text>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder={t('animals.search')}
          style={styles.input}
        />
        <Link href={'/animals/new' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.registerAnimal')}</Text>
          </Pressable>
        </Link>
        <Link href={'/animals/scan' as never} asChild>
          <Pressable style={styles.secondary}>
            <Text>{t('nav.scan')}</Text>
          </Pressable>
        </Link>
        {query.data?.items.map((animal) => (
          <Link key={animal.id} href={`/animals/${animal.id}` as never} asChild>
            <Pressable style={styles.card}>
              <Text style={styles.cardTitle}>{animal.name}</Text>
              <Text>{animal.identificationNumber}</Text>
            </Pressable>
          </Link>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 20, gap: 12 },
  title: { fontSize: 28, fontWeight: '700' },
  body: { fontSize: 16, padding: 20 },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#ffffff',
  },
  button: {
    backgroundColor: '#14532d',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: { color: '#ffffff', fontWeight: '600' },
  secondary: {
    borderWidth: 1,
    borderColor: '#14532d',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardTitle: { fontSize: 18, fontWeight: '600' },
});
