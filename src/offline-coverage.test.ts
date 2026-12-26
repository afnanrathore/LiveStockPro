import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { resolveLogoutDecision, shouldConfirmLogout } from './lib/logout.js';
import { farmQueryKey } from './lib/query-client.js';

const root = join(dirname(fileURLToPath(import.meta.url)));

function readSrc(relativePath: string): string {
  return readFileSync(join(root, relativePath), 'utf8');
}

describe('mobile offline coverage and isolation', () => {
  it('confirms logout only when pending operations exist', async () => {
    expect(shouldConfirmLogout(0)).toBe(false);
    expect(shouldConfirmLogout(2)).toBe(true);
    await expect(
      resolveLogoutDecision({ pendingCount: 0, confirm: async () => false }),
    ).resolves.toBe('proceed');
    await expect(
      resolveLogoutDecision({ pendingCount: 3, confirm: async () => false }),
    ).resolves.toBe('cancel');
    await expect(
      resolveLogoutDecision({ pendingCount: 3, confirm: async () => true }),
    ).resolves.toBe('proceed');
  });

  it('uses a native confirmation dialog and isolates the queue on logout', () => {
    const farmScreen = readSrc('app/farm.tsx');
    expect(farmScreen).toContain('Alert.alert');
    expect(farmScreen).toContain('resolveLogoutDecision');
    expect(farmScreen).toContain('isolateAccountOnLogout');
    expect(farmScreen).toContain('clearRefreshToken');
    expect(farmScreen).toContain("decision === 'cancel'");
  });

  it('keeps farm query keys distinct after a farm switch', () => {
    expect(farmQueryKey('farm-a', 'animals')).not.toEqual(farmQueryKey('farm-b', 'animals'));
    expect(readSrc('app/farm.tsx')).toContain('invalidateFarmQueries');
    expect(readSrc('lib/sync-engine.ts')).toContain('user_id = ?');
    expect(readSrc('lib/sync-engine.ts')).toContain('farm_id = ?');
  });

  it('wires safe create forms to the offline submit helper', () => {
    const offlineForms = [
      'app/animals/new.tsx',
      'app/animals/[id]/edit.tsx',
      'app/reminders/new.tsx',
      'app/pregnancies/new.tsx',
      'app/pregnancies/[id]/check.tsx',
      'app/pregnancies/[id]/breeding.tsx',
      'app/breeding/heat.tsx',
      'app/breeding/events.tsx',
      'app/health/observation.tsx',
      'app/health/visit.tsx',
      'app/vaccinations/plan.tsx',
      'app/milk/production.tsx',
    ];
    for (const file of offlineForms) {
      expect(readSrc(file)).toContain('submitFarmWrite');
    }
    expect(readSrc('app/feed/feeding.tsx')).not.toContain('submitFarmWrite');
    expect(readSrc('app/feed/receive.tsx')).not.toContain('submitFarmWrite');
    expect(readSrc('app/vaccinations/record.tsx')).not.toContain('submitFarmWrite');
    expect(readSrc('app/calving/new.tsx')).not.toContain('submitFarmWrite');
    expect(readSrc('app/pregnancies/[id]/outcome.tsx')).not.toContain('submitFarmWrite');
    expect(readSrc('app/animals/[id]/transfer.tsx')).not.toContain('submitFarmWrite');
  });
});
