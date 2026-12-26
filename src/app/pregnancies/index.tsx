import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Pregnancy } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function PregnancyListScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const token = useSessionStore((state) => state.accessToken);
  const query = useQuery({
    queryKey: ['mobile-pregnancies', farmId],
    enabled: Boolean(token && farmId),
    queryFn: () =>
      apiClient.get<{ items: Pregnancy[] }>(`/api/v1/pregnancies?farmId=${farmId}&pageSize=25`),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('pregnancy.listTitle')}</Text>
        <Link href={'/pregnancies/new' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.registerPregnancy')}</Text>
          </Pressable>
        </Link>
        {query.data?.items.map((item) => (
          <Link key={item.id} href={`/pregnancies/${item.id}` as never} asChild>
            <Pressable style={styles.card}>
              <Text style={styles.cardTitle}>{item.referenceNumber}</Text>
              <Text>{item.status}</Text>
            </Pressable>
          </Link>
        ))}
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
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardTitle: { fontSize: 18, fontWeight: '600' },
});
