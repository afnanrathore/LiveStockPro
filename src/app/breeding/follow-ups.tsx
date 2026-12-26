import { FarmListScreen } from '@/components/farm-list';

export default function ReproductiveFollowUpsScreen() {
  return (
    <FarmListScreen
      titleKey="nav.reproductiveFollowUps"
      emptyKey="breeding.empty"
      path={(farmId) => `/api/v1/reproductive-follow-ups?farmId=${farmId}&pageSize=25`}
      renderItem={(item) =>
        `${String(item.followUpType ?? item.id)} · ${String(item.status ?? '')}`
      }
    />
  );
}
