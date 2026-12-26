import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { MilkDashboardStats } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function MilkDashboardScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const query = useQuery({
    queryKey: ['mobile-milk-dashboard', farmId],
    enabled: Boolean(farmId),
    queryFn: () => apiClient.get<MilkDashboardStats>(`/api/v1/milk/dashboard?farmId=${farmId}`),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('milk.dashboardTitle')}</Text>
        <Text>{t('milk.missingNotice')}</Text>
        <Text>
          {t('milk.recordedToday')}: {query.data?.recordedToday ?? '0'} L
        </Text>
        <Link href={'/milk/production' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.milkProduction')}</Text>
          </Pressable>
        </Link>
        <Link href={'/milk/collections' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.milkCollections')}</Text>
          </Pressable>
        </Link>
        <Link href={'/milk/storage' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.milkStorage')}</Text>
          </Pressable>
        </Link>
        <Link href={'/milk/quality' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.milkQuality')}</Text>
          </Pressable>
        </Link>
        <Link href={'/milk/lactations' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.lactations')}</Text>
          </Pressable>
        </Link>
        <Link href={'/milk/sessions' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.milkSessions')}</Text>
          </Pressable>
        </Link>
        <Link href={'/milk/discard' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.milkDiscard')}</Text>
          </Pressable>
        </Link>
        <Link href={'/milk/sales' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.milkSales')}</Text>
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
