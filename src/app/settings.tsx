import { zodResolver } from '@hookform/resolvers/zod';
import { localePreferenceSchema } from '@livestockpro/validation';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { z } from 'zod';

import { useLocaleStore } from '@/stores/locale-store';

type LocaleFormValues = z.infer<typeof localePreferenceSchema>;

export default function SettingsScreen() {
  const t = useLocaleStore((state) => state.t);
  const locale = useLocaleStore((state) => state.locale);
  const direction = useLocaleStore((state) => state.direction);
  const setLocale = useLocaleStore((state) => state.setLocale);
  const form = useForm<LocaleFormValues>({
    resolver: zodResolver(localePreferenceSchema),
    defaultValues: { locale },
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
        <Text style={[styles.title, direction === 'rtl' && styles.rtlText]}>
          {t('settings.title')}
        </Text>
        <Text style={[styles.body, direction === 'rtl' && styles.rtlText]}>
          {t('settings.languageHelp')}
        </Text>

        <Controller
          control={form.control}
          name="locale"
          render={({ field: { value, onChange } }) => (
            <View style={styles.options}>
              <Pressable
                style={[styles.option, value === 'en' && styles.optionSelected]}
                onPress={() => onChange('en')}
              >
                <Text style={styles.optionText}>{t('settings.english')}</Text>
              </Pressable>
              <Pressable
                style={[styles.option, value === 'ur' && styles.optionSelected]}
                onPress={() => onChange('ur')}
              >
                <Text style={styles.optionText}>{t('settings.urdu')}</Text>
              </Pressable>
            </View>
          )}
        />

        <Pressable
          style={styles.button}
          onPress={() => {
            void form.handleSubmit((values) => {
              setLocale(values.locale);
            })();
          }}
        >
          <Text style={styles.buttonText}>{t('settings.language')}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    padding: 20,
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0f172a',
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    color: '#334155',
  },
  options: {
    gap: 12,
  },
  option: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    padding: 14,
    backgroundColor: '#ffffff',
  },
  optionSelected: {
    borderColor: '#14532d',
    backgroundColor: '#ecfdf5',
  },
  optionText: {
    fontSize: 16,
    color: '#0f172a',
  },
  button: {
    backgroundColor: '#14532d',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});
