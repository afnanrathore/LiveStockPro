import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLocaleStore } from '@/stores/locale-store';

export function Screen({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function Title({ children }: { children: ReactNode }) {
  const direction = useLocaleStore((state) => state.direction);
  return <Text style={[styles.title, direction === 'rtl' && styles.rtlText]}>{children}</Text>;
}

export function Body({ children }: { children: ReactNode }) {
  const direction = useLocaleStore((state) => state.direction);
  return <Text style={[styles.body, direction === 'rtl' && styles.rtlText]}>{children}</Text>;
}

export function Card({ children }: { children: ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function Field(props: TextInputProps & { label: string }) {
  const direction = useLocaleStore((state) => state.direction);
  return (
    <View style={styles.field}>
      <Text style={[styles.label, direction === 'rtl' && styles.rtlText]}>{props.label}</Text>
      <TextInput
        {...props}
        accessibilityLabel={props.label}
        style={[styles.input, direction === 'rtl' && styles.rtlText, props.style]}
      />
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, disabled && styles.buttonDisabled]}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

export function LoadingState({ label }: { label: string }) {
  return (
    <View style={styles.state} accessibilityRole="progressbar">
      <ActivityIndicator color="#14532d" />
      <Text style={styles.body}>{label}</Text>
    </View>
  );
}

export function EmptyState({ label }: { label: string }) {
  return (
    <View style={styles.state}>
      <Text style={styles.body}>{label}</Text>
    </View>
  );
}

export function ErrorState({ label }: { label: string }) {
  return (
    <View style={styles.state}>
      <Text style={styles.error}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 20, gap: 12 },
  title: { fontSize: 28, fontWeight: '700', color: '#0f172a' },
  body: { fontSize: 16, lineHeight: 24, color: '#334155' },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 6,
  },
  field: { gap: 6 },
  label: { fontSize: 14, fontWeight: '600', color: '#0f172a' },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    padding: 12,
    minHeight: 48,
    backgroundColor: '#ffffff',
  },
  button: {
    backgroundColor: '#14532d',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 48,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#ffffff', fontWeight: '600' },
  state: { gap: 8, paddingVertical: 8 },
  error: { color: '#b91c1c', fontSize: 16 },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' },
});
