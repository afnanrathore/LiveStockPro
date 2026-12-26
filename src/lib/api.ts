import { ApiClientError, createApiClient } from '@livestockpro/api-client';

import { mobileEnv } from '@/config/env';
import { clearRefreshToken, readRefreshToken, saveRefreshToken } from '@/lib/secure-tokens';
import { useSessionStore } from '@/stores/session-store';

let refreshPromise: Promise<string | null> | null = null;

export async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refreshToken = await readRefreshToken();
      if (!refreshToken) {
        useSessionStore.getState().clear();
        return null;
      }
      const response = await fetch(
        `${mobileEnv.EXPO_PUBLIC_API_BASE_URL.replace(/\/+$/, '')}/api/v1/auth/refresh`,
        {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'x-client-type': 'mobile',
          },
          body: JSON.stringify({ refreshToken }),
        },
      );
      if (!response.ok) {
        await clearRefreshToken();
        useSessionStore.getState().clear();
        return null;
      }
      const payload = (await response.json()) as {
        success: boolean;
        data?: {
          accessToken: string;
          refreshToken?: string;
          user?: { id: string; activeFarmId: string | null };
        };
      };
      if (!payload.success || !payload.data?.accessToken) {
        await clearRefreshToken();
        useSessionStore.getState().clear();
        return null;
      }
      if (payload.data.refreshToken) {
        await saveRefreshToken(payload.data.refreshToken);
      }
      useSessionStore.getState().setSession({
        accessToken: payload.data.accessToken,
        userId: payload.data.user?.id ?? useSessionStore.getState().userId,
        activeFarmId: payload.data.user?.activeFarmId ?? useSessionStore.getState().activeFarmId,
        tenantId: useSessionStore.getState().tenantId,
        permissions: useSessionStore.getState().permissions,
      });
      if (payload.data.user?.id) {
        const { setActiveLocalUser } = await import('@/lib/sqlite');
        await setActiveLocalUser(payload.data.user.id);
      }
      return payload.data.accessToken;
    })().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

const baseClient = createApiClient({
  baseUrl: mobileEnv.EXPO_PUBLIC_API_BASE_URL,
  getHeaders: () => {
    const token = useSessionStore.getState().accessToken;
    return {
      'x-client-type': 'mobile',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  },
});

async function withRefresh<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (!(error instanceof ApiClientError) || error.status !== 401) {
      throw error;
    }
    const token = await refreshAccessToken();
    if (!token) {
      throw error;
    }
    return operation();
  }
}

export const apiClient = {
  getHealth: () => baseClient.getHealth(),
  get: <T>(path: string) => withRefresh(() => baseClient.get<T>(path)),
  post: <T>(path: string, body?: unknown) => withRefresh(() => baseClient.post<T>(path, body)),
  patch: <T>(path: string, body?: unknown) => withRefresh(() => baseClient.patch<T>(path, body)),
  delete: <T>(path: string) => withRefresh(() => baseClient.delete<T>(path)),
  upload: <T>(path: string, form: FormData) => withRefresh(() => baseClient.upload<T>(path, form)),
};
