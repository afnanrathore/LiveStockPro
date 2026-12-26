import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { I18nManager } from 'react-native';

import { openLocalDatabase } from '@/lib/sqlite';
import { AppProviders } from '@/providers/AppProviders';
import { useLocaleStore } from '@/stores/locale-store';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const direction = useLocaleStore((state) => state.direction);
  const t = useLocaleStore((state) => state.t);

  useEffect(() => {
    void openLocalDatabase().finally(() => {
      void SplashScreen.hideAsync();
    });
  }, []);

  return (
    <AppProviders>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerTitleAlign: 'center',
          contentStyle: { backgroundColor: '#f8fafc' },
          animation:
            I18nManager.isRTL || direction === 'rtl' ? 'slide_from_left' : 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" options={{ title: t('nav.home') }} />
        <Stack.Screen name="settings" options={{ title: t('nav.settings') }} />
        <Stack.Screen name="login" options={{ title: t('nav.login') }} />
        <Stack.Screen name="animals/index" options={{ title: t('nav.animals') }} />
        <Stack.Screen name="animals/new" options={{ title: t('nav.registerAnimal') }} />
        <Stack.Screen name="animals/scan" options={{ title: t('nav.scan') }} />
        <Stack.Screen name="animals/[id]" options={{ title: t('animals.profileTitle') }} />
        <Stack.Screen name="animals/[id]/edit" options={{ title: t('animals.editTitle') }} />
        <Stack.Screen name="pregnancies/index" options={{ title: t('nav.pregnancies') }} />
        <Stack.Screen name="pregnancies/new" options={{ title: t('nav.registerPregnancy') }} />
        <Stack.Screen name="pregnancies/[id]" options={{ title: t('pregnancy.detailsTitle') }} />
        <Stack.Screen name="pregnancies/[id]/check" options={{ title: t('pregnancy.recordCheck') }} />
        <Stack.Screen name="pregnancies/[id]/outcome" options={{ title: t('pregnancy.recordOutcome') }} />
        <Stack.Screen name="pregnancies/[id]/breeding" options={{ title: t('pregnancy.recordBreeding') }} />
      </Stack>
    </AppProviders>
  );
}
