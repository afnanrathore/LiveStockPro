import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { CalvingDashboardStats, CalvingRecord } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function CalvingDashboardScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const dashboard = useQuery({
    queryKey: ['mobile-calving-dashboard', farmId],
    enabled: Boolean(farmId),
    queryFn: () =>
      apiClient.get<CalvingDashboardStats>(`/api/v1/calving/dashboard?farmId=${farmId}`),
  });
  const records = useQuery({
    queryKey: ['mobile-calving-records', farmId],
    enabled: Boolean(farmId),
    queryFn: () =>
      apiClient.get<{ items: CalvingRecord[] }>(
        `/api/v1/calving-records?farmId=${farmId}&pageSize=25`,
      ),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('calving.dashboardTitle')}</Text>
        <Text>{t('calving.complicationNotice')}</Text>
        <Text>
          {t('calving.recentCalvings')}: {dashboard.data?.recentCalvings ?? 0}
        </Text>
        <Link href={'/calving/new' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('calving.createTitle')}</Text>
          </Pressable>
        </Link>
        {records.data?.items.map((item) => (
          <Link key={item.id} href={`/calving/${item.id}` as never} asChild>
            <Pressable style={styles.card}>
              <Text>
                {item.outcome} · {item.calvedAt.slice(0, 10)}
              </Text>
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
  button: {
    backgroundColor: '#14532d',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: { color: '#ffffff', fontWeight: '600' },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
});
