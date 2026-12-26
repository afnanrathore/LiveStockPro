import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Animal } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { submitFarmWrite } from '@/lib/submit';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function EditAnimalScreen() {
  const t = useLocaleStore((state) => state.t);
  const { id } = useLocalSearchParams<{ id: string }>();
  const farmId = useSessionStore((state) => state.activeFarmId);
  const tenantId = useSessionStore((state) => state.tenantId);
  const userId = useSessionStore((state) => state.userId);
  const [status, setStatus] = useState<string | null>(null);
  const query = useQuery({
    queryKey: ['mobile-animal', id],
    enabled: Boolean(id),
    queryFn: () => apiClient.get<Animal>(`/api/v1/animals/${id}`),
  });
  const [name, setName] = useState<string | null>(null);
  const value = name ?? query.data?.name ?? '';

  return (
    <SafeAreaView style={styles.safeArea}>
      <Text style={styles.title}>{t('animals.editTitle')}</Text>
      <TextInput value={value} onChangeText={setName} style={styles.input} />
      {status ? <Text>{status}</Text> : null}
      <Pressable
        style={styles.button}
        onPress={() => {
          if (!id) return;
          void submitFarmWrite({
            userId: userId ?? 'anonymous',
            tenantId: tenantId ?? '',
            farmId: farmId ?? query.data?.farmId ?? '',
            entityType: 'animal',
            entityId: id,
            operationType: 'UPDATE',
            payload: { name: value },
            online: () => apiClient.patch(`/api/v1/animals/${id}`, { name: value }),
          }).then((submitted) => {
            if (submitted.status === 'LOCAL') {
              setStatus(t('sync.savedLocally'));
              return;
            }
            router.back();
          });
        }}
      >
        <Text style={styles.buttonText}>{t('animals.save')}</Text>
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
