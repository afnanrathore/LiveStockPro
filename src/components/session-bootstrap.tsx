import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';

import { apiClient } from '@/lib/api';
import { farmQueryKey } from '@/lib/query-client';
import { useSessionStore } from '@/stores/session-store';

export function SessionBootstrap() {
  const token = useSessionStore((state) => state.accessToken);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const setFarmContext = useSessionStore((state) => state.setFarmContext);
  const setPermissions = useSessionStore((state) => state.setPermissions);
  const farms = useQuery({
    queryKey: ['mobile-farms', token],
    enabled: Boolean(token),
    queryFn: () => apiClient.get<Array<{ id: string; tenantId: string }>>('/api/v1/me/farms'),
  });
  const permissions = useQuery({
    queryKey: farmQueryKey(farmId, 'permissions'),
    enabled: Boolean(token && farmId),
    queryFn: () =>
      apiClient.get<{ permissions: string[]; tenantId: string }>(
        `/api/v1/me/farm-permissions?farmId=${farmId}`,
      ),
  });

  useEffect(() => {
    if (!farmId && farms.data?.[0]) {
      setFarmContext({ activeFarmId: farms.data[0].id, tenantId: farms.data[0].tenantId });
    }
  }, [farmId, farms.data, setFarmContext]);

  useEffect(() => {
    if (permissions.data?.permissions) {
      setPermissions(permissions.data.permissions);
    }
  }, [permissions.data, setPermissions]);

  return null;
}
