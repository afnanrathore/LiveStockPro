import { vaccinationPlanCreateSchema } from '@livestockpro/validation';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Animal, Vaccine } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { createLocalId, submitFarmWrite } from '@/lib/submit';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function PlanVaccinationScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const tenantId = useSessionStore((state) => state.tenantId);
  const userId = useSessionStore((state) => state.userId);
  const [animalId, setAnimalId] = useState('');
  const [vaccineId, setVaccineId] = useState('');
  const [plannedDate, setPlannedDate] = useState('');
  const [error, setError] = useState<string | null>(null);
  const animalsQuery = useQuery({
    queryKey: ['mobile-vaccination-animals', farmId],
    enabled: Boolean(farmId),
    queryFn: () =>
      apiClient.get<{ items: Animal[] }>(`/api/v1/animals?farmId=${farmId}&pageSize=50`),
  });
  const vaccinesQuery = useQuery({
    queryKey: ['mobile-vaccines'],
    queryFn: () => apiClient.get<{ items: Vaccine[] }>('/api/v1/vaccines?pageSize=50'),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('vaccination.planTitle')}</Text>
        <Text>{t('vaccination.plannedNotice')}</Text>
        <TextInput
          value={animalId}
          onChangeText={setAnimalId}
          placeholder={animalsQuery.data?.items[0]?.id ?? t('vaccination.animal')}
          style={styles.input}
        />
        <TextInput
          value={vaccineId}
          onChangeText={setVaccineId}
          placeholder={vaccinesQuery.data?.items[0]?.id ?? t('vaccination.vaccine')}
          style={styles.input}
        />
        <TextInput
          value={plannedDate}
          onChangeText={setPlannedDate}
          placeholder="YYYY-MM-DD"
          style={styles.input}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable
          style={styles.button}
          onPress={() => {
            const parsed = vaccinationPlanCreateSchema.safeParse({
              animalId: animalId || animalsQuery.data?.items[0]?.id,
              farmId: farmId ?? undefined,
              vaccineId: vaccineId || vaccinesQuery.data?.items[0]?.id,
              plannedDate,
              doseSequence: 1,
            });
            if (!parsed.success) {
              setError(t('vaccination.validationFailed'));
              return;
            }
            const entityId = createLocalId();
            void submitFarmWrite({
              userId: userId ?? 'anonymous',
              tenantId: tenantId ?? '',
              farmId: farmId ?? '',
              entityType: 'vaccination_plan',
              entityId,
              operationType: 'CREATE',
              payload: { ...parsed.data, id: entityId, animalId: parsed.data.animalId },
              online: () =>
                apiClient.post('/api/v1/vaccination-plans', { ...parsed.data, id: entityId }),
            })
              .then((submitted) => {
                if (submitted.status === 'LOCAL') {
                  setError(t('sync.savedLocally'));
                  return;
                }
                router.replace('/vaccinations' as never);
              })
              .catch(() => setError(t('errors.generic')));
          }}
        >
          <Text style={styles.buttonText}>{t('vaccination.save')}</Text>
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
