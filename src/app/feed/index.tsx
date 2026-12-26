import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { FeedDashboardStats, FeedInventory } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function FeedDashboardScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const token = useSessionStore((state) => state.accessToken);
  const dashboard = useQuery({
    queryKey: ['mobile-feed-dashboard', farmId],
    enabled: Boolean(token && farmId),
    queryFn: () => apiClient.get<FeedDashboardStats>(`/api/v1/feed/dashboard?farmId=${farmId}`),
  });
  const inventory = useQuery({
    queryKey: ['mobile-feed-inventory', farmId],
    enabled: Boolean(token && farmId),
    queryFn: () =>
      apiClient.get<{ items: FeedInventory[] }>(
        `/api/v1/feed-inventory?farmId=${farmId}&pageSize=25`,
      ),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('feed.dashboardTitle')}</Text>
        <Text>{t('feed.referenceNotice')}</Text>
        <Text>
          {t('feed.lowStockCount')}: {dashboard.data?.lowStockCount ?? 0}
        </Text>
        <Link href={'/feed/suppliers' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.feedSuppliers')}</Text>
          </Pressable>
        </Link>
        <Link href={'/feed/storage' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.feedStorage')}</Text>
          </Pressable>
        </Link>
        <Link href={'/feed/catalog' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.feedCatalog')}</Text>
          </Pressable>
        </Link>
        <Link href={'/feed/receive' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.feedReceive')}</Text>
          </Pressable>
        </Link>
        <Link href={'/feed/feeding' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.feedingRecords')}</Text>
          </Pressable>
        </Link>
        <Link href={'/feed/plans' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.feedPlans')}</Text>
          </Pressable>
        </Link>
        {inventory.data?.items.map((item) => (
          <Pressable key={item.id} style={styles.card}>
            <Text style={styles.cardTitle}>
              {item.quantityOnHand} {item.unit}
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
