import { createApiClient } from '@livestockpro/api-client';

import { mobileEnv } from '@/config/env';
import { useSessionStore } from '@/stores/session-store';

export const apiClient = createApiClient({
  baseUrl: mobileEnv.EXPO_PUBLIC_API_BASE_URL,
  getHeaders: () => {
    const token = useSessionStore.getState().accessToken;
    return {
      'x-client-type': 'mobile',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  },
});
