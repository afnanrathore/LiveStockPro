/**
 * Expo SQLite web support depends on WASM assets that are not required for
 * the Android and iOS foundation. Native SQLite remains the offline store.
 */
export async function openLocalDatabase(): Promise<null> {
  return null;
}

export async function clearFarmLocalData(_farmId: string): Promise<void> {
  return;
}

export async function countPendingOperations(_userId?: string): Promise<number> {
  return 0;
}

export async function clearUserLocalData(_userId: string): Promise<void> {
  return;
}

export async function clearAllLocalData(): Promise<void> {
  return;
}

export async function persistLocalEntity(_input: {
  userId: string;
  tenantId: string;
  farmId: string;
  entityType: string;
  entityId: string;
  payload: Record<string, unknown>;
}): Promise<void> {
  return;
}

export async function findPendingCreateOperationId(
  _userId: string,
  _farmId: string,
  _entityType: string,
  _entityId: string,
): Promise<string | null> {
  return null;
}

export async function getActiveLocalUser(): Promise<string | null> {
  return null;
}

export async function setActiveLocalUser(_userId: string): Promise<void> {
  return;
}

export async function isolateAccountOnLogout(): Promise<void> {
  return;
}

export async function listFarmEntities(_farmId: string) {
  return [];
}
