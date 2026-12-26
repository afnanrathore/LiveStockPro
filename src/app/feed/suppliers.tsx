import { FarmListScreen } from '@/components/farm-list';
import { useSessionStore } from '@/stores/session-store';

export default function FeedSuppliersScreen() {
  const tenantId = useSessionStore((state) => state.tenantId);
  return (
    <FarmListScreen
      titleKey="feed.suppliersTitle"
      emptyKey="feed.empty"
      path={() => `/api/v1/feed-suppliers${tenantId ? `?tenantId=${tenantId}` : ''}`}
      renderItem={(item) => String(item.name ?? item.id)}
    />
  );
}
