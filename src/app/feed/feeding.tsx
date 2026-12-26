import { feedingRecordCreateSchema } from '@livestockpro/validation';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type {
  Animal,
  FeedItem,
  FeedStorageLocation,
  FeedingRecord,
} from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function FeedingRecordsScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const [actualQuantity, setActualQuantity] = useState('');
  const [fedAt, setFedAt] = useState('');
  const [error, setError] = useState<string | null>(null);
  const records = useQuery({
    queryKey: ['mobile-feeding-records', farmId],
    enabled: Boolean(farmId),
    queryFn: () =>
      apiClient.get<{ items: FeedingRecord[] }>(
        `/api/v1/feeding-records?farmId=${farmId}&pageSize=25`,
      ),
  });
  const animals = useQuery({
    queryKey: ['mobile-feed-animals', farmId],
    enabled: Boolean(farmId),
    queryFn: () =>
      apiClient.get<{ items: Animal[] }>(`/api/v1/animals?farmId=${farmId}&pageSize=50`),
  });
  const items = useQuery({
    queryKey: ['mobile-feed-items'],
    queryFn: () => apiClient.get<{ items: FeedItem[] }>('/api/v1/feed-items?pageSize=50'),
  });
  const storage = useQuery({
    queryKey: ['mobile-feed-storage', farmId],
    enabled: Boolean(farmId),
    queryFn: () =>
      apiClient.get<FeedStorageLocation[]>(`/api/v1/feed-storage-locations?farmId=${farmId}`),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('feed.feedingTitle')}</Text>
        <Text>{t('feed.plannedNotice')}</Text>
        <TextInput
          value={fedAt}
          onChangeText={setFedAt}
          placeholder="YYYY-MM-DD"
          style={styles.input}
        />
        <TextInput
          value={actualQuantity}
          onChangeText={setActualQuantity}
          placeholder={t('feed.actualQuantity')}
          style={styles.input}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable
          style={styles.button}
          onPress={() => {
            const item = items.data?.items[0];
            const parsed = feedingRecordCreateSchema.safeParse({
              farmId: farmId ?? undefined,
              animalId: animals.data?.items[0]?.id,
              feedItemId: item?.id,
              storageLocationId: storage.data?.[0]?.id,
              fedAt,
              actualQuantity,
              unit: item?.unit,
              idempotencyKey: `mobile-feed-${Date.now()}`,
            });
            if (!parsed.success) {
              setError(t('feed.validationFailed'));
              return;
            }
            void apiClient
              .post('/api/v1/feeding-records', parsed.data)
              .then(() => records.refetch())
              .catch(() => setError(t('errors.generic')));
          }}
        >
          <Text style={styles.buttonText}>{t('feed.save')}</Text>
        </Pressable>
        {records.data?.items.map((item) => (
          <Text key={item.id}>
            {item.actualQuantity} {item.unit}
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
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#ffffff',
  },
  button: {
    backgroundColor: '#14532d',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: { color: '#ffffff', fontWeight: '600' },
  error: { color: '#b91c1c' },
});
