import { newbornRegistrationSchema } from '@livestockpro/validation';
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Animal, CalvingOffspring, CalvingRecord } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';

export default function CalvingDetailsScreen() {
  const t = useLocaleStore((state) => state.t);
  const { id } = useLocalSearchParams<{ id: string }>();
  const [identificationNumber, setIdentificationNumber] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const query = useQuery({
    queryKey: ['mobile-calving', id],
    enabled: Boolean(id),
    queryFn: () =>
      apiClient.get<
        CalvingRecord & { dam?: { speciesId?: string }; offspring?: CalvingOffspring[] }
      >(`/api/v1/calving-records/${id}`),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('calving.detailsTitle')}</Text>
        <Text>
          {t('calving.outcome')}: {query.data?.outcome}
        </Text>
        <Text>{t('calving.complicationNotice')}</Text>
        <Text style={styles.title}>{t('calving.newbornTitle')}</Text>
        <TextInput
          value={identificationNumber}
          onChangeText={setIdentificationNumber}
          placeholder={t('calving.identification')}
          style={styles.input}
        />
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder={t('calving.name')}
          style={styles.input}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable
          style={styles.button}
          onPress={() => {
            const parsed = newbornRegistrationSchema.safeParse({
              idempotencyKey: `mobile-newborn-${Date.now()}`,
              offspring: [
                {
                  sequence: 1,
                  identificationNumber,
                  name,
                  sex: 'FEMALE',
                  speciesId: query.data?.dam?.speciesId,
                },
              ],
            });
            if (!parsed.success) {
              setError(t('calving.validationFailed'));
              return;
            }
            void apiClient
              .post<{ animals: Animal[] }>(`/api/v1/calving-records/${id}/newborns`, parsed.data)
              .then((result) => {
                const first = result.animals[0];
                router.replace((first ? `/animals/${first.id}` : `/calving/${id}`) as never);
              })
              .catch(() => setError(t('errors.generic')));
          }}
        >
          <Text style={styles.buttonText}>{t('calving.save')}</Text>
        </Pressable>
        {query.data?.offspring?.map((item) => (
          <Text key={item.id}>
            {item.sequence} · {item.animalId ?? '—'}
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
