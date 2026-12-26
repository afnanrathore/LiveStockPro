import { useQuery } from '@tanstack/react-query';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { FeedItem } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';

export default function FeedCatalogScreen() {
  const t = useLocaleStore((state) => state.t);
  const query = useQuery({
    queryKey: ['mobile-feed-items'],
    queryFn: () => apiClient.get<{ items: FeedItem[] }>('/api/v1/feed-items?pageSize=50'),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('feed.catalogTitle')}</Text>
        {query.data?.items.map((item) => (
          <Text key={item.id}>
            {item.name} · {item.unit}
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
