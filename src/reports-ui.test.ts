import { createTranslator } from '@livestockpro/localization';
import { describe, expect, it } from 'vitest';

describe('mobile reports UI contracts', () => {
  it('localizes compact report labels', () => {
    expect(createTranslator('en').t('reports.overview')).toBe('Farm overview');
    expect(createTranslator('ur').t('nav.reports')).toBe('رپورٹس');
  });
});
