import { milkQualityCreateSchema } from '@livestockpro/validation';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { MilkQualityRecord } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function MilkQualityScreen() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const [testType, setTestType] = useState('');
  const [resultValue, setResultValue] = useState('');
  const [testedAt, setTestedAt] = useState('');
  const query = useQuery({
    queryKey: ['mobile-milk-quality', farmId],
    enabled: Boolean(farmId),
    queryFn: () =>
      apiClient.get<{ items: MilkQualityRecord[] }>(
        `/api/v1/milk-quality?farmId=${farmId}&pageSize=25`,
      ),
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('milk.qualityTitle')}</Text>
        <Text>{t('milk.qualityNotice')}</Text>
        <TextInput
          value={testType}
          onChangeText={setTestType}
          placeholder={t('milk.testType')}
          style={styles.input}
        />
        <TextInput
          value={resultValue}
          onChangeText={setResultValue}
          placeholder={t('milk.result')}
          style={styles.input}
        />
        <TextInput
          value={testedAt}
          onChangeText={setTestedAt}
          placeholder="YYYY-MM-DD"
          style={styles.input}
        />
        <Pressable
          style={styles.button}
          onPress={() => {
            const parsed = milkQualityCreateSchema.safeParse({
              farmId: farmId ?? undefined,
              testType,
              resultValue,
              testedAt,
            });
            if (!parsed.success) return;
            void apiClient.post('/api/v1/milk-quality', parsed.data).then(() => query.refetch());
          }}
        >
          <Text style={styles.buttonText}>{t('milk.save')}</Text>
        </Pressable>
        {query.data?.items.map((item) => (
          <Text key={item.id}>
            {item.testType} · {item.resultValue} · {item.passFail}
          </Text>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 20, gap: 12 },
  title: { fontSize: 28, fontWeight: '700' },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#ffffff',
  },
  button: {
    backgroundColor: '#14532d',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: { color: '#ffffff', fontWeight: '600' },
});
