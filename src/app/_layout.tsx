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
      </Stack>
    </AppProviders>
  );
}
