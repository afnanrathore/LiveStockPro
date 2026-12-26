import { milkDiscardCreateSchema } from '@livestockpro/validation';
import { useState } from 'react';

import { Body, ErrorState, Field, PrimaryButton, Screen, Title } from '@/components/ui';
import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function MilkDiscardScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const [discardedAt, setDiscardedAt] = useState('');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [saved, setSaved] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  return (
    <Screen>
      <Title>{t('milk.discardTitle')}</Title>
      <Body>{t('milk.withdrawalNotice')}</Body>
      <Field
        label={t('milk.producedAt')}
        value={discardedAt}
        onChangeText={setDiscardedAt}
        placeholder="YYYY-MM-DD"
      />
      <Field label={t('milk.quantity')} value={quantity} onChangeText={setQuantity} />
      <Field label={t('milk.reason')} value={reason} onChangeText={setReason} />
      {error ? <ErrorState label={error} /> : null}
      {saved ? <Body>{saved}</Body> : null}
      <PrimaryButton
        label={t('milk.save')}
        disabled={submitting}
        onPress={() => {
          const parsed = milkDiscardCreateSchema.safeParse({
            farmId: farmId ?? undefined,
            discardedAt,
            quantity,
            unit: 'LITER',
            reason,
            idempotencyKey: `mobile-discard-${Date.now()}`,
          });
          if (!parsed.success) {
            setError(t('milk.validationFailed'));
            return;
          }
          setSubmitting(true);
          void apiClient
            .post<{ quantity: string; unit: string; reason: string }>(
              '/api/v1/milk-discards',
              parsed.data,
            )
            .then((result) => setSaved(`${result.quantity} ${result.unit} · ${result.reason}`))
            .catch(() => setError(t('errors.generic')))
            .finally(() => setSubmitting(false));
        }}
      />
    </Screen>
  );
}
