import type {
  CoexistenceSync,
  CoexistenceSyncStatus,
  PhoneNumberHealth,
  PhoneNumberMessagingLimit,
  TenantPhoneNumber,
} from '@/api/admin/tenants/types';

export interface BadgeStyle {
  label: string;
  className?: string;
}

const TONE = {
  good: 'border-emerald-600/30 bg-emerald-600/10 text-emerald-700 dark:text-emerald-400',
  warning: 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400',
  bad: 'border-destructive/30 bg-destructive/10 text-destructive',
  neutral: 'text-muted-foreground',
};

/** Turns Meta's constants into a sentence, e.g. RATE_LIMITED into "Rate limited". */
export const formatMetaLabel = (value: string | null): string | null => {
  if (!value) return null;

  const words = value.replace(/[_-]+/g, ' ').trim().toLowerCase();

  return words.charAt(0).toUpperCase() + words.slice(1);
};

export const phoneNumberTitle = (phoneNumber: TenantPhoneNumber) =>
  phoneNumber.verified_name || phoneNumber.name || phoneNumber.display_phone_number || 'Unnamed number';

export const phoneNumberStatus = (phoneNumber: TenantPhoneNumber): BadgeStyle | null => {
  const account = phoneNumber.business_account;

  // Meta's ban can only be appealed at Meta, while the other disabled accounts can be connected again.
  if (account?.disabled_reason?.startsWith('DISABLED_UPDATE')) {
    return { label: 'Disabled by Meta', className: TONE.bad };
  }
  if (phoneNumber.paused_at || account?.disabled_at) {
    return { label: 'Reconnect needed', className: TONE.bad };
  }

  const label = formatMetaLabel(phoneNumber.status);

  return label ? { label } : null;
};

export const PAUSED_REASON_LABEL: Record<NonNullable<TenantPhoneNumber['paused_reason']>, string> = {
  ACCESS_LOST: 'Meta rejects requests for this number',
  PARTNER_REMOVED: 'Customer removed ChatReach as a partner',
};

const QUALITY: Record<string, BadgeStyle> = {
  GREEN: { label: 'High', className: TONE.good },
  YELLOW: { label: 'Medium', className: TONE.warning },
  RED: { label: 'Low', className: TONE.bad },
  NA: { label: 'Not available', className: TONE.neutral },
  UNKNOWN: { label: 'Unknown', className: TONE.neutral },
};

export const phoneNumberQuality = (rating: string | null): BadgeStyle | null =>
  (rating && QUALITY[rating]) || null;

export const HEALTH: Record<PhoneNumberHealth, BadgeStyle & { description: string }> = {
  AVAILABLE: {
    label: 'Available',
    className: TONE.good,
    description: 'Meta reports no problems. This number can send messages.',
  },
  LIMITED: {
    label: 'Limited',
    className: TONE.warning,
    description: 'This number can send messages, but Meta limits how many or which ones.',
  },
  BLOCKED: {
    label: 'Blocked',
    className: TONE.bad,
    description: "This number can't send messages until the problems below are solved.",
  },
};

export const HEALTH_ENTITY_LABEL: Record<string, string> = {
  PHONE_NUMBER: 'Phone number',
  WABA: 'WhatsApp Business Account',
  BUSINESS: 'Business portfolio',
  APP: 'ChatReach app',
  MESSAGE_TEMPLATE: 'Message template',
};

export const hasMessagingLimit = (
  messagingLimit: PhoneNumberMessagingLimit | null,
): messagingLimit is PhoneNumberMessagingLimit =>
  !!messagingLimit?.tier && messagingLimit.tier !== 'UNTIERED';

export const formatMessagingLimit = (messagingLimit: PhoneNumberMessagingLimit | null): string | null => {
  if (!hasMessagingLimit(messagingLimit)) return null;
  if (messagingLimit.limit === null) return 'Unlimited';

  return `${messagingLimit.limit.toLocaleString('en-US')} people / 24h`;
};

const ENTRY_POINT_LABEL: Record<string, string> = {
  marketing: 'replies to marketing templates',
  utility: 'replies to utility templates',
  ctwa: 'chats from Click to WhatsApp ads',
};

/** How new conversations are divided when the number is shared with other apps, or null when it isn't shared. */
export const phoneNumberRouting = (
  phoneNumber: TenantPhoneNumber,
): { label: string; description: string } | null => {
  if (!phoneNumber.routing_enabled) return null;

  if (phoneNumber.routing_roles.includes('customer_service')) {
    return {
      label: 'Shared number',
      description: 'This number is shared with other apps. ChatReach answers new conversations.',
    };
  }

  const entryPoints = phoneNumber.routing_roles.flatMap((role) => ENTRY_POINT_LABEL[role] ?? []);

  if (entryPoints.length > 0) {
    return {
      label: 'Shared · Some new chats',
      description: `This number is shared with other apps. ChatReach answers ${entryPoints.join(', ')}; other new conversations go to another app.`,
    };
  }

  return {
    label: 'Shared · Not receiving new chats',
    description: 'This number is shared with other apps, and new conversations go to another app.',
  };
};

export const SYNC_STATUS: Record<CoexistenceSyncStatus, BadgeStyle> = {
  pending: { label: 'Waiting to start', className: TONE.neutral },
  syncing: { label: 'Syncing' },
  completed: { label: 'Completed', className: TONE.good },
  declined: { label: 'History not shared', className: TONE.neutral },
  failed: { label: 'Failed', className: TONE.bad },
};

export const SYNC_PHASE_LABEL = ['last day', 'last 3 months', 'last 6 months'] as const;

export const isSyncing = (sync: CoexistenceSync) => sync.status === 'pending' || sync.status === 'syncing';

export const coexistenceLabel = (sync: CoexistenceSync) =>
  isSyncing(sync) ? `Coexistence · Syncing ${sync.history_progress}%` : 'Coexistence';
