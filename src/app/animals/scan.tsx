import { CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Animal } from '@livestockpro/shared-types';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';

function extractToken(value: string): string {
  const match = value.match(/[0-9a-f-]{36}/i);
  return match?.[0] ?? value.trim();
}

export default function ScanAnimalScreen() {
  const t = useLocaleStore((state) => state.t);
  const [permission, requestPermission] = useCameraPermissions();
  const [manual, setManual] = useState('');

  async function openToken(raw: string) {
    const token = extractToken(raw);
    const animal = await apiClient.get<Animal>(`/api/v1/animals/qr/${token}`);
    router.push(`/animals/${animal.id}` as never);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
        <Text style={styles.title}>{t('nav.scan')}</Text>
        <Text>{t('animals.scanHelp')}</Text>
        {!permission?.granted ? (
          <Pressable style={styles.button} onPress={() => void requestPermission()}>
            <Text style={styles.buttonText}>{t('nav.scan')}</Text>
          </Pressable>
        ) : (
          <CameraView
            style={styles.camera}
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={({ data }) => {
              void openToken(data);
            }}
          />
        )}
        <TextInput
          value={manual}
          onChangeText={setManual}
          placeholder={t('animals.scanManual')}
          style={styles.input}
        />
        <Pressable style={styles.button} onPress={() => void openToken(manual)}>
          <Text style={styles.buttonText}>{t('animals.lookup')}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 20, gap: 12, flex: 1 },
  title: { fontSize: 28, fontWeight: '700' },
  camera: { height: 240, borderRadius: 16, overflow: 'hidden' },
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
