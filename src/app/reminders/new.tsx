import { reminderCreateSchema } from '@livestockpro/validation';
import { router } from 'expo-router';
import { useState } from 'react';

import type { Reminder } from '@livestockpro/shared-types';

import { ErrorState, Field, PrimaryButton, Screen, Title } from '@/components/ui';
import { apiClient } from '@/lib/api';
import { submitFarmWrite } from '@/lib/submit';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function ReminderCreateScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const tenantId = useSessionStore((state) => state.tenantId);
  const userId = useSessionStore((state) => state.userId);
  const [title, setTitle] = useState('');
  const [dueAt, setDueAt] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  return (
    <Screen>
      <Title>{t('reminders.createTitle')}</Title>
      <Field label={t('reminders.title')} value={title} onChangeText={setTitle} />
      <Field
        label={t('reminders.dueAt')}
        value={dueAt}
        onChangeText={setDueAt}
        placeholder="YYYY-MM-DD"
      />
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
          const entityId =
            globalThis.crypto?.randomUUID?.() ??
            `00000000-0000-4000-8000-${Date.now().toString().padStart(12, '0')}`;
          void submitFarmWrite({
            userId: userId ?? 'anonymous',
            tenantId: tenantId ?? '',
            farmId: farmId ?? '',
            entityType: 'reminder',
            entityId,
            operationType: 'CREATE',
            payload: { ...parsed.data, id: entityId },
            online: () =>
              apiClient.post<Reminder>('/api/v1/reminders', { ...parsed.data, id: entityId }),
          })
            .then((submitted) => {
              if (submitted.status === 'LOCAL') {
                setError(t('sync.savedLocally'));
                return;
              }
              router.replace(`/reminders/${entityId}` as never);
            })
            .catch(() => setError(t('errors.generic')))
            .finally(() => setSubmitting(false));
        }}
      />
    </Screen>
  );
}
