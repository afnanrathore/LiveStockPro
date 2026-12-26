import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { HealthDashboardStats, HealthRecord } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function HealthRecordsScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const token = useSessionStore((state) => state.accessToken);
  const dashboard = useQuery({
    queryKey: ['mobile-health-dashboard', farmId],
    enabled: Boolean(token && farmId),
    queryFn: () => apiClient.get<HealthDashboardStats>(`/api/v1/health/dashboard?farmId=${farmId}`),
  });
  const list = useQuery({
    queryKey: ['mobile-health-records', farmId],
    enabled: Boolean(token && farmId),
    queryFn: () =>
      apiClient.get<{ items: HealthRecord[] }>(
        `/api/v1/health-records?farmId=${farmId}&pageSize=25`,
      ),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('animalHealth.dashboardTitle')}</Text>
        <Text>{t('animalHealth.recordkeepingNotice')}</Text>
        <Text>
          {t('animalHealth.totalRecords')}: {dashboard.data?.totalRecords ?? 0}
        </Text>
        <Link href={'/health/observation' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.recordObservation')}</Text>
          </Pressable>
        </Link>
        <Link href={'/health/visit' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.clinicalVisit')}</Text>
          </Pressable>
        </Link>
        <Link href={'/health/treatment' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.treatmentRecord')}</Text>
          </Pressable>
        </Link>
        <Link href={'/health/withdrawals' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.withdrawals')}</Text>
          </Pressable>
        </Link>
        <Link href={'/health/follow-ups' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.followUps')}</Text>
          </Pressable>
        </Link>
        {list.data?.items.map((item) => (
          <Pressable key={item.id} style={styles.card}>
            <Text style={styles.cardTitle}>{item.recordType}</Text>
            <Text>
              {item.recordDate} · {item.status}
            </Text>
          </Pressable>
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
  cardTitle: { fontSize: 18, fontWeight: '600' },
});
