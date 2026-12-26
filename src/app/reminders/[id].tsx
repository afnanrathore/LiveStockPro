import { reminderSnoozeSchema } from '@livestockpro/validation';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import type { Reminder } from '@livestockpro/shared-types';

import {
  Body,
  ErrorState,
  Field,
  LoadingState,
  PrimaryButton,
  Screen,
  Title,
} from '@/components/ui';
import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';
import { canShowAction, useSessionStore } from '@/stores/session-store';

export default function ReminderDetailsScreen() {
  const t = useLocaleStore((state) => state.t);
  const permissions = useSessionStore((state) => state.permissions);
  const { id } = useLocalSearchParams<{ id: string }>();
  const [snoozeDate, setSnoozeDate] = useState('');
  const [error, setError] = useState<string | null>(null);
  const query = useQuery({
    queryKey: ['mobile-reminder', id],
    enabled: Boolean(id),
    queryFn: () => apiClient.get<Reminder>(`/api/v1/reminders/${id}`),
  });

  if (query.isPending) {
    return (
      <Screen>
        <LoadingState label={t('reminders.loading')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>{query.data?.title ?? t('reminders.detailsTitle')}</Title>
      <Body>
        {query.data?.status} · {query.data?.dueAt}
      </Body>
      {query.data?.isEstimate ? <Body>{t('reminders.estimateNotice')}</Body> : null}
      {error ? <ErrorState label={error} /> : null}
      {canShowAction('reminders.complete', permissions) ? (
        <PrimaryButton
          label={t('reminders.complete')}
          onPress={() => {
            void apiClient
              .post(`/api/v1/reminders/${id}/complete`, {})
              .then(() => query.refetch())
              .catch(() => setError(t('errors.generic')));
          }}
        />
      ) : null}
      <Field
        label={t('reminders.snooze')}
        value={snoozeDate}
        onChangeText={setSnoozeDate}
        placeholder="YYYY-MM-DD"
      />
      <PrimaryButton
        label={t('reminders.snooze')}
        onPress={() => {
          const parsed = reminderSnoozeSchema.safeParse({ snoozedUntil: snoozeDate });
          if (!parsed.success) {
            setError(t('reminders.validationFailed'));
            return;
          }
          void apiClient
            .post(`/api/v1/reminders/${id}/snooze`, parsed.data)
            .then(() => query.refetch())
            .catch(() => setError(t('errors.generic')));
        }}
      />
      {canShowAction('reminders.cancel', permissions) ? (
        <PrimaryButton
          label={t('reminders.cancel')}
          onPress={() => {
            Alert.alert(t('reminders.cancel'), t('reminders.cancelConfirm'), [
              { text: t('animals.cancel'), style: 'cancel' },
              {
                text: t('reminders.cancel'),
                onPress: () => {
                  void apiClient
                    .post(`/api/v1/reminders/${id}/cancel`, {})
                    .then(() => query.refetch());
                },
              },
            ]);
          }}
        />
      ) : null}
      <PrimaryButton
        label={t('reminders.reopen')}
        onPress={() => {
          void apiClient
            .post(`/api/v1/reminders/${id}/reopen`, {})
            .then(() => query.refetch())
            .catch(() => setError(t('errors.generic')));
        }}
      />
    </Screen>
  );
}
