import { feedReceiptCreateSchema } from '@livestockpro/validation';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { FeedItem, FeedStorageLocation } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function FeedReceiveScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const [quantity, setQuantity] = useState('');
  const [lotNumber, setLotNumber] = useState('');
  const [receivedDate, setReceivedDate] = useState('');
  const [error, setError] = useState<string | null>(null);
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
        <Text style={styles.title}>{t('feed.receiveTitle')}</Text>
        <TextInput
          value={quantity}
          onChangeText={setQuantity}
          placeholder={t('feed.quantity')}
          style={styles.input}
        />
        <TextInput
          value={lotNumber}
          onChangeText={setLotNumber}
          placeholder={t('feed.lotNumber')}
          style={styles.input}
        />
        <TextInput
          value={receivedDate}
          onChangeText={setReceivedDate}
          placeholder="YYYY-MM-DD"
          style={styles.input}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable
          style={styles.button}
          onPress={() => {
            const item = items.data?.items[0];
            const location = storage.data?.[0];
            const parsed = feedReceiptCreateSchema.safeParse({
              farmId: farmId ?? undefined,
              feedItemId: item?.id,
              storageLocationId: location?.id,
              quantity,
              unit: item?.unit,
              lotNumber,
              receivedDate,
              idempotencyKey: `mobile-receipt-${Date.now()}`,
            });
            if (!parsed.success) {
              setError(t('feed.validationFailed'));
              return;
            }
            void apiClient
              .post('/api/v1/feed-receipts', parsed.data)
              .then(() => router.replace('/feed' as never))
              .catch(() => setError(t('errors.generic')));
          }}
        >
          <Text style={styles.buttonText}>{t('feed.save')}</Text>
        </Pressable>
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
