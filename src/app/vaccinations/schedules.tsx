import { FarmListScreen } from '@/components/farm-list';

export default function VaccinationSchedulesScreen() {
  return (
    <FarmListScreen
      titleKey="vaccination.schedulesTitle"
      emptyKey="vaccination.empty"
      path={() => '/api/v1/vaccination-schedules?pageSize=25'}
      renderItem={(item) => `${String(item.name ?? item.id)} · v${String(item.version ?? '')}`}
    />
  );
}
