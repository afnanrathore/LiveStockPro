import { pregnancyCreateSchema } from '@livestockpro/validation';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Animal, Pregnancy } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { createLocalId, submitFarmWrite } from '@/lib/submit';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function RegisterPregnancyScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const tenantId = useSessionStore((state) => state.tenantId);
  const userId = useSessionStore((state) => state.userId);
  const [animalId, setAnimalId] = useState('');
  const [breedingDate, setBreedingDate] = useState('');
  const [error, setError] = useState<string | null>(null);
  const animalsQuery = useQuery({
    queryKey: ['mobile-pregnancy-animals', farmId],
    enabled: Boolean(farmId),
    queryFn: () =>
      apiClient.get<{ items: Animal[] }>(`/api/v1/animals?farmId=${farmId}&pageSize=50`),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('pregnancy.registerTitle')}</Text>
        <Text>{t('pregnancy.estimateNotice')}</Text>
        <TextInput
          value={animalId}
          onChangeText={setAnimalId}
          placeholder={animalsQuery.data?.items[0]?.id ?? t('pregnancy.animal')}
          style={styles.input}
        />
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
            const parsed = pregnancyCreateSchema.safeParse({
              animalId: animalId || animalsQuery.data?.items[0]?.id,
              farmId: farmId ?? undefined,
              breedingDate: breedingDate || undefined,
            });
            if (!parsed.success) {
              setError(t('pregnancy.validationFailed'));
              return;
            }
            const entityId = createLocalId();
            void submitFarmWrite({
              userId: userId ?? 'anonymous',
              tenantId: tenantId ?? '',
              farmId: farmId ?? '',
              entityType: 'pregnancy',
              entityId,
              operationType: 'CREATE',
              payload: { ...parsed.data, id: entityId, animalId: parsed.data.animalId },
              online: () =>
                apiClient.post<Pregnancy>('/api/v1/pregnancies', { ...parsed.data, id: entityId }),
            })
              .then((submitted) => {
                if (submitted.status === 'LOCAL') {
                  setError(t('sync.savedLocally'));
                  return;
                }
                router.replace(`/pregnancies/${entityId}` as never);
              })
              .catch(() => setError(t('errors.generic')));
          }}
        >
          <Text style={styles.buttonText}>{t('pregnancy.save')}</Text>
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
