import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { AnimalVaccinationSummary } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';

export default function AnimalVaccinationHistoryScreen() {
  const t = useLocaleStore((state) => state.t);
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery({
    queryKey: ['mobile-animal-vaccinations', id],
    enabled: Boolean(id),
    queryFn: () =>
      apiClient.get<AnimalVaccinationSummary>(`/api/v1/animals/${id}/vaccination-summary`),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('vaccination.historyTitle')}</Text>
        <Text>
          {t('vaccination.lastVaccination')}: {query.data?.lastVaccinationDate ?? '—'}
        </Text>
        {query.data?.history.map((item) => (
          <Text key={item.id}>
            {item.administrationDate} · {item.doseSequence} · {item.status}
          </Text>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 20, gap: 12 },
  title: { fontSize: 28, fontWeight: '700' },
});
