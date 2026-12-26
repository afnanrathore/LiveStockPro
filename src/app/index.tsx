import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { apiClient } from '@/lib/api';
import { useLocaleStore } from '@/stores/locale-store';

export default function HomeScreen() {
  const t = useLocaleStore((state) => state.t);
  const direction = useLocaleStore((state) => state.direction);
  const healthQuery = useQuery({
    queryKey: ['health'],
    queryFn: () => apiClient.getHealth(),
    retry: false,
  });

  const healthMessage = healthQuery.isPending
    ? t('health.checking')
    : healthQuery.isError
      ? t('health.unavailable')
      : healthQuery.data.status === 'ok'
        ? t('health.ok')
        : t('health.degraded');

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.kicker, direction === 'rtl' && styles.rtlText]}>
          {t('nav.foundation')}
        </Text>
        <Text style={[styles.title, direction === 'rtl' && styles.rtlText]}>{t('home.title')}</Text>
        <Text style={[styles.body, direction === 'rtl' && styles.rtlText]}>
          {t('home.subtitle')}
        </Text>
        <View style={styles.card}>
          <Text style={[styles.body, direction === 'rtl' && styles.rtlText]}>
            {t('home.platforms')}
          </Text>
        </View>
        <View style={styles.card}>
          <Text style={[styles.body, direction === 'rtl' && styles.rtlText]}>
            {t('home.offline')}
          </Text>
        </View>
        <View style={styles.card}>
          <Text style={[styles.body, direction === 'rtl' && styles.rtlText]}>
            {t('home.capacity')}
          </Text>
        </View>
        <View style={styles.card}>
          <Text style={[styles.cardTitle, direction === 'rtl' && styles.rtlText]}>
            {t('health.title')}
          </Text>
          <Text style={[styles.body, direction === 'rtl' && styles.rtlText]}>{healthMessage}</Text>
        </View>
        <Link href={'/pregnancies' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.pregnancies')}</Text>
          </Pressable>
        </Link>
        <Link href={'/breeding' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.breedingDashboard')}</Text>
          </Pressable>
        </Link>
        <Link href={'/calving' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.calvingDashboard')}</Text>
          </Pressable>
        </Link>
        <Link href={'/vaccinations' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.vaccinations')}</Text>
          </Pressable>
        </Link>
        <Link href={'/health' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.healthRecords')}</Text>
          </Pressable>
        </Link>
        <Link href={'/feed' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.feedDashboard')}</Text>
          </Pressable>
        </Link>
        <Link href={'/milk' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.milkDashboard')}</Text>
          </Pressable>
        </Link>
        <Link href={'/reminders' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.reminderDashboard')}</Text>
          </Pressable>
        </Link>
        <Link href={'/animals' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.animals')}</Text>
          </Pressable>
        </Link>
        <Link href={'/login' as never} asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.login')}</Text>
          </Pressable>
        </Link>
        <Link href="/settings" asChild>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>{t('nav.settings')}</Text>
          </Pressable>
        </Link>
      </ScrollView>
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
    gap: 12,
  },
  kicker: {
    color: '#14532d',
    fontWeight: '600',
    textTransform: 'uppercase',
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
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    color: '#0f172a',
  },
  button: {
    backgroundColor: '#14532d',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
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
