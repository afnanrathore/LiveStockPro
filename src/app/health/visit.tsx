import { clinicalVisitCreateSchema, healthRecordCreateSchema } from '@livestockpro/validation';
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

export default function ClinicalVisitScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const tenantId = useSessionStore((state) => state.tenantId);
  const userId = useSessionStore((state) => state.userId);
  const [animalId, setAnimalId] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [clinician, setClinician] = useState('');
  const [visitReason, setVisitReason] = useState('');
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
        <Text style={styles.title}>{t('animalHealth.visitTitle')}</Text>
        <Text>{t('animalHealth.recordkeepingNotice')}</Text>
        <TextInput
          value={animalId}
          onChangeText={setAnimalId}
          placeholder={animalsQuery.data?.items[0]?.id ?? t('animalHealth.animal')}
          style={styles.input}
        />
        <TextInput
          value={visitDate}
          onChangeText={setVisitDate}
          placeholder="YYYY-MM-DD"
          style={styles.input}
        />
        <TextInput
          value={clinician}
          onChangeText={setClinician}
          placeholder={t('animalHealth.clinician')}
          style={styles.input}
        />
        <TextInput
          value={visitReason}
          onChangeText={setVisitReason}
          placeholder={t('animalHealth.visitReason')}
          style={styles.input}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable
          style={styles.button}
          onPress={() => {
            const resolvedAnimalId = animalId || animalsQuery.data?.items[0]?.id;
            const record = healthRecordCreateSchema.safeParse({
              farmId: farmId ?? undefined,
              recordDate: visitDate,
              recordType: 'CLINICAL_VISIT',
              description: visitReason,
            });
            const visit = clinicalVisitCreateSchema.safeParse({
              visitDate,
              clinician,
              visitReason,
            });
            if (!record.success || !visit.success || !resolvedAnimalId) {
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
                clinicalVisit: visit.data,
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
                  `/api/v1/health-records/${created.id}/clinical-visits`,
                  visit.data,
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
