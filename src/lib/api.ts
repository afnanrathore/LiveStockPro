import { createApiClient } from '@livestockpro/api-client';

import { mobileEnv } from '@/config/env';

export const apiClient = createApiClient({
  baseUrl: mobileEnv.EXPO_PUBLIC_API_BASE_URL,
});
