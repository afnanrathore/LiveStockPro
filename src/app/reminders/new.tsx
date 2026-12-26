import { reminderCreateSchema } from '@livestockpro/validation';
import { router } from 'expo-router';
import { useState } from 'react';

import type { Reminder } from '@livestockpro/shared-types';

import { ErrorState, Field, PrimaryButton, Screen, Title } from '@/components/ui';
import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function ReminderCreateScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const [title, setTitle] = useState('');
  const [dueAt, setDueAt] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  return (
    <Screen>
      <Title>{t('reminders.createTitle')}</Title>
      <Field label={t('reminders.title')} value={title} onChangeText={setTitle} />
      <Field label={t('reminders.dueAt')} value={dueAt} onChangeText={setDueAt} placeholder="YYYY-MM-DD" />
      {error ? <ErrorState label={error} /> : null}
      <PrimaryButton
        label={t('reminders.save')}
        disabled={submitting}
        onPress={() => {
          const parsed = reminderCreateSchema.safeParse({
            farmId: farmId ?? undefined,
            title,
            dueAt,
            idempotencyKey: `mobile-reminder-${Date.now()}`,
          });
          if (!parsed.success) {
            setError(t('reminders.validationFailed'));
            return;
          }
          setSubmitting(true);
          void apiClient
            .post<Reminder>('/api/v1/reminders', parsed.data)
            .then((reminder) => router.replace(`/reminders/${reminder.id}` as never))
            .catch(() => setError(t('errors.generic')))
            .finally(() => setSubmitting(false));
        }}
      />
    </Screen>
  );
}
