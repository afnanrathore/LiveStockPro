import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { I18nManager } from 'react-native';

import { SessionBootstrap } from '@/components/session-bootstrap';
import { SyncStatus } from '@/components/sync-status';
import { refreshAccessToken } from '@/lib/api';
import { openLocalDatabase } from '@/lib/sqlite';
import { AppProviders } from '@/providers/AppProviders';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const direction = useLocaleStore((state) => state.direction);
  const t = useLocaleStore((state) => state.t);
  const hydrateLocale = useLocaleStore((state) => state.hydrate);

  useEffect(() => {
    void Promise.all([openLocalDatabase(), hydrateLocale(), refreshAccessToken()]).finally(() => {
      useSessionStore.getState().setHydrated(true);
      void SplashScreen.hideAsync();
    });
  }, [hydrateLocale]);

  return (
    <AppProviders>
      <SessionBootstrap />
      <SyncStatus />
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerTitleAlign: 'center',
          contentStyle: { backgroundColor: '#f8fafc' },
          animation:
            I18nManager.isRTL || direction === 'rtl' ? 'slide_from_left' : 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" options={{ title: t('dashboard.title') }} />
        <Stack.Screen name="settings" options={{ title: t('nav.settings') }} />
        <Stack.Screen name="login" options={{ title: t('nav.login') }} />
        <Stack.Screen name="register" options={{ title: t('auth.register') }} />
        <Stack.Screen name="forgot-password" options={{ title: t('auth.forgotTitle') }} />
        <Stack.Screen name="reset-password" options={{ title: t('auth.resetTitle') }} />
        <Stack.Screen name="profile" options={{ title: t('auth.profileTitle') }} />
        <Stack.Screen name="farm" options={{ title: t('nav.activeFarm') }} />
        <Stack.Screen name="members" options={{ title: t('organization.membersTitle') }} />
        <Stack.Screen name="animals/index" options={{ title: t('nav.animals') }} />
        <Stack.Screen name="animals/new" options={{ title: t('nav.registerAnimal') }} />
        <Stack.Screen name="animals/scan" options={{ title: t('nav.scan') }} />
        <Stack.Screen name="animals/[id]" options={{ title: t('animals.profileTitle') }} />
        <Stack.Screen name="animals/[id]/edit" options={{ title: t('animals.editTitle') }} />
        <Stack.Screen name="animals/[id]/history" options={{ title: t('animals.historyTitle') }} />
        <Stack.Screen
          name="animals/[id]/transfer"
          options={{ title: t('animals.transferTitle') }}
        />
        <Stack.Screen name="pregnancies/index" options={{ title: t('nav.pregnancies') }} />
        <Stack.Screen name="pregnancies/new" options={{ title: t('nav.registerPregnancy') }} />
        <Stack.Screen name="pregnancies/[id]" options={{ title: t('pregnancy.detailsTitle') }} />
        <Stack.Screen
          name="pregnancies/[id]/check"
          options={{ title: t('pregnancy.recordCheck') }}
        />
        <Stack.Screen
          name="pregnancies/[id]/outcome"
          options={{ title: t('pregnancy.recordOutcome') }}
        />
        <Stack.Screen
          name="pregnancies/[id]/breeding"
          options={{ title: t('pregnancy.recordBreeding') }}
        />
        <Stack.Screen name="vaccinations/index" options={{ title: t('nav.vaccinations') }} />
        <Stack.Screen name="vaccinations/plan" options={{ title: t('nav.planVaccination') }} />
        <Stack.Screen name="vaccinations/record" options={{ title: t('nav.recordVaccination') }} />
        <Stack.Screen name="vaccinations/catalog" options={{ title: t('nav.vaccines') }} />
        <Stack.Screen
          name="vaccinations/schedules"
          options={{ title: t('nav.vaccinationSchedules') }}
        />
        <Stack.Screen
          name="animals/[id]/vaccinations"
          options={{ title: t('vaccination.historyTitle') }}
        />
        <Stack.Screen name="health/index" options={{ title: t('nav.healthRecords') }} />
        <Stack.Screen name="health/observation" options={{ title: t('nav.recordObservation') }} />
        <Stack.Screen name="health/visit" options={{ title: t('nav.clinicalVisit') }} />
        <Stack.Screen name="health/treatment" options={{ title: t('nav.treatmentRecord') }} />
        <Stack.Screen name="health/follow-ups" options={{ title: t('nav.followUps') }} />
        <Stack.Screen name="health/withdrawals" options={{ title: t('nav.withdrawals') }} />
        <Stack.Screen name="feed/index" options={{ title: t('nav.feedDashboard') }} />
        <Stack.Screen name="feed/catalog" options={{ title: t('nav.feedCatalog') }} />
        <Stack.Screen name="feed/receive" options={{ title: t('nav.feedReceive') }} />
        <Stack.Screen name="feed/feeding" options={{ title: t('nav.feedingRecords') }} />
        <Stack.Screen name="feed/plans" options={{ title: t('nav.feedPlans') }} />
        <Stack.Screen name="feed/suppliers" options={{ title: t('nav.feedSuppliers') }} />
        <Stack.Screen name="feed/storage" options={{ title: t('nav.feedStorage') }} />
        <Stack.Screen name="animals/[id]/feeding" options={{ title: t('feed.historyTitle') }} />
        <Stack.Screen name="breeding/index" options={{ title: t('nav.breedingDashboard') }} />
        <Stack.Screen name="breeding/heat" options={{ title: t('nav.heatObservations') }} />
        <Stack.Screen name="breeding/events" options={{ title: t('nav.breedingEvents') }} />
        <Stack.Screen
          name="breeding/follow-ups"
          options={{ title: t('nav.reproductiveFollowUps') }}
        />
        <Stack.Screen name="calving/index" options={{ title: t('nav.calvingDashboard') }} />
        <Stack.Screen name="calving/new" options={{ title: t('calving.createTitle') }} />
        <Stack.Screen name="calving/[id]" options={{ title: t('calving.detailsTitle') }} />
        <Stack.Screen
          name="animals/[id]/breeding"
          options={{ title: t('breeding.historyTitle') }}
        />
        <Stack.Screen name="milk/index" options={{ title: t('nav.milkDashboard') }} />
        <Stack.Screen name="milk/production" options={{ title: t('nav.milkProduction') }} />
        <Stack.Screen name="milk/collections" options={{ title: t('nav.milkCollections') }} />
        <Stack.Screen name="milk/storage" options={{ title: t('nav.milkStorage') }} />
        <Stack.Screen name="milk/quality" options={{ title: t('nav.milkQuality') }} />
        <Stack.Screen name="milk/lactations" options={{ title: t('nav.lactations') }} />
        <Stack.Screen name="milk/sessions" options={{ title: t('nav.milkSessions') }} />
        <Stack.Screen name="milk/discard" options={{ title: t('nav.milkDiscard') }} />
        <Stack.Screen name="milk/sales" options={{ title: t('nav.milkSales') }} />
        <Stack.Screen name="animals/[id]/milk" options={{ title: t('milk.historyTitle') }} />
        <Stack.Screen name="reminders/index" options={{ title: t('nav.reminderDashboard') }} />
        <Stack.Screen name="reminders/list" options={{ title: t('reminders.listTitle') }} />
        <Stack.Screen name="reminders/upcoming" options={{ title: t('reminders.upcomingTitle') }} />
        <Stack.Screen name="reminders/overdue" options={{ title: t('reminders.overdueTitle') }} />
        <Stack.Screen name="reminders/assigned" options={{ title: t('reminders.assignedTitle') }} />
        <Stack.Screen name="reminders/new" options={{ title: t('reminders.createTitle') }} />
        <Stack.Screen name="reminders/[id]" options={{ title: t('reminders.detailsTitle') }} />
        <Stack.Screen
          name="notifications/index"
          options={{ title: t('reminders.notificationsTitle') }}
        />
        <Stack.Screen
          name="notifications/preferences"
          options={{ title: t('reminders.preferencesTitle') }}
        />
        <Stack.Screen name="reports/index" options={{ title: t('reports.title') }} />
        <Stack.Screen name="reports/[category]" options={{ title: t('reports.title') }} />
      </Stack>
    </AppProviders>
  );
}
