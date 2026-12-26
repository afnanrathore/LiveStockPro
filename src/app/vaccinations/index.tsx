import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { VaccinationDashboardStats, VaccinationRecord } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function VaccinationDashboardScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const token = useSessionStore((state) => state.accessToken);
  const dashboard = useQuery({
    queryKey: ['mobile-vaccination-dashboard', farmId],
    enabled: Boolean(token && farmId),
    queryFn: () =>
      apiClient.get<VaccinationDashboardStats>(`/api/v1/vaccinations/dashboard?farmId=${farmId}`),
  });
  const list = useQuery({
    queryKey: ['mobile-vaccinations', farmId],
    enabled: Boolean(token && farmId),
    queryFn: () =>
      apiClient.get<{ items: VaccinationRecord[] }>(
        `/api/v1/vaccinations?farmId=${farmId}&pageSize=25`,
      ),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('vaccination.dashboardTitle')}</Text>
        <Text>{t('vaccination.plannedNotice')}</Text>
        <Text>
          {t('vaccination.planned')}: {dashboard.data?.planned ?? 0}
        </Text>
        <Text>
          {t('vaccination.overdue')}: {dashboard.data?.overdue ?? 0}
        </Text>
        <Link href={'/vaccinations/catalog' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.vaccines')}</Text>
          </Pressable>
        </Link>
        <Link href={'/vaccinations/schedules' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.vaccinationSchedules')}</Text>
          </Pressable>
        </Link>
        <Link href={'/vaccinations/plan' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.planVaccination')}</Text>
          </Pressable>
        </Link>
        <Link href={'/vaccinations/record' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.recordVaccination')}</Text>
          </Pressable>
        </Link>
        {list.data?.items.map((item) => (
          <Link key={item.id} href={`/animals/${item.animalId}/vaccinations` as never} asChild>
            <Pressable style={styles.card}>
              <Text style={styles.cardTitle}>{item.administrationDate}</Text>
              <Text>
                {t('vaccination.doseSequence')}: {item.doseSequence}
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
  cardTitle: { fontSize: 18, fontWeight: '600' },
});
