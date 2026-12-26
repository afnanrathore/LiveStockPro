import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { AnimalReproductiveTimeline } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';

export default function AnimalReproductiveSummaryScreen() {
  const t = useLocaleStore((state) => state.t);
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery({
    queryKey: ['mobile-animal-breeding', id],
    enabled: Boolean(id),
    queryFn: () =>
      apiClient.get<AnimalReproductiveTimeline>(`/api/v1/animals/${id}/breeding-history`),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('breeding.historyTitle')}</Text>
        <Text>{t('breeding.estimateNotice')}</Text>
        <Text>
          {t('breeding.heatCount')}: {query.data?.heatObservations.length ?? 0}
        </Text>
        <Text>
          {t('breeding.eventCount')}: {query.data?.breedingEvents.length ?? 0}
        </Text>
        <Text>
          {t('calving.recordsTitle')}: {query.data?.calvings.length ?? 0}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 20, gap: 12 },
  title: { fontSize: 28, fontWeight: '700' },
});
