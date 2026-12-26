import { useQuery } from '@tanstack/react-query';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { HealthFollowUp } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function FollowUpListScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const query = useQuery({
    queryKey: ['mobile-health-follow-ups', farmId],
    enabled: Boolean(farmId),
    queryFn: () => apiClient.get<HealthFollowUp[]>(`/api/v1/health-follow-ups?farmId=${farmId}`),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('animalHealth.followUpTitle')}</Text>
        {query.data?.map((item) => (
          <Text key={item.id}>
            {item.followUpDate} · {item.description} · {item.status}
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
