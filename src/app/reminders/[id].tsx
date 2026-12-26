import { reminderSnoozeSchema } from '@livestockpro/validation';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Reminder } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';

export default function ReminderDetailsScreen() {
  const t = useLocaleStore((state) => state.t);
  const { id } = useLocalSearchParams<{ id: string }>();
  const [snoozeDate, setSnoozeDate] = useState('');
  const query = useQuery({
    queryKey: ['mobile-reminder', id],
    enabled: Boolean(id),
    queryFn: () => apiClient.get<Reminder>(`/api/v1/reminders/${id}`),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{query.data?.title ?? t('reminders.detailsTitle')}</Text>
        <Text>
          {query.data?.status} · {query.data?.dueAt}
        </Text>
        {query.data?.isEstimate ? <Text>{t('reminders.estimateNotice')}</Text> : null}
        <Pressable
          style={styles.button}
          onPress={() => {
            void apiClient.post(`/api/v1/reminders/${id}/complete`, {}).then(() => query.refetch());
          }}
        >
          <Text style={styles.buttonText}>{t('reminders.complete')}</Text>
        </Pressable>
        <TextInput value={snoozeDate} onChangeText={setSnoozeDate} placeholder="YYYY-MM-DD" style={styles.input} />
        <Pressable
          style={styles.button}
          onPress={() => {
            const parsed = reminderSnoozeSchema.safeParse({ snoozedUntil: snoozeDate });
            if (!parsed.success) return;
            void apiClient.post(`/api/v1/reminders/${id}/snooze`, parsed.data).then(() => query.refetch());
          }}
        >
          <Text style={styles.buttonText}>{t('reminders.snooze')}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 20, gap: 12 },
  title: { fontSize: 28, fontWeight: '700' },
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 12, padding: 12, backgroundColor: '#ffffff' },
  button: { backgroundColor: '#14532d', borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  buttonText: { color: '#ffffff', fontWeight: '600' },
});
