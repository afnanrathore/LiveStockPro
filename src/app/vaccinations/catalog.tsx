import { FarmListScreen } from '@/components/farm-list';

export default function VaccineCatalogScreen() {
  return (
    <FarmListScreen
      titleKey="vaccination.catalogTitle"
      emptyKey="vaccination.empty"
      path={() => '/api/v1/vaccines?pageSize=25'}
      renderItem={(item) => `${String(item.name ?? item.id)} · ${String(item.status ?? '')}`}
    />
  );
}
