'use client';

import { TriangleAlert } from 'lucide-react';
import type {
  CoexistenceSync,
  PhoneNumberHealthStatus,
  PhoneNumberMessagingLimit,
  TenantPhoneNumber,
} from '@/api/admin/tenants/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { Progress } from '@/components/ui/progress';
import {
  formatMetaLabel,
  hasMessagingLimit,
  HEALTH,
  HEALTH_ENTITY_LABEL,
  isSyncing,
  PAUSED_REASON_LABEL,
  phoneNumberQuality,
  phoneNumberRouting,
  phoneNumberStatus,
  phoneNumberTitle,
  SYNC_PHASE_LABEL,
  SYNC_STATUS,
  type BadgeStyle,
} from '@/lib/phoneNumber';
import { formatDateTime } from '@/lib/utils';
import { DetailRow } from './DetailRow';

const formatNumber = (value: number) => value.toLocaleString('en-US');

const StatusBadge = ({ label, className }: BadgeStyle) => (
  <Badge variant="outline" className={className}>
    {label}
  </Badge>
);

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Card className="shrink-0">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent className="flex flex-col gap-3">{children}</CardContent>
    </Card>
  );
}

function GeneralSection({ phoneNumber }: { phoneNumber: TenantPhoneNumber }) {
  const account = phoneNumber.business_account;
  const status = phoneNumberStatus(phoneNumber);
  const quality = phoneNumberQuality(phoneNumber.quality_rating);
  const routing = phoneNumberRouting(phoneNumber);

  return (
    <Section title="General">
      <div className="grid gap-3 sm:grid-cols-2">
        <DetailRow label="Status" value={status && <StatusBadge {...status} />} />
        <DetailRow label="Phone number" value={phoneNumber.display_phone_number} />
        <DetailRow label="Number quality" value={quality && <StatusBadge {...quality} />} />
        <DetailRow label="Display name" value={phoneNumber.verified_name} />
        <DetailRow label="Display name review" value={formatMetaLabel(phoneNumber.name_status)} />
        <DetailRow label="Account mode" value={formatMetaLabel(phoneNumber.account_mode)} />
        <DetailRow label="Verification" value={formatMetaLabel(phoneNumber.code_verification_status)} />
        <DetailRow label="Throughput" value={formatMetaLabel(phoneNumber.throughput_level)} />
        <DetailRow
          label="WhatsApp Business Account"
          value={
            account && (
              <>
                {account.name ?? '—'}{' '}
                <span className="text-muted-foreground font-mono text-xs">{account.messaging_account_id}</span>
              </>
            )
          }
        />
        <DetailRow
          label="Business portfolio"
          value={
            account?.business_portfolio && (
              <>
                {account.business_portfolio.name ?? '—'}{' '}
                <span className="text-muted-foreground font-mono text-xs">
                  {account.business_portfolio.business_id}
                </span>
              </>
            )
          }
        />
        {phoneNumber.paused_at && (
          <>
            <DetailRow label="Paused" value={formatDateTime(phoneNumber.paused_at)} />
            <DetailRow
              label="Paused reason"
              value={phoneNumber.paused_reason && PAUSED_REASON_LABEL[phoneNumber.paused_reason]}
            />
          </>
        )}
        {account?.disabled_at && (
          <>
            <DetailRow label="Account disabled" value={formatDateTime(account.disabled_at)} />
            <DetailRow label="Account disabled reason" value={formatMetaLabel(account.disabled_reason)} />
          </>
        )}
      </div>
      <DetailRow label="Sharing with other apps" value={routing ? routing.description : 'Not shared'} />
    </Section>
  );
}

function HealthSection({ healthStatus }: { healthStatus: PhoneNumberHealthStatus | null }) {
  if (!healthStatus) {
    return (
      <Section title="Health status">
        <p className="text-muted-foreground text-sm">Not checked yet.</p>
      </Section>
    );
  }

  const health = HEALTH[healthStatus.can_send_message];
  const hasProblems = healthStatus.issues.length > 0 || healthStatus.additional_info.length > 0;

  return (
    <Section title="Health status" action={<StatusBadge {...health} />}>
      <p className="text-muted-foreground text-sm">{health.description}</p>

      {hasProblems && (
        <Alert variant={healthStatus.can_send_message === 'BLOCKED' ? 'destructive' : 'default'}>
          <TriangleAlert />
          <AlertTitle>
            {healthStatus.can_send_message === 'BLOCKED' ? 'Meta blocks sending' : 'Meta limits sending'}
          </AlertTitle>
          <AlertDescription className="flex flex-col gap-3">
            {healthStatus.issues.map((issue, index) => (
              <div key={`${issue.entity_type}-${issue.error_code}-${index}`}>
                <div className="font-medium">
                  {HEALTH_ENTITY_LABEL[issue.entity_type ?? ''] ?? issue.entity_type}
                  {issue.error_code && ` · Error ${issue.error_code}`}
                </div>
                {issue.description && <div>{issue.description}</div>}
                {issue.solution && <div>{issue.solution}</div>}
              </div>
            ))}
            {healthStatus.additional_info.map((info) => (
              <div key={info}>{info}</div>
            ))}
          </AlertDescription>
        </Alert>
      )}

      {healthStatus.checked_at && (
        <p className="text-muted-foreground text-xs">Last checked {formatDateTime(healthStatus.checked_at)}</p>
      )}
    </Section>
  );
}

function MessagingLimitSection({ messagingLimit }: { messagingLimit: PhoneNumberMessagingLimit | null }) {
  if (!hasMessagingLimit(messagingLimit)) {
    return (
      <Section title="Messaging limit">
        <p className="text-muted-foreground text-sm">Meta hasn&apos;t reported a messaging limit.</p>
      </Section>
    );
  }

  const { limit, used, remaining, resets_at: resetsAt } = messagingLimit;

  return (
    <Section
      title="Messaging limit"
      action={
        <span className="text-sm font-medium">
          {limit === null ? 'Unlimited' : `${formatNumber(used)} / ${formatNumber(limit)}`}
        </span>
      }
    >
      <p className="text-muted-foreground text-sm">
        Different people messaged in the last 24 hours outside a customer service window. All WhatsApp numbers of
        the Meta business portfolio share this limit.
      </p>

      {limit !== null && (
        <>
          <Progress value={Math.min(100, (used / limit) * 100)} aria-label="Messaging limit used" />
          <p className="text-sm">
            {remaining === 0
              ? `Limit reached. New people can be messaged again from ${formatDateTime(resetsAt) || 'later'}.`
              : `${formatNumber(remaining ?? 0)} more people can be messaged.`}
          </p>
        </>
      )}

      {messagingLimit.eligibility && (
        <Alert>
          <TriangleAlert />
          <AlertTitle>Meta didn&apos;t increase the limit yet</AlertTitle>
          <AlertDescription>
            {messagingLimit.eligibility_description ?? formatMetaLabel(messagingLimit.eligibility)}
          </AlertDescription>
        </Alert>
      )}
    </Section>
  );
}

function CoexistenceSyncSection({ sync }: { sync: CoexistenceSync }) {
  const progress = sync.status === 'completed' ? 100 : Math.max(0, Math.min(100, sync.history_progress));

  return (
    <Section title="WhatsApp Business app sync" action={<StatusBadge {...SYNC_STATUS[sync.status]} />}>
      {sync.status === 'declined' ? (
        <p className="text-muted-foreground text-sm">
          Chat history sharing was declined in the WhatsApp Business app, so only contacts and new messages appear
          in ChatReach.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-4 text-sm">
            <span>
              Chat history
              {isSyncing(sync) && sync.history_phase !== null && (
                <span className="text-muted-foreground"> · syncing the {SYNC_PHASE_LABEL[sync.history_phase]}</span>
              )}
            </span>
            <span className="font-medium">{progress}%</span>
          </div>
          <Progress value={progress} aria-label="Chat history synced" />
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <DetailRow label="Contacts synced" value={formatNumber(sync.contacts_synced)} />
        {sync.completed_at && <DetailRow label="Completed" value={formatDateTime(sync.completed_at)} />}
      </div>
    </Section>
  );
}

export function PhoneNumberDrawer({
  phoneNumber,
  onClose,
}: {
  phoneNumber: TenantPhoneNumber | null;
  onClose: () => void;
}) {
  return (
    <Drawer
      direction="right"
      open={phoneNumber !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-2xl">
        {phoneNumber && (
          <>
            <DrawerHeader>
              <DrawerTitle>{phoneNumberTitle(phoneNumber)}</DrawerTitle>
              <DrawerDescription>{phoneNumber.display_phone_number}</DrawerDescription>
            </DrawerHeader>
            <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-px pb-4">
              <GeneralSection phoneNumber={phoneNumber} />
              <HealthSection healthStatus={phoneNumber.health_status} />
              <MessagingLimitSection messagingLimit={phoneNumber.messaging_limit} />
              {phoneNumber.coexistence_sync && <CoexistenceSyncSection sync={phoneNumber.coexistence_sync} />}
            </div>
          </>
        )}
      </DrawerContent>
    </Drawer>
  );
}
