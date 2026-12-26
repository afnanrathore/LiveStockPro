import { useQuery } from '@tanstack/react-query';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { NotificationPreference } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function NotificationPreferencesScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const query = useQuery({
    queryKey: ['mobile-notification-preferences', farmId],
    enabled: Boolean(farmId),
    queryFn: () =>
      apiClient.get<NotificationPreference>(`/api/v1/notifications/preferences?farmId=${farmId}`),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('reminders.preferencesTitle')}</Text>
        <Text>
          {t('reminders.timezone')}: {query.data?.timezone ?? '—'}
        </Text>
        <Text>
          {t('reminders.quietHours')}: {query.data?.quietHoursStart ?? '—'} –{' '}
          {query.data?.quietHoursEnd ?? '—'}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 20, gap: 12 },
  title: { fontSize: 28, fontWeight: '700' },
});
