import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Pregnancy } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';

export default function RecordBreedingEventScreen() {
  const t = useLocaleStore((state) => state.t);
  const { id } = useLocalSearchParams<{ id: string }>();
  const [breedingDate, setBreedingDate] = useState('');
  const pregnancyQuery = useQuery({
    queryKey: ['mobile-pregnancy', id],
    enabled: Boolean(id),
    queryFn: () => apiClient.get<Pregnancy>(`/api/v1/pregnancies/${id}`),
  });
  return (
    <SafeAreaView style={styles.safeArea}>
      <Text style={styles.title}>{t('pregnancy.recordBreeding')}</Text>
      <TextInput value={breedingDate} onChangeText={setBreedingDate} placeholder="YYYY-MM-DD" style={styles.input} />
      <Pressable
        style={styles.button}
        onPress={() => {
          const animalId = pregnancyQuery.data?.animalId;
          if (!animalId) return;
          void apiClient
            .post(`/api/v1/animals/${animalId}/breeding-events`, {
              breedingDate,
              method: 'UNKNOWN',
            })
            .then(() => router.back());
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
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 12, padding: 12, backgroundColor: '#ffffff' },
  button: { backgroundColor: '#14532d', borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  buttonText: { color: '#ffffff', fontWeight: '600' },
});
