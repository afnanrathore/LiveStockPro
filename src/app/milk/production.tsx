import { milkProductionCreateSchema } from '@livestockpro/validation';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Animal, MilkProductionRecord, MilkingSession } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function MilkProductionScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const [quantity, setQuantity] = useState('');
  const [producedAt, setProducedAt] = useState('');
  const [error, setError] = useState<string | null>(null);
  const animals = useQuery({
    queryKey: ['mobile-milk-animals', farmId],
    enabled: Boolean(farmId),
    queryFn: () => apiClient.get<{ items: Animal[] }>(`/api/v1/animals?farmId=${farmId}&pageSize=50`),
  });
  const sessions = useQuery({
    queryKey: ['mobile-milk-sessions', farmId],
    enabled: Boolean(farmId),
    queryFn: () => apiClient.get<MilkingSession[]>(`/api/v1/milking-sessions?farmId=${farmId}`),
  });
  const records = useQuery({
    queryKey: ['mobile-milk-production', farmId],
    enabled: Boolean(farmId),
    queryFn: () =>
      apiClient.get<{ items: MilkProductionRecord[] }>(`/api/v1/milk-production?farmId=${farmId}&pageSize=25`),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('milk.productionTitle')}</Text>
        <Text>{sessions.data?.[0]?.name ?? t('milk.session')}</Text>
        <TextInput value={producedAt} onChangeText={setProducedAt} placeholder="YYYY-MM-DD" style={styles.input} />
        <TextInput value={quantity} onChangeText={setQuantity} placeholder={t('milk.quantity')} style={styles.input} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable
          style={styles.button}
          onPress={() => {
            const animal = animals.data?.items.find((item) => item.sex === 'FEMALE');
            const parsed = milkProductionCreateSchema.safeParse({
              farmId: farmId ?? undefined,
              animalId: animal?.id,
              sessionId: sessions.data?.[0]?.id,
              producedAt,
              quantity,
              unit: 'LITER',
              idempotencyKey: `mobile-milk-${Date.now()}`,
            });
            if (!parsed.success) {
              setError(t('milk.validationFailed'));
              return;
            }
            void apiClient
              .post('/api/v1/milk-production', parsed.data)
              .then(() => records.refetch())
              .catch(() => setError(t('errors.generic')));
          }}
        >
          <Text style={styles.buttonText}>{t('milk.save')}</Text>
        </Pressable>
        {records.data?.items.map((item) => (
          <Text key={item.id}>
            {item.quantity} {item.unit}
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
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 12, padding: 12, backgroundColor: '#ffffff' },
  button: { backgroundColor: '#14532d', borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  buttonText: { color: '#ffffff', fontWeight: '600' },
  error: { color: '#b91c1c' },
});
