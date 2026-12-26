import { calvingRecordCreateSchema } from '@livestockpro/validation';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Animal, CalvingRecord } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function CalvingCreateScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const [calvedAt, setCalvedAt] = useState('');
  const [error, setError] = useState<string | null>(null);
  const animals = useQuery({
    queryKey: ['mobile-breeding-animals', farmId],
    enabled: Boolean(farmId),
    queryFn: () =>
      apiClient.get<{ items: Animal[] }>(`/api/v1/animals?farmId=${farmId}&pageSize=50`),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('calving.createTitle')}</Text>
        <Text>{t('calving.complicationNotice')}</Text>
        <TextInput
          value={calvedAt}
          onChangeText={setCalvedAt}
          placeholder="YYYY-MM-DD"
          style={styles.input}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable
          style={styles.button}
          onPress={() => {
            const dam = animals.data?.items.find((item) => item.sex === 'FEMALE');
            const parsed = calvingRecordCreateSchema.safeParse({
              farmId: farmId ?? undefined,
              damAnimalId: dam?.id,
              calvedAt,
              outcome: 'NORMAL_BIRTH',
              offspringCount: 1,
              idempotencyKey: `mobile-calving-${Date.now()}`,
            });
            if (!parsed.success) {
              setError(t('calving.validationFailed'));
              return;
            }
            void apiClient
              .post<CalvingRecord>('/api/v1/calving-records', parsed.data)
              .then((created) => router.replace(`/calving/${created.id}` as never))
              .catch(() => setError(t('errors.generic')));
          }}
        >
          <Text style={styles.buttonText}>{t('calving.save')}</Text>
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
