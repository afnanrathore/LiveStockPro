import { router } from 'expo-router';
import { useState } from 'react';

import { ErrorState, Field, PrimaryButton, Screen, Title } from '@/components/ui';
import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';

export default function ResetPasswordScreen() {
  const t = useLocaleStore((state) => state.t);
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  return (
    <Screen>
      <Title>{t('auth.resetTitle')}</Title>
      <Field label={t('auth.resetToken')} value={token} onChangeText={setToken} />
      <Field
        label={t('auth.password')}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      {error ? <ErrorState label={error} /> : null}
      <PrimaryButton
        label={t('auth.resetSubmit')}
        onPress={() => {
          void apiClient
            .post('/api/v1/auth/reset-password', { token, password })
            .then(() => router.replace('/login' as never))
            .catch(() => setError(t('errors.generic')));
        }}
      />
    </Screen>
  );
}
