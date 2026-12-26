import { useQuery } from '@tanstack/react-query';
import { Link, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Pregnancy, PregnancyMilestone } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';

export default function PregnancyDetailsScreen() {
  const t = useLocaleStore((state) => state.t);
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery({
    queryKey: ['mobile-pregnancy', id],
    enabled: Boolean(id),
    queryFn: () => apiClient.get<Pregnancy>(`/api/v1/pregnancies/${id}`),
  });
  const milestones = useQuery({
    queryKey: ['mobile-pregnancy-milestones', id],
    enabled: Boolean(id),
    queryFn: () => apiClient.get<PregnancyMilestone[]>(`/api/v1/pregnancies/${id}/milestones`),
  });
  const pregnancy = query.data;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>
          {pregnancy?.referenceNumber ?? t('pregnancy.detailsTitle')}
        </Text>
        <Text>{t('pregnancy.estimateNotice')}</Text>
        <Text>
          {t('pregnancy.status')}: {pregnancy?.status}
        </Text>
        <Text>
          {t('pregnancy.estimatedDueDate')}: {pregnancy?.estimatedDueDate ?? '—'}
        </Text>
        <Text>
          {t('pregnancy.pregnancyDay')}: {pregnancy?.timeline?.currentPregnancyDay ?? '—'}
        </Text>
        {milestones.data?.map((milestone) => (
          <Text key={milestone.id}>
            {milestone.title} · {milestone.status}
          </Text>
        ))}
        {id ? (
          <>
            <Link href={`/pregnancies/${id}/check` as never} asChild>
              <Pressable style={styles.button}>
                <Text style={styles.buttonText}>{t('pregnancy.recordCheck')}</Text>
              </Pressable>
            </Link>
            <Link href={`/pregnancies/${id}/outcome` as never} asChild>
              <Pressable style={styles.button}>
                <Text style={styles.buttonText}>{t('pregnancy.recordOutcome')}</Text>
              </Pressable>
            </Link>
            <Link href={`/pregnancies/${id}/breeding` as never} asChild>
              <Pressable style={styles.button}>
                <Text style={styles.buttonText}>{t('pregnancy.recordBreeding')}</Text>
              </Pressable>
            </Link>
          </>
        ) : null}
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
