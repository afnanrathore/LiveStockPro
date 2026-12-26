import { apiClient } from '@/lib/api';
import { findPendingCreateOperationId, getActiveLocalUser, persistLocalEntity } from '@/lib/sqlite';
import { enqueueOperation } from '@/lib/sync-engine';

export function createLocalId(): string {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `00000000-0000-4000-8000-${Date.now().toString().padStart(12, '0')}`
  );
}

async function resolveDependsOn(input: {
  userId: string;
  farmId: string;
  payload: Record<string, unknown>;
  dependsOn?: string[];
}): Promise<string[]> {
  const dependsOn = [...(input.dependsOn ?? [])];
  const refs: Array<[string, unknown]> = [
    ['animal', input.payload.animalId],
    ['pregnancy', input.payload.pregnancyId],
    ['health_record', input.payload.healthRecordId],
  ];
  for (const [entityType, entityId] of refs) {
    if (typeof entityId !== 'string' || !entityId) continue;
    const operationId = await findPendingCreateOperationId(
      input.userId,
      input.farmId,
      entityType,
      entityId,
    );
    if (operationId && !dependsOn.includes(operationId)) {
      dependsOn.push(operationId);
    }
  }
  return dependsOn;
}

export async function submitFarmWrite<T>(input: {
  online: () => Promise<T>;
  userId: string;
  tenantId: string;
  farmId: string;
  entityType: string;
  entityId: string;
  operationType: string;
  payload: Record<string, unknown>;
  dependsOn?: string[];
  baseVersion?: number | null;
}): Promise<{ status: 'SERVER' | 'LOCAL'; result?: T; entityId: string; operationId?: string }> {
  try {
    const result = await input.online();
    return { status: 'SERVER', result, entityId: input.entityId };
  } catch (error) {
    const offline =
      error instanceof TypeError ||
      (error instanceof Error && /network|fetch|offline|failed to fetch/i.test(error.message));
    if (!offline) {
      throw error;
    }
    const operationId = createLocalId();
    const userId =
      input.userId && input.userId !== 'anonymous'
        ? input.userId
        : ((await getActiveLocalUser()) ?? input.userId);
    const dependsOn = await resolveDependsOn({ ...input, userId });
    await enqueueOperation({
      userId,
      operationId,
      entityType: input.entityType,
      entityId: input.entityId,
      operationType: input.operationType,
      tenantId: input.tenantId,
      farmId: input.farmId,
      baseVersion: input.baseVersion ?? null,
      payload: input.payload,
      dependsOn,
    });
    await persistLocalEntity({
      userId,
      tenantId: input.tenantId,
      farmId: input.farmId,
      entityType: input.entityType,
      entityId: input.entityId,
      payload: input.payload,
    });
    return { status: 'LOCAL', entityId: input.entityId, operationId };
  }
}

export { apiClient };
