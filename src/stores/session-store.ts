import { create } from 'zustand';

interface SessionState {
  accessToken: string | null;
  userId: string | null;
  activeFarmId: string | null;
  tenantId: string | null;
  permissions: string[];
  hydrated: boolean;
  setSession: (input: {
    accessToken: string;
    userId?: string | null;
    activeFarmId?: string | null;
    tenantId?: string | null;
    permissions?: string[];
  }) => void;
  setActiveFarmId: (farmId: string | null) => void;
  setFarmContext: (input: { activeFarmId: string | null; tenantId: string | null }) => void;
  setPermissions: (permissions: string[]) => void;
  setHydrated: (hydrated: boolean) => void;
  clear: () => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  accessToken: null,
  userId: null,
  activeFarmId: null,
  tenantId: null,
  permissions: [],
  hydrated: false,
  setSession: (input) =>
    set({
      accessToken: input.accessToken,
      userId: input.userId ?? null,
      activeFarmId: input.activeFarmId ?? null,
      tenantId: input.tenantId ?? null,
      permissions: input.permissions ?? [],
    }),
  setActiveFarmId: (activeFarmId) => set({ activeFarmId }),
  setFarmContext: (input) => set(input),
  setPermissions: (permissions) => set({ permissions }),
  setHydrated: (hydrated) => set({ hydrated }),
  clear: () =>
    set({
      accessToken: null,
      userId: null,
      activeFarmId: null,
      tenantId: null,
      permissions: [],
    }),
}));

export function canShowAction(permission: string, permissions: string[]): boolean {
  return permissions.length === 0 || permissions.includes(permission);
}
