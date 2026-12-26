import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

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
import { useSessionStore } from '@/stores/session-store';

export default function ProfileScreen() {
  const t = useLocaleStore((state) => state.t);
  const token = useSessionStore((state) => state.accessToken);
  const [displayName, setDisplayName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const profile = useQuery({
    queryKey: ['mobile-profile', token],
    enabled: Boolean(token),
    queryFn: () => apiClient.get<{ displayName: string; email: string }>('/api/v1/users/me'),
  });

  if (!token) {
    return (
      <Screen>
        <Body>{t('auth.required')}</Body>
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>{t('auth.profileTitle')}</Title>
      {profile.isPending ? <LoadingState label={t('dashboard.loading')} /> : null}
      <Body>{profile.data?.email ?? ''}</Body>
      <Field
        label={t('auth.displayName')}
        value={displayName || profile.data?.displayName || ''}
        onChangeText={setDisplayName}
      />
      <PrimaryButton
        label={t('animals.save')}
        onPress={() => {
          void apiClient
            .patch('/api/v1/users/me', { displayName: displayName || profile.data?.displayName })
            .then(() => setMessage(t('auth.profileSaved')))
            .catch(() => setError(t('errors.generic')));
        }}
      />
      <Field
        label={t('auth.currentPassword')}
        value={currentPassword}
        onChangeText={setCurrentPassword}
        secureTextEntry
      />
      <Field
        label={t('auth.newPassword')}
        value={newPassword}
        onChangeText={setNewPassword}
        secureTextEntry
      />
      <PrimaryButton
        label={t('auth.changePassword')}
        onPress={() => {
          void apiClient
            .post('/api/v1/auth/change-password', { currentPassword, newPassword })
            .then(() => setMessage(t('auth.passwordChanged')))
            .catch(() => setError(t('errors.generic')));
        }}
      />
      {message ? <Body>{message}</Body> : null}
      {error ? <ErrorState label={error} /> : null}
    </Screen>
  );
}
