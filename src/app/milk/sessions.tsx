import { FarmListScreen } from '@/components/farm-list';

export default function MilkingSessionsScreen() {
  return (
    <FarmListScreen
      titleKey="milk.sessionsTitle"
      emptyKey="milk.empty"
      path={(farmId) => `/api/v1/milking-sessions?farmId=${farmId}`}
      renderItem={(item) => String(item.name ?? item.id)}
    />
  );
}
