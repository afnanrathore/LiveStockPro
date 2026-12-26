import { create } from 'zustand';

interface SessionState {
  accessToken: string | null;
  activeFarmId: string | null;
  setSession: (accessToken: string, activeFarmId?: string | null) => void;
  setActiveFarmId: (farmId: string | null) => void;
  clear: () => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  accessToken: null,
  activeFarmId: null,
  setSession: (accessToken, activeFarmId = null) => set({ accessToken, activeFarmId }),
  setActiveFarmId: (activeFarmId) => set({ activeFarmId }),
  clear: () => set({ accessToken: null, activeFarmId: null }),
}));
