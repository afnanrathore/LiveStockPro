import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { ReminderDashboardStats } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function ReminderDashboardScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const query = useQuery({
    queryKey: ['mobile-reminder-dashboard', farmId],
    enabled: Boolean(farmId),
    queryFn: () =>
      apiClient.get<ReminderDashboardStats>(`/api/v1/reminders/dashboard?farmId=${farmId}`),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('reminders.dashboardTitle')}</Text>
        <Text>{t('reminders.estimateNotice')}</Text>
        <Text>
          {t('reminders.overdue')}: {query.data?.overdue ?? 0}
        </Text>
        <Link href={'/reminders/assigned' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('reminders.assignedTitle')}</Text>
          </Pressable>
        </Link>
        <Link href={'/reminders/upcoming' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('reminders.upcomingTitle')}</Text>
          </Pressable>
        </Link>
        <Link href={'/reminders/overdue' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('reminders.overdueTitle')}</Text>
          </Pressable>
        </Link>
        <Link href={'/reminders/new' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('reminders.createTitle')}</Text>
          </Pressable>
        </Link>
        <Link href={'/reminders/list' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('reminders.listTitle')}</Text>
          </Pressable>
        </Link>
        <Link href={'/notifications' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('reminders.notificationsTitle')}</Text>
          </Pressable>
        </Link>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 20, gap: 12 },
  title: { fontSize: 28, fontWeight: '700' },
  button: {
    backgroundColor: '#14532d',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: { color: '#ffffff', fontWeight: '600' },
});
