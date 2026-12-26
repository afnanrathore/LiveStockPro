import { healthObservationCreateSchema, healthRecordCreateSchema } from '@livestockpro/validation';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Animal, HealthRecord } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { createLocalId, submitFarmWrite } from '@/lib/submit';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function RecordObservationScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const tenantId = useSessionStore((state) => state.tenantId);
  const userId = useSessionStore((state) => state.userId);
  const [animalId, setAnimalId] = useState('');
  const [recordDate, setRecordDate] = useState('');
  const [observedSigns, setObservedSigns] = useState('');
  const [error, setError] = useState<string | null>(null);
  const animalsQuery = useQuery({
    queryKey: ['mobile-health-animals', farmId],
    enabled: Boolean(farmId),
    queryFn: () =>
      apiClient.get<{ items: Animal[] }>(`/api/v1/animals?farmId=${farmId}&pageSize=50`),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('animalHealth.observationTitle')}</Text>
        <Text>{t('animalHealth.observationNotice')}</Text>
        <TextInput
          value={animalId}
          onChangeText={setAnimalId}
          placeholder={animalsQuery.data?.items[0]?.id ?? t('animalHealth.animal')}
          style={styles.input}
        />
        <TextInput
          value={recordDate}
          onChangeText={setRecordDate}
          placeholder="YYYY-MM-DD"
          style={styles.input}
        />
        <TextInput
          value={observedSigns}
          onChangeText={setObservedSigns}
          placeholder={t('animalHealth.observedSigns')}
          style={styles.input}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable
          style={styles.button}
          onPress={() => {
            const resolvedAnimalId = animalId || animalsQuery.data?.items[0]?.id;
            const record = healthRecordCreateSchema.safeParse({
              farmId: farmId ?? undefined,
              recordDate,
              recordType: 'GENERAL_OBSERVATION',
              description: observedSigns,
            });
            const observation = healthObservationCreateSchema.safeParse({
              observationDate: recordDate,
              observedSigns,
            });
            if (!record.success || !observation.success || !resolvedAnimalId) {
              setError(t('animalHealth.validationFailed'));
              return;
            }
            const entityId = createLocalId();
            void submitFarmWrite({
              userId: userId ?? 'anonymous',
              tenantId: tenantId ?? '',
              farmId: farmId ?? '',
              entityType: 'health_record',
              entityId,
              operationType: 'CREATE',
              payload: {
                ...record.data,
                id: entityId,
                animalId: resolvedAnimalId,
                observation: observation.data,
              },
              online: async () => {
                const created = await apiClient.post<HealthRecord>(
                  `/api/v1/animals/${resolvedAnimalId}/health-records`,
                  {
                    ...record.data,
                    id: entityId,
                  },
                );
                await apiClient.post(
                  `/api/v1/health-records/${created.id}/observations`,
                  observation.data,
                );
                return created;
              },
            })
              .then((submitted) => {
                if (submitted.status === 'LOCAL') {
                  setError(t('sync.savedLocally'));
                  return;
                }
                router.replace('/health' as never);
              })
              .catch(() => setError(t('errors.generic')));
          }}
        >
          <Text style={styles.buttonText}>{t('animalHealth.save')}</Text>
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
