import { emailSchema } from '@livestockpro/validation';
import { router } from 'expo-router';
import { useState } from 'react';

import { ErrorState, Field, PrimaryButton, Screen, Title } from '@/components/ui';
import { apiClient } from '@/lib/api';
import { saveRefreshToken } from '@/lib/secure-tokens';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function RegisterScreen() {
  const t = useLocaleStore((state) => state.t);
  const setSession = useSessionStore((state) => state.setSession);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  return (
    <Screen>
      <Title>{t('auth.register')}</Title>
      <Field label={t('auth.displayName')} value={displayName} onChangeText={setDisplayName} />
      <Field label={t('auth.email')} value={email} onChangeText={setEmail} autoCapitalize="none" />
      <Field
        label={t('auth.password')}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      {error ? <ErrorState label={error} /> : null}
      <PrimaryButton
        label={t('auth.register')}
        disabled={submitting}
        onPress={() => {
          if (
            !emailSchema.safeParse(email).success ||
            displayName.trim().length < 2 ||
            password.length < 10
          ) {
            setError(t('auth.failed'));
            return;
          }
          setSubmitting(true);
          void apiClient
            .post('/api/v1/auth/register', { email, password, displayName })
            .then(() =>
              apiClient.post<{
                accessToken: string;
                refreshToken?: string;
                user: { activeFarmId: string | null };
              }>('/api/v1/auth/login', { email, password }),
            )
            .then(async (result) => {
              if (result.refreshToken) {
                await saveRefreshToken(result.refreshToken);
              }
              setSession({
                accessToken: result.accessToken,
                activeFarmId: result.user.activeFarmId,
              });
              router.replace('/');
            })
            .catch(() => setError(t('errors.generic')))
            .finally(() => setSubmitting(false));
        }}
      />
    </Screen>
  );
}
