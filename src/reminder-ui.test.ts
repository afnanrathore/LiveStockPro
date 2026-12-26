import { createTranslator } from '@livestockpro/localization';
import { describe, expect, it } from 'vitest';

describe('mobile reminder localization', () => {
  it('loads English and Urdu labels for reminder screens', () => {
    expect(createTranslator('en').t('nav.reminderDashboard')).toBe('Reminder dashboard');
    expect(createTranslator('ur').t('nav.notifications')).toBe('اطلاعات');
    expect(createTranslator('ur').direction).toBe('rtl');
  });
});
