import { FarmListScreen } from '@/components/farm-list';

export default function FeedStorageScreen() {
  return (
    <FarmListScreen
      titleKey="feed.storageTitle"
      emptyKey="feed.empty"
      path={(farmId) => `/api/v1/feed-storage-locations?farmId=${farmId}`}
      renderItem={(item) => String(item.name ?? item.id)}
    />
  );
}
