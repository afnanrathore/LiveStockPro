import { FarmListScreen } from '@/components/farm-list';

export default function WithdrawalRecordsScreen() {
  return (
    <FarmListScreen
      titleKey="animalHealth.withdrawalTitle"
      emptyKey="animalHealth.empty"
      path={(farmId) => `/api/v1/withdrawal-records?farmId=${farmId}&pageSize=25`}
      renderItem={(item) =>
        `${String(item.verificationStatus ?? item.id)} · ${String(item.expectedEndDate ?? '—')}`
      }
    />
  );
}
