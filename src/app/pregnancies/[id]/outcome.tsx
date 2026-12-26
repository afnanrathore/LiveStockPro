import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';

export default function RecordPregnancyOutcomeScreen() {
  const t = useLocaleStore((state) => state.t);
  const { id } = useLocalSearchParams<{ id: string }>();
  const [outcomeDate, setOutcomeDate] = useState('');
  return (
    <SafeAreaView style={styles.safeArea}>
      <Text style={styles.title}>{t('pregnancy.recordOutcome')}</Text>
      <TextInput
        value={outcomeDate}
        onChangeText={setOutcomeDate}
        placeholder="YYYY-MM-DD"
        style={styles.input}
      />
      <Pressable
        style={styles.button}
        onPress={() => {
          if (!id) return;
          void apiClient
            .post(`/api/v1/pregnancies/${id}/outcome`, {
              outcomeDate,
              outcomeType: 'CALVED',
            })
            .then(() => router.back());
        }}
      >
        <Text style={styles.buttonText}>{t('pregnancy.save')}</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc', padding: 20, gap: 12 },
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
