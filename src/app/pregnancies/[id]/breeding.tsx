import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Pregnancy } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { createLocalId, submitFarmWrite } from '@/lib/submit';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function RecordBreedingEventScreen() {
  const t = useLocaleStore((state) => state.t);
  const { id } = useLocalSearchParams<{ id: string }>();
  const farmId = useSessionStore((state) => state.activeFarmId);
  const tenantId = useSessionStore((state) => state.tenantId);
  const userId = useSessionStore((state) => state.userId);
  const [breedingDate, setBreedingDate] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const pregnancyQuery = useQuery({
    queryKey: ['mobile-pregnancy', id],
    enabled: Boolean(id),
    queryFn: () => apiClient.get<Pregnancy>(`/api/v1/pregnancies/${id}`),
  });
  return (
    <SafeAreaView style={styles.safeArea}>
      <Text style={styles.title}>{t('pregnancy.recordBreeding')}</Text>
      <TextInput
        value={breedingDate}
        onChangeText={setBreedingDate}
        placeholder="YYYY-MM-DD"
        style={styles.input}
      />
      {status ? <Text>{status}</Text> : null}
      <Pressable
        style={styles.button}
        onPress={() => {
          const animalId = pregnancyQuery.data?.animalId;
          if (!animalId) return;
          const entityId = createLocalId();
          const payload = {
            id: entityId,
            farmId,
            animalId,
            breedingDate,
            method: 'UNKNOWN',
            idempotencyKey: `mobile-preg-breed-${entityId}`,
          };
          void submitFarmWrite({
            userId: userId ?? 'anonymous',
            tenantId: tenantId ?? '',
            farmId: farmId ?? '',
            entityType: 'breeding_event',
            entityId,
            operationType: 'CREATE',
            payload,
            online: () => apiClient.post('/api/v1/breeding-events', payload),
          }).then((submitted) => {
            if (submitted.status === 'LOCAL') {
              setStatus(t('sync.savedLocally'));
              return;
            }
            router.back();
          });
        }}
      >
        <Text style={styles.buttonText}>{t('pregnancy.save')}</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc', padding: 20, gap: 12 },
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
});
