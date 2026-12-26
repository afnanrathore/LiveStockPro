import { syncRetryDelayMs } from '@livestockpro/business-rules';

import { apiClient } from '@/lib/api';
import { openLocalDatabase } from '@/lib/sqlite';
import { useSessionStore } from '@/stores/session-store';

export async function getDeviceId(): Promise<string> {
  const database = await openLocalDatabase();
  if (!database) {
    return '00000000-0000-4000-8000-000000000001';
  }
  const existing = await database.getFirstAsync<{ value: string }>(
    'SELECT value FROM local_meta WHERE key = ?',
    'device_id',
  );
  if (existing?.value) return existing.value;
  const created =
    globalThis.crypto?.randomUUID?.() ??
    `00000000-0000-4000-8000-${Date.now().toString().padStart(12, '0')}`;
  await database.runAsync(
    'INSERT OR REPLACE INTO local_meta (key, value, updated_at) VALUES (?, ?, ?)',
    'device_id',
    created,
    new Date().toISOString(),
  );
  return created;
}

export async function enqueueOperation(input: {
  userId: string;
  operationId: string;
  entityType: string;
  entityId: string;
  operationType: string;
  tenantId: string;
  farmId: string;
  baseVersion: number | null;
  payload: Record<string, unknown>;
  dependsOn?: string[];
}): Promise<void> {
  const database = await openLocalDatabase();
  if (!database) return;
  await database.runAsync(
    `INSERT OR IGNORE INTO local_operations (
      user_id, operation_id, entity_type, entity_id, operation_type, tenant_id, farm_id, base_version, payload, depends_on,
      created_at, attempt_count, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'PENDING')`,
    input.userId,
    input.operationId,
    input.entityType,
    input.entityId,
    input.operationType,
    input.tenantId,
    input.farmId,
    input.baseVersion,
    JSON.stringify(input.payload),
    JSON.stringify(input.dependsOn ?? []),
    new Date().toISOString(),
  );
}

export async function syncFarm(farmId: string, tenantId: string) {
  const database = await openLocalDatabase();
  if (!database) {
    return { pending: 0, conflicts: 0, lastSuccessfulSync: null as string | null };
  }
  const deviceId = await getDeviceId();
  const userId = useSessionStore.getState().userId;
  const pending = await database.getAllAsync<{
    operation_id: string;
    entity_type: string;
    entity_id: string;
    operation_type: string;
    farm_id: string;
    base_version: number | null;
    payload: string;
    depends_on: string;
    attempt_count: number;
    last_attempt_at: string | null;
    status: string;
    user_id: string;
  }>(
    `SELECT * FROM local_operations
     WHERE farm_id = ? AND status IN (?, ?, ?) AND user_id = ?`,
    farmId,
    'PENDING',
    'FAILED',
    'FAILED_DEPENDENCY',
    userId ?? '',
  );

  const ready = pending.filter((item) => {
    if (!item.last_attempt_at) return true;
    return (
      Date.now() - new Date(item.last_attempt_at).getTime() >= syncRetryDelayMs(item.attempt_count)
    );
  });

  if (ready.length) {
    const response = await apiClient.post<{
      results: Array<{
        operationId: string;
        status: string;
        message?: string;
        conflictId?: string;
      }>;
    }>('/api/v1/sync/push', {
      deviceId,
      farmId,
      operations: ready.map((item) => ({
        operationId: item.operation_id,
        entityType: item.entity_type,
        entityId: item.entity_id,
        operationType: item.operation_type,
        farmId: item.farm_id,
        baseVersion: item.base_version,
        payload: JSON.parse(item.payload) as Record<string, unknown>,
        dependsOn: JSON.parse(item.depends_on) as string[],
      })),
    });
    for (const result of response.results) {
      await database.runAsync(
        'UPDATE local_operations SET status = ?, last_error = ?, attempt_count = attempt_count + 1, last_attempt_at = ? WHERE operation_id = ?',
        result.status === 'SUCCEEDED' ? 'SUCCEEDED' : result.status,
        result.message ?? null,
        new Date().toISOString(),
        result.operationId,
      );
    }
  }

  const cursorRow = await database.getFirstAsync<{ value: string }>(
    'SELECT value FROM local_meta WHERE key = ?',
    `cursor:${farmId}`,
  );
  let cursor = cursorRow?.value ?? '0';
  let hasMore = true;
  while (hasMore) {
    const page = await apiClient.get<{
      changes: Array<{
        entityType: string;
        entityId: string;
        version: number;
        tombstone: boolean;
        payload: Record<string, unknown> | null;
      }>;
      nextCursor: string;
      hasMore: boolean;
      resyncRequired?: boolean;
    }>(`/api/v1/sync/pull?farmId=${farmId}&deviceId=${deviceId}&cursor=${cursor}&limit=100`);
    if (page.resyncRequired) {
      cursor = '0';
      continue;
    }
    for (const change of page.changes) {
      await database.runAsync(
        `INSERT OR REPLACE INTO local_entities (
          key, tenant_id, farm_id, entity_type, entity_id, version, payload, tombstone, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        `${farmId}:${change.entityType}:${change.entityId}`,
        tenantId,
        farmId,
        change.entityType,
        change.entityId,
        change.version,
        JSON.stringify(change.payload ?? {}),
        change.tombstone ? 1 : 0,
        new Date().toISOString(),
      );
    }
    cursor = page.nextCursor;
    hasMore = page.hasMore;
    await database.runAsync(
      'INSERT OR REPLACE INTO local_meta (key, value, updated_at) VALUES (?, ?, ?)',
      `cursor:${farmId}`,
      cursor,
      new Date().toISOString(),
    );
  }

  const remaining = await database.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) as count FROM local_operations WHERE farm_id = ? AND status != 'SUCCEEDED'`,
    farmId,
  );
  const syncedAt = new Date().toISOString();
  await database.runAsync(
    'INSERT OR REPLACE INTO local_meta (key, value, updated_at) VALUES (?, ?, ?)',
    `last-sync:${farmId}`,
    syncedAt,
    new Date().toISOString(),
  );
  return { pending: remaining?.count ?? 0, conflicts: 0, lastSuccessfulSync: syncedAt };
}
