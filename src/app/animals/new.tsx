import { animalCreateSchema } from '@livestockpro/validation';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Animal, Species } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { submitFarmWrite } from '@/lib/submit';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function RegisterAnimalScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const tenantId = useSessionStore((state) => state.tenantId);
  const userId = useSessionStore((state) => state.userId);
  const [identificationNumber, setIdentificationNumber] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const speciesQuery = useQuery({
    queryKey: ['species'],
    queryFn: () => apiClient.get<Species[]>('/api/v1/species'),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('animals.registerTitle')}</Text>
        <TextInput
          value={identificationNumber}
          onChangeText={setIdentificationNumber}
          placeholder={t('animals.identificationNumber')}
          style={styles.input}
        />
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder={t('animals.name')}
          style={styles.input}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable
          style={styles.button}
          onPress={() => {
            const parsed = animalCreateSchema.safeParse({
              farmId: farmId ?? undefined,
              identificationNumber,
              name,
              speciesId: speciesQuery.data?.[0]?.id,
              sex: 'FEMALE',
              acquisitionType: 'BIRTH',
            });
            if (!parsed.success) {
              setError(t('animals.validationFailed'));
              return;
            }
            const entityId =
              globalThis.crypto?.randomUUID?.() ??
              `00000000-0000-4000-8000-${Date.now().toString().padStart(12, '0')}`;
            void submitFarmWrite({
              userId: userId ?? 'anonymous',
              tenantId: tenantId ?? '',
              farmId: farmId ?? '',
              entityType: 'animal',
              entityId,
              operationType: 'CREATE',
              payload: { ...parsed.data, id: entityId },
              online: () =>
                apiClient.post<Animal>('/api/v1/animals', { ...parsed.data, id: entityId }),
            })
              .then((submitted) => {
                if (submitted.status === 'LOCAL') {
                  setError(t('sync.savedLocally'));
                  return;
                }
                router.replace(`/animals/${entityId}` as never);
              })
              .catch(() => setError(t('errors.generic')));
          }}
        >
          <Text style={styles.buttonText}>{t('animals.save')}</Text>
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
