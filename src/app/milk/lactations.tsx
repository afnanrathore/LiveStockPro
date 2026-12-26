import { FarmListScreen } from '@/components/farm-list';

export default function LactationListScreen() {
  return (
    <FarmListScreen
      titleKey="nav.lactations"
      emptyKey="milk.empty"
      path={(farmId) => `/api/v1/lactations?farmId=${farmId}&pageSize=25`}
      renderItem={(item) => `${String(item.status ?? item.id)} · ${String(item.startedOn ?? '')}`}
    />
  );
}
