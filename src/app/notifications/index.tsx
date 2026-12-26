import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { Platform } from 'react-native';

import type { AppNotification } from '@livestockpro/shared-types';

import {
  Body,
  Card,
  EmptyState,
  LoadingState,
  PrimaryButton,
  Screen,
  Title,
} from '@/components/ui';
import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';

export default function NotificationCenterScreen() {
  const t = useLocaleStore((state) => state.t);
  const query = useQuery({
    queryKey: ['mobile-notifications'],
    queryFn: () => apiClient.get<{ items: AppNotification[] }>('/api/v1/notifications?pageSize=25'),
  });
  const unread = useQuery({
    queryKey: ['mobile-notification-unread'],
    queryFn: () => apiClient.get<{ count: number }>('/api/v1/notifications/unread-count'),
  });

  return (
    <Screen>
      <Title>{t('reminders.notificationsTitle')}</Title>
      <Body>
        {t('reminders.unread')}: {unread.data?.count ?? 0}
      </Body>
      <Body>{t('reminders.channelNotice')}</Body>
      <PrimaryButton
        label={t('reminders.registerDevice')}
        onPress={() => {
          void apiClient.post('/api/v1/notification-devices', {
            platform: Platform.OS === 'ios' ? 'ios' : 'android',
            token: `mobile-device-${Date.now()}`,
          });
        }}
      />
      <Link href={'/notifications/preferences' as never}>
        <Body>{t('reminders.preferencesTitle')}</Body>
      </Link>
      {query.isPending ? <LoadingState label={t('reminders.loading')} /> : null}
      {query.data?.items.length === 0 ? <EmptyState label={t('reminders.empty')} /> : null}
      {query.data?.items.map((item) => (
        <Card key={item.id}>
          <Body>
            {item.title} · {item.readAt ? t('reminders.read') : t('reminders.unread')}
          </Body>
          <PrimaryButton
            label={t('reminders.markRead')}
            onPress={() => {
              if (item.readAt) {
                return;
              }
              void apiClient.post(`/api/v1/notifications/${item.id}/read`, {}).then(() => {
                void query.refetch();
                void unread.refetch();
              });
            }}
          />
        </Card>
      ))}
    </Screen>
  );
}
