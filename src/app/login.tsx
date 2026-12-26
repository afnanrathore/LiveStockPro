import { emailSchema } from '@livestockpro/validation';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';

import { Body, ErrorState, Field, PrimaryButton, Screen, Title } from '@/components/ui';
import { apiClient } from '@/lib/api';
import { saveRefreshToken } from '@/lib/secure-tokens';
import { setActiveLocalUser } from '@/lib/sqlite';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function LoginScreen() {
  const t = useLocaleStore((state) => state.t);
  const setSession = useSessionStore((state) => state.setSession);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Screen>
        <Title>{t('auth.title')}</Title>
        <Field
          label={t('auth.email')}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <Field
          label={t('auth.password')}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        {error ? <ErrorState label={error} /> : null}
        <PrimaryButton
          label={t('auth.submit')}
          disabled={submitting}
          onPress={() => {
            if (!emailSchema.safeParse(email).success || password.length < 1) {
              setError(t('auth.failed'));
              return;
            }
            setSubmitting(true);
            void apiClient
              .post<{
                accessToken: string;
                refreshToken?: string;
                user: { id: string; activeFarmId: string | null };
              }>('/api/v1/auth/login', { email, password })
              .then(async (result) => {
                if (result.refreshToken) {
                  await saveRefreshToken(result.refreshToken);
                }
                setSession({
                  accessToken: result.accessToken,
                  userId: result.user.id,
                  activeFarmId: result.user.activeFarmId,
                });
                await setActiveLocalUser(result.user.id);
                router.replace('/');
              })
              .catch(() => setError(t('auth.failed')))
              .finally(() => setSubmitting(false));
          }}
        />
        <Link href={'/register' as never}>
          <Body>{t('auth.needAccount')}</Body>
        </Link>
        <Link href={'/forgot-password' as never}>
          <Body>{t('auth.forgotTitle')}</Body>
        </Link>
      </Screen>
    </KeyboardAvoidingView>
  );
}
