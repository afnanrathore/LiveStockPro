import { breedingEventRecordCreateSchema } from '@livestockpro/validation';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Animal, BreedingEventRecord } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { createLocalId, submitFarmWrite } from '@/lib/submit';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function BreedingEventsScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const tenantId = useSessionStore((state) => state.tenantId);
  const userId = useSessionStore((state) => state.userId);
  const [breedingDate, setBreedingDate] = useState('');
  const [error, setError] = useState<string | null>(null);
  const animals = useQuery({
    queryKey: ['mobile-breeding-animals', farmId],
    enabled: Boolean(farmId),
    queryFn: () =>
      apiClient.get<{ items: Animal[] }>(`/api/v1/animals?farmId=${farmId}&pageSize=50`),
  });
  const query = useQuery({
    queryKey: ['mobile-breeding-events', farmId],
    enabled: Boolean(farmId),
    queryFn: () =>
      apiClient.get<{ items: BreedingEventRecord[] }>(
        `/api/v1/breeding-events?farmId=${farmId}&pageSize=25`,
      ),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('breeding.eventsTitle')}</Text>
        <Text>{t('breeding.pregnancyNotice')}</Text>
        <TextInput
          value={breedingDate}
          onChangeText={setBreedingDate}
          placeholder="YYYY-MM-DD"
          style={styles.input}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable
          style={styles.button}
          onPress={() => {
            const dam = animals.data?.items.find((item) => item.sex === 'FEMALE');
            const parsed = breedingEventRecordCreateSchema.safeParse({
              farmId: farmId ?? undefined,
              animalId: dam?.id,
              breedingDate,
              method: 'NATURAL',
              idempotencyKey: `mobile-breed-${Date.now()}`,
            });
            if (!parsed.success) {
              setError(t('breeding.validationFailed'));
              return;
            }
            const entityId = createLocalId();
            void submitFarmWrite({
              userId: userId ?? 'anonymous',
              tenantId: tenantId ?? '',
              farmId: farmId ?? '',
              entityType: 'breeding_event',
              entityId,
              operationType: 'CREATE',
              payload: { ...parsed.data, id: entityId, animalId: parsed.data.animalId },
              online: () =>
                apiClient.post('/api/v1/breeding-events', { ...parsed.data, id: entityId }),
            })
              .then((submitted) => {
                if (submitted.status === 'LOCAL') {
                  setError(t('sync.savedLocally'));
                  return;
                }
                void query.refetch();
              })
              .catch(() => setError(t('errors.generic')));
          }}
        >
          <Text style={styles.buttonText}>{t('breeding.save')}</Text>
        </Pressable>
        {query.data?.items.map((item) => (
          <Text key={item.id}>
            {item.method} · {item.breedingDate} · {item.attemptNumber}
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
