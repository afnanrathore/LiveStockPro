import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { BreedingDashboardStats } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function BreedingDashboardScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const token = useSessionStore((state) => state.accessToken);
  const query = useQuery({
    queryKey: ['mobile-breeding-dashboard', farmId],
    enabled: Boolean(token && farmId),
    queryFn: () =>
      apiClient.get<BreedingDashboardStats>(`/api/v1/breeding/dashboard?farmId=${farmId}`),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('breeding.dashboardTitle')}</Text>
        <Text>{t('breeding.pregnancyNotice')}</Text>
        <Text>
          {t('breeding.heatCount')}: {query.data?.heatObservations ?? 0}
        </Text>
        <Link href={'/breeding/heat' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.heatObservations')}</Text>
          </Pressable>
        </Link>
        <Link href={'/breeding/events' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.breedingEvents')}</Text>
          </Pressable>
        </Link>
        <Link href={'/breeding/follow-ups' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.reproductiveFollowUps')}</Text>
          </Pressable>
        </Link>
        <Link href={'/calving' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.calvingDashboard')}</Text>
          </Pressable>
        </Link>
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
