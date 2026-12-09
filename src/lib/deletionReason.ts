export type DeletionReason = 'inactivity' | 'admin' | 'owner' | 'with_user';

export const DELETION_REASON_LABELS: Record<DeletionReason, string> = {
  inactivity: 'Inactive account',
  admin: 'Trashed by staff',
  owner: 'Deleted by the owner',
  with_user: 'Trashed with its only member',
};

export const deletionReasonLabel = (reason: DeletionReason | null | undefined): string | null =>
  reason ? (DELETION_REASON_LABELS[reason] ?? reason) : null;
