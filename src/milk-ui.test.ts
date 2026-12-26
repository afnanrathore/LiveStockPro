import { createTranslator } from '@livestockpro/localization';
import { describe, expect, it } from 'vitest';

describe('mobile milk localization', () => {
  it('loads English and Urdu labels for milk screens', () => {
    expect(createTranslator('en').t('nav.milkDashboard')).toBe('Milk dashboard');
    expect(createTranslator('ur').t('nav.milkProduction')).toBe('دودھ کی پیداوار');
    expect(createTranslator('ur').direction).toBe('rtl');
  });
});
