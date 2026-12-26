import { useQuery } from '@tanstack/react-query';
import { Link, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Animal } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';

export default function AnimalProfileScreen() {
  const t = useLocaleStore((state) => state.t);
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery({
    queryKey: ['mobile-animal', id],
    enabled: Boolean(id),
    queryFn: () => apiClient.get<Animal>(`/api/v1/animals/${id}`),
  });
  const animal = query.data;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{animal?.name ?? t('animals.detailsTitle')}</Text>
        <Text>
          {t('animals.identificationNumber')}: {animal?.identificationNumber}
        </Text>
        <Text>
          {t('animals.status')}: {animal?.lifecycleStatus}
        </Text>
        <Text>
          {t('animals.gender')}: {animal?.sex}
        </Text>
        {id ? (
          <Link href={`/animals/${id}/edit` as never} asChild>
            <Pressable style={styles.button}>
              <Text style={styles.buttonText}>{t('animals.edit')}</Text>
            </Pressable>
          </Link>
        ) : null}
        {id ? (
          <Link href={`/animals/${id}/vaccinations` as never} asChild>
            <Pressable style={styles.button}>
              <Text style={styles.buttonText}>{t('vaccination.historyTitle')}</Text>
            </Pressable>
          </Link>
        ) : null}
        {id ? (
          <Link href={`/animals/${id}/feeding` as never} asChild>
            <Pressable style={styles.button}>
              <Text style={styles.buttonText}>{t('feed.historyTitle')}</Text>
            </Pressable>
          </Link>
        ) : null}
        {id ? (
          <Link href={`/animals/${id}/breeding` as never} asChild>
            <Pressable style={styles.button}>
              <Text style={styles.buttonText}>{t('breeding.historyTitle')}</Text>
            </Pressable>
          </Link>
        ) : null}
        {id ? (
          <Link href={`/animals/${id}/milk` as never} asChild>
            <Pressable style={styles.button}>
              <Text style={styles.buttonText}>{t('milk.historyTitle')}</Text>
            </Pressable>
          </Link>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 20, gap: 12 },
  title: { fontSize: 28, fontWeight: '700' },
  button: {
    backgroundColor: '#14532d',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: { color: '#ffffff', fontWeight: '600' },
});
