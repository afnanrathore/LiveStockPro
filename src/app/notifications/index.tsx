import { deviceRegisterSchema } from '@livestockpro/validation';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { AppNotification } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';

export default function NotificationCenterScreen() {
  const t = useLocaleStore((state) => state.t);
  const query = useQuery({
    queryKey: ['mobile-notifications'],
    queryFn: () => apiClient.get<{ items: AppNotification[] }>('/api/v1/notifications?pageSize=25'),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('reminders.notificationsTitle')}</Text>
        <Pressable
          style={styles.button}
          onPress={() => {
            const parsed = deviceRegisterSchema.safeParse({
              platform: 'android',
              token: `mobile-device-${Date.now()}`,
            });
            if (!parsed.success) return;
            void apiClient.post('/api/v1/notification-devices', parsed.data);
          }}
        >
          <Text style={styles.buttonText}>{t('reminders.save')}</Text>
        </Pressable>
        <Link href={'/notifications/preferences' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('reminders.preferencesTitle')}</Text>
          </Pressable>
        </Link>
        {query.data?.items.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => {
              void apiClient.post(`/api/v1/notifications/${item.id}/read`, {}).then(() => query.refetch());
            }}
          >
            <Text>
              {item.title} · {item.readAt ? '' : t('reminders.markRead')}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 20, gap: 12 },
  title: { fontSize: 28, fontWeight: '700' },
  button: { backgroundColor: '#14532d', borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  buttonText: { color: '#ffffff', fontWeight: '600' },
});
