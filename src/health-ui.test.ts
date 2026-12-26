import { createTranslator } from '@livestockpro/localization';
import { describe, expect, it } from 'vitest';

describe('mobile vaccination and health localization', () => {
  it('loads English and Urdu labels for the new screens', () => {
    expect(createTranslator('en').t('nav.vaccinations')).toBe('Vaccinations');
    expect(createTranslator('ur').t('nav.healthRecords')).toBe('صحت کے ریکارڈ');
    expect(createTranslator('ur').direction).toBe('rtl');
  });
});
