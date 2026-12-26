import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { apiClient } from '@/lib/api';
import { createLocalId, submitFarmWrite } from '@/lib/submit';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export default function RecordPregnancyCheckScreen() {
  const t = useLocaleStore((state) => state.t);
  const { id } = useLocalSearchParams<{ id: string }>();
  const farmId = useSessionStore((state) => state.activeFarmId);
  const tenantId = useSessionStore((state) => state.tenantId);
  const userId = useSessionStore((state) => state.userId);
  const [checkDate, setCheckDate] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  return (
    <SafeAreaView style={styles.safeArea}>
      <Text style={styles.title}>{t('pregnancy.recordCheck')}</Text>
      <TextInput
        value={checkDate}
        onChangeText={setCheckDate}
        placeholder="YYYY-MM-DD"
        style={styles.input}
      />
      {status ? <Text>{status}</Text> : null}
      <Pressable
        style={styles.button}
        onPress={() => {
          if (!id) return;
          const entityId = createLocalId();
          const payload = {
            id: entityId,
            pregnancyId: id,
            checkDate,
            result: 'UNCERTAIN',
            method: 'OBSERVATION',
          };
          void submitFarmWrite({
            userId: userId ?? 'anonymous',
            tenantId: tenantId ?? '',
            farmId: farmId ?? '',
            entityType: 'pregnancy_check',
            entityId,
            operationType: 'CREATE',
            payload,
            online: () => apiClient.post(`/api/v1/pregnancies/${id}/checks`, payload),
          }).then((submitted) => {
            if (submitted.status === 'LOCAL') {
              setStatus(t('sync.savedLocally'));
              return;
            }
            router.back();
          });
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
