import { createTranslator } from '@livestockpro/localization';
import { animalCreateSchema, reminderCreateSchema } from '@livestockpro/validation';
import { describe, expect, it } from 'vitest';

import { farmQueryKey } from './lib/query-client.js';
import { canShowAction } from './stores/session-store.js';

describe('phase 12 mobile application contracts', () => {
  it('localizes dashboard and auth labels in English and Urdu', () => {
    expect(createTranslator('en').t('dashboard.title')).toBe('Farm dashboard');
    expect(createTranslator('ur').t('dashboard.title')).toBe('فارم ڈیش بورڈ');
    expect(createTranslator('ur').direction).toBe('rtl');
    expect(createTranslator('en').t('auth.forgotTitle')).toBe('Forgot password');
  });

  it('includes farm context in cache keys', () => {
    expect(farmQueryKey('farm-1', 'animals')).toEqual(['farm', 'farm-1', 'animals']);
    expect(farmQueryKey('farm-2', 'animals')).not.toEqual(farmQueryKey('farm-1', 'animals'));
  });

  it('hides unauthorized mobile actions', () => {
    expect(canShowAction('animals.transfer', ['animals.read'])).toBe(false);
    expect(canShowAction('reminders.complete', ['reminders.complete'])).toBe(true);
  });

  it('rejects incomplete animal and reminder payloads', () => {
    expect(animalCreateSchema.safeParse({ name: 'Noor' }).success).toBe(false);
    expect(reminderCreateSchema.safeParse({ title: 'A' }).success).toBe(false);
  });
});
