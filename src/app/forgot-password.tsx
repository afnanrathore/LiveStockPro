import { emailSchema } from '@livestockpro/validation';
import { useState } from 'react';

import { Body, ErrorState, Field, PrimaryButton, Screen, Title } from '@/components/ui';
import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';

export default function ForgotPasswordScreen() {
  const t = useLocaleStore((state) => state.t);
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <Screen>
      <Title>{t('auth.forgotTitle')}</Title>
      <Field label={t('auth.email')} value={email} onChangeText={setEmail} autoCapitalize="none" />
      {error ? <ErrorState label={error} /> : null}
      {message ? <Body>{message}</Body> : null}
      <PrimaryButton
        label={t('auth.sendReset')}
        onPress={() => {
          if (!emailSchema.safeParse(email).success) {
            setError(t('errors.generic'));
            return;
          }
          void apiClient
            .post<{ emailDispatched: boolean }>('/api/v1/auth/forgot-password', { email })
            .then((result) =>
              setMessage(
                result.emailDispatched ? t('auth.resetRequested') : t('auth.resetEmailUnavailable'),
              ),
            )
            .catch(() => setError(t('errors.generic')));
        }}
      />
    </Screen>
  );
}
