import { animalTransferSchema } from '@livestockpro/validation';
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { ErrorState, Field, PrimaryButton, Screen, Title } from '@/components/ui';
import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';

export default function AnimalTransferScreen() {
  const t = useLocaleStore((state) => state.t);
  const { id } = useLocalSearchParams<{ id: string }>();
  const [destinationFarmId, setDestinationFarmId] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const farms = useQuery({
    queryKey: ['mobile-farms'],
    queryFn: () => apiClient.get<Array<{ id: string; name: string }>>('/api/v1/me/farms'),
  });

  return (
    <Screen>
      <Title>{t('animals.transferTitle')}</Title>
      <Field
        label={t('animals.destinationFarm')}
        value={destinationFarmId}
        onChangeText={setDestinationFarmId}
        placeholder={farms.data?.[0]?.id}
      />
      <Field label={t('animals.reason')} value={reason} onChangeText={setReason} />
      {error ? <ErrorState label={error} /> : null}
      <PrimaryButton
        label={t('animals.transfer')}
        onPress={() => {
          const parsed = animalTransferSchema.safeParse({ destinationFarmId, reason });
          if (!parsed.success || !id) {
            setError(t('animals.validationFailed'));
            return;
          }
          Alert.alert(t('animals.transferTitle'), t('animals.reason'), [
            { text: t('animals.cancel'), style: 'cancel' },
            {
              text: t('animals.transfer'),
              onPress: () => {
                void apiClient
                  .post(`/api/v1/animals/${id}/transfer`, parsed.data)
                  .then(() => router.back())
                  .catch(() => setError(t('errors.generic')));
              },
            },
          ]);
        }}
      />
    </Screen>
  );
}
