import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { countPendingOperations } from '@/lib/sqlite';
import { syncFarm } from '@/lib/sync-engine';
import { useLocaleStore } from '@/stores/locale-store';
import { useSessionStore } from '@/stores/session-store';

export function SyncStatus() {
  const t = useLocaleStore((state) => state.t);
  const farmId = useSessionStore((state) => state.activeFarmId);
  const tenantId = useSessionStore((state) => state.tenantId);
  const token = useSessionStore((state) => state.accessToken);
  const userId = useSessionStore((state) => state.userId);
  const [pending, setPending] = useState(0);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token || !farmId || !tenantId) return;
    void countPendingOperations(userId ?? undefined).then(setPending);
    void syncFarm(farmId, tenantId)
      .then((result) => {
        setPending(result.pending);
        setLastSync(result.lastSuccessfulSync);
      })
      .catch(() => undefined);
  }, [farmId, tenantId, token, userId]);

  if (!token) return null;

  return (
    <View style={{ paddingHorizontal: 16, paddingVertical: 8 }}>
      <Text>
        {t('sync.pending')}: {pending}
      </Text>
      <Text>
        {t('sync.lastSync')}: {lastSync ?? '—'}
      </Text>
      {busy ? <Text>{t('sync.syncing')}</Text> : null}
      <Pressable
        onPress={() => {
          if (!farmId || !tenantId) return;
          setBusy(true);
          void syncFarm(farmId, tenantId)
            .then((result) => {
              setPending(result.pending);
              setLastSync(result.lastSuccessfulSync);
            })
            .finally(() => setBusy(false));
        }}
      >
        <Text>{t('sync.retry')}</Text>
      </Pressable>
    </View>
  );
}
