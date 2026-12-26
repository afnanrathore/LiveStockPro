import { createTranslator } from '@livestockpro/localization';
import { describe, expect, it } from 'vitest';

describe('mobile breeding localization', () => {
  it('loads English and Urdu labels for breeding and calving screens', () => {
    expect(createTranslator('en').t('nav.breedingDashboard')).toBe('Breeding dashboard');
    expect(createTranslator('ur').t('nav.calvingRecords')).toBe('بچہ دینے کے ریکارڈ');
    expect(createTranslator('ur').direction).toBe('rtl');
  });
});
