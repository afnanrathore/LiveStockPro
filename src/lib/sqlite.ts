import * as SQLite from 'expo-sqlite';

let databasePromise: Promise<SQLite.SQLiteDatabase> | undefined;

export async function openLocalDatabase(): Promise<SQLite.SQLiteDatabase> {
  databasePromise ??= (async () => {
    const database = await SQLite.openDatabaseAsync('livestockpro.db');
    await database.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS local_meta (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS local_entities (
        key TEXT PRIMARY KEY NOT NULL,
        tenant_id TEXT NOT NULL,
        farm_id TEXT NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        version INTEGER NOT NULL,
        payload TEXT NOT NULL,
        tombstone INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS local_entities_farm_idx ON local_entities (farm_id, entity_type);
      CREATE TABLE IF NOT EXISTS local_operations (
        user_id TEXT NOT NULL DEFAULT '',
        operation_id TEXT PRIMARY KEY NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        operation_type TEXT NOT NULL,
        tenant_id TEXT NOT NULL,
        farm_id TEXT NOT NULL,
        base_version INTEGER,
        payload TEXT NOT NULL,
        depends_on TEXT NOT NULL,
        created_at TEXT NOT NULL,
        attempt_count INTEGER NOT NULL DEFAULT 0,
        last_attempt_at TEXT,
        status TEXT NOT NULL,
        last_error TEXT
      );
      CREATE INDEX IF NOT EXISTS local_operations_farm_status_idx ON local_operations (farm_id, status);
      CREATE TABLE IF NOT EXISTS local_conflicts (
        id TEXT PRIMARY KEY NOT NULL,
        farm_id TEXT NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        payload TEXT NOT NULL,
        status TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS local_conflicts_farm_idx ON local_conflicts (farm_id, status);
    `);
    try {
      await database.execAsync(
        `ALTER TABLE local_operations ADD COLUMN user_id TEXT NOT NULL DEFAULT ''`,
      );
    } catch {
      // Column already exists on upgraded databases.
    }
    await database.runAsync(
      `INSERT OR REPLACE INTO local_meta (key, value, updated_at) VALUES ('schema_version', '3', ?)`,
      new Date().toISOString(),
    );
    return database;
  })();

  return databasePromise;
}

export async function clearFarmLocalData(farmId: string): Promise<void> {
  const database = await openLocalDatabase();
  await database.runAsync('DELETE FROM local_entities WHERE farm_id = ?', farmId);
  await database.runAsync('DELETE FROM local_operations WHERE farm_id = ?', farmId);
  await database.runAsync('DELETE FROM local_conflicts WHERE farm_id = ?', farmId);
}

export async function countPendingOperations(userId?: string): Promise<number> {
  const database = await openLocalDatabase();
  const row = userId
    ? await database.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) as count FROM local_operations WHERE status NOT IN ('SUCCEEDED', 'CANCELLED') AND user_id = ?`,
        userId,
      )
    : await database.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) as count FROM local_operations WHERE status NOT IN ('SUCCEEDED', 'CANCELLED')`,
      );
  return row?.count ?? 0;
}

export async function persistLocalEntity(input: {
  userId: string;
  tenantId: string;
  farmId: string;
  entityType: string;
  entityId: string;
  payload: Record<string, unknown>;
}): Promise<void> {
  const database = await openLocalDatabase();
  await database.runAsync(
    `INSERT OR REPLACE INTO local_entities (
      key, tenant_id, farm_id, entity_type, entity_id, version, payload, tombstone, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)`,
    `${input.farmId}:${input.entityType}:${input.entityId}`,
    input.tenantId,
    input.farmId,
    input.entityType,
    input.entityId,
    0,
    JSON.stringify({ ...input.payload, userId: input.userId }),
    new Date().toISOString(),
  );
}

export async function findPendingCreateOperationId(
  userId: string,
  farmId: string,
  entityType: string,
  entityId: string,
): Promise<string | null> {
  const database = await openLocalDatabase();
  const row = await database.getFirstAsync<{ operation_id: string }>(
    `SELECT operation_id FROM local_operations
     WHERE user_id = ? AND farm_id = ? AND entity_type = ? AND entity_id = ? AND operation_type = 'CREATE'
       AND status NOT IN ('SUCCEEDED', 'CANCELLED')
     LIMIT 1`,
    userId,
    farmId,
    entityType,
    entityId,
  );
  return row?.operation_id ?? null;
}

export async function getActiveLocalUser(): Promise<string | null> {
  const database = await openLocalDatabase();
  const row = await database.getFirstAsync<{ value: string }>(
    'SELECT value FROM local_meta WHERE key = ?',
    'active_user',
  );
  return row?.value ?? null;
}

export async function setActiveLocalUser(userId: string): Promise<void> {
  const database = await openLocalDatabase();
  await database.runAsync(
    'INSERT OR REPLACE INTO local_meta (key, value, updated_at) VALUES (?, ?, ?)',
    'active_user',
    userId,
    new Date().toISOString(),
  );
}

export async function isolateAccountOnLogout(): Promise<void> {
  const database = await openLocalDatabase();
  await database.runAsync(`DELETE FROM local_meta WHERE key = 'active_user'`);
}

export async function listFarmEntities(farmId: string) {
  const database = await openLocalDatabase();
  return database.getAllAsync<{ key: string; farm_id: string; entity_id: string }>(
    'SELECT key, farm_id, entity_id FROM local_entities WHERE farm_id = ?',
    farmId,
  );
}

export async function clearUserLocalData(userId: string): Promise<void> {
  const database = await openLocalDatabase();
  await database.runAsync(`DELETE FROM local_operations WHERE user_id = ? OR user_id = ''`, userId);
  await database.execAsync('DELETE FROM local_entities; DELETE FROM local_conflicts;');
}

export async function clearAllLocalData(): Promise<void> {
  const database = await openLocalDatabase();
  await database.execAsync(
    'DELETE FROM local_entities; DELETE FROM local_operations; DELETE FROM local_conflicts;',
  );
}
