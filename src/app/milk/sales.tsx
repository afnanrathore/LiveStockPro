import { FarmListScreen } from '@/components/farm-list';

export default function MilkSalesScreen() {
  return (
    <FarmListScreen
      titleKey="milk.salesTitle"
      emptyKey="milk.empty"
      path={(farmId) => `/api/v1/milk-sales?farmId=${farmId}&pageSize=25`}
      renderItem={(item) =>
        `${String(item.quantity ?? '')} ${String(item.unit ?? '')} · ${String(item.soldAt ?? '')}`
      }
    />
  );
}
