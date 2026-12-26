export type LogoutDecision = 'cancel' | 'proceed';

export function shouldConfirmLogout(pendingCount: number): boolean {
  return pendingCount > 0;
}

export async function resolveLogoutDecision(input: {
  pendingCount: number;
  confirm: () => Promise<boolean>;
}): Promise<LogoutDecision> {
  if (!shouldConfirmLogout(input.pendingCount)) {
    return 'proceed';
  }
  return (await input.confirm()) ? 'proceed' : 'cancel';
}
