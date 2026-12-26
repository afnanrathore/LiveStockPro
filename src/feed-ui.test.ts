import { createTranslator } from '@livestockpro/localization';
import { describe, expect, it } from 'vitest';

describe('mobile feed localization', () => {
  it('loads English and Urdu labels for feed screens', () => {
    expect(createTranslator('en').t('nav.feedDashboard')).toBe('Feed dashboard');
    expect(createTranslator('ur').t('nav.feedInventory')).toBe('خوراک انوینٹری');
    expect(createTranslator('ur').direction).toBe('rtl');
  });
});
