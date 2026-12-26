import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { Pressable, Text } from 'react-native';

import type {
  AnimalDashboardStats,
  FeedDashboardStats,
  HealthDashboardStats,
  MilkDashboardStats,
  PregnancyDashboardStats,
  ReminderDashboardStats,
  VaccinationDashboardStats,
} from '@livestockpro/shared-types';

import { Body, Card, EmptyState, ErrorState, LoadingState, Screen, Title } from '@/components/ui';
import { apiClient } from '@/lib/api';
import { farmQueryKey } from '@/lib/query-client';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

const LINKS = [
  ['/farm', 'nav.activeFarm'],
  ['/animals', 'nav.animals'],
  ['/pregnancies', 'nav.pregnancies'],
  ['/breeding', 'nav.breedingDashboard'],
  ['/calving', 'nav.calvingDashboard'],
  ['/vaccinations', 'nav.vaccinations'],
  ['/health', 'nav.healthRecords'],
  ['/feed', 'nav.feedDashboard'],
  ['/milk', 'nav.milkDashboard'],
  ['/reminders', 'nav.reminderDashboard'],
  ['/reports', 'nav.reports'],
  ['/notifications', 'nav.notifications'],
  ['/profile', 'nav.profile'],
  ['/settings', 'nav.settings'],
] as const;

export default function HomeScreen() {
  const t = useLocaleStore((state) => state.t);
  const token = useSessionStore((state) => state.accessToken);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const hydrated = useSessionStore((state) => state.hydrated);

  const animals = useQuery({
    queryKey: farmQueryKey(farmId, 'animal-dashboard'),
    enabled: Boolean(token && farmId),
    queryFn: () =>
      apiClient.get<AnimalDashboardStats>(`/api/v1/animals/dashboard?farmId=${farmId}`),
  });
  const pregnancies = useQuery({
    queryKey: farmQueryKey(farmId, 'pregnancy-dashboard'),
    enabled: Boolean(token && farmId),
    queryFn: () =>
      apiClient.get<PregnancyDashboardStats>(`/api/v1/pregnancies/dashboard?farmId=${farmId}`),
  });
  const vaccinations = useQuery({
    queryKey: farmQueryKey(farmId, 'vaccination-dashboard'),
    enabled: Boolean(token && farmId),
    queryFn: () =>
      apiClient.get<VaccinationDashboardStats>(`/api/v1/vaccinations/dashboard?farmId=${farmId}`),
  });
  const health = useQuery({
    queryKey: farmQueryKey(farmId, 'health-dashboard'),
    enabled: Boolean(token && farmId),
    queryFn: () => apiClient.get<HealthDashboardStats>(`/api/v1/health/dashboard?farmId=${farmId}`),
  });
  const feed = useQuery({
    queryKey: farmQueryKey(farmId, 'feed-dashboard'),
    enabled: Boolean(token && farmId),
    queryFn: () => apiClient.get<FeedDashboardStats>(`/api/v1/feed/dashboard?farmId=${farmId}`),
  });
  const milk = useQuery({
    queryKey: farmQueryKey(farmId, 'milk-dashboard'),
    enabled: Boolean(token && farmId),
    queryFn: () => apiClient.get<MilkDashboardStats>(`/api/v1/milk/dashboard?farmId=${farmId}`),
  });
  const reminders = useQuery({
    queryKey: farmQueryKey(farmId, 'reminder-dashboard'),
    enabled: Boolean(token && farmId),
    queryFn: () =>
      apiClient.get<ReminderDashboardStats>(`/api/v1/reminders/dashboard?farmId=${farmId}`),
  });

  if (!hydrated) {
    return (
      <Screen>
        <LoadingState label={t('dashboard.loading')} />
      </Screen>
    );
  }
  if (!token) {
    return (
      <Screen>
        <Title>{t('dashboard.title')}</Title>
        <EmptyState label={t('auth.required')} />
        <Link href={'/login' as never}>
          <Body>{t('nav.login')}</Body>
        </Link>
      </Screen>
    );
  }
  if (!farmId) {
    return (
      <Screen>
        <Title>{t('dashboard.title')}</Title>
        <EmptyState label={t('dashboard.onboardingHelp')} />
        <Link href={'/farm' as never}>
          <Body>{t('nav.activeFarm')}</Body>
        </Link>
      </Screen>
    );
  }

  const loading = [animals, pregnancies, vaccinations, health, feed, milk, reminders].some(
    (query) => query.isPending,
  );
  const failed = [animals, pregnancies, vaccinations, health, feed, milk, reminders].some(
    (query) => query.isError,
  );

  return (
    <Screen>
      <Title>{t('dashboard.title')}</Title>
      <Body>{t('dashboard.subtitle')}</Body>
      {loading ? <LoadingState label={t('dashboard.loading')} /> : null}
      {failed ? <ErrorState label={t('errors.generic')} /> : null}
      <Card>
        <Body>
          {t('animals.totalActive')}: {animals.data?.totalActive ?? 0}
        </Body>
        <Body>
          {t('pregnancy.confirmed')}: {pregnancies.data?.confirmed ?? 0}
        </Body>
        <Body>
          {t('vaccination.overdue')}: {vaccinations.data?.overdue ?? 0}
        </Body>
        <Body>
          {t('animalHealth.openFollowUps')}: {health.data?.openFollowUps ?? 0}
        </Body>
        <Body>
          {t('feed.lowStockCount')}: {feed.data?.lowStockCount ?? 0}
        </Body>
        <Body>
          {t('milk.activeLactations')}: {milk.data?.activeLactations ?? 0}
        </Body>
        <Body>
          {t('reminders.upcoming')}: {reminders.data?.upcoming ?? 0}
        </Body>
        <Body>
          {t('reminders.overdue')}: {reminders.data?.overdue ?? 0}
        </Body>
      </Card>
      {LINKS.map(([href, key]) => (
        <Link key={href} href={href as never} asChild>
          <Pressable
            accessibilityRole="button"
            style={{
              backgroundColor: '#14532d',
              borderRadius: 12,
              paddingVertical: 14,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: '#ffffff', fontWeight: '600' }}>{t(key)}</Text>
          </Pressable>
        </Link>
      ))}
    </Screen>
  );
}
