import { localWriteIsNotServerSave, syncConflictPolicy } from '@livestockpro/business-rules';
import { createTranslator } from '@livestockpro/localization';
import { describe, expect, it } from 'vitest';

describe('mobile offline sync contracts', () => {
  it('does not treat a local write as a server save', () => {
    expect(localWriteIsNotServerSave()).toBe(true);
    expect(syncConflictPolicy('feed_receipt')).toBe('LEDGER_SAFE');
    expect(syncConflictPolicy('animal')).toBe('EXPLICIT_IDENTITY');
  });

  it('localizes English and Urdu sync labels', () => {
    expect(createTranslator('en').t('sync.retry')).toBe('Sync now');
    expect(createTranslator('ur').t('sync.offline')).toBe('آف لائن');
  });
});
