'use client';

import { useEffect, useState } from 'react';
import { getTenantSubscription } from '@/api/admin/subscriptions';
import type { BillingInterval, TenantSubscriptionState } from '@/api/admin/subscriptions/types';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDateTime } from '@/lib/utils';
import { DetailRow } from './DetailRow';

const INTERVAL_LABEL: Record<BillingInterval, string> = {
  monthly: 'Monthly',
  annual: 'Annual',
};

/** Detail rows for the subscription's billing period and dates. Renders nothing for a workspace that never subscribed. */
export function SubscriptionPeriod({ tenantId }: { tenantId: string }) {
  const [state, setState] = useState<TenantSubscriptionState | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    getTenantSubscription(tenantId)
      .then((result) => {
        if (!ignore) setState(result);
      })
      .catch((err) => {
        if (!ignore) setError(err instanceof Error ? err.message : 'Failed to load subscription.');
      });

    return () => {
      ignore = true;
    };
  }, [tenantId]);

  if (error) return <p className="text-destructive text-sm sm:col-span-2">{error}</p>;

  if (!state) {
    return (
      <>
        <Skeleton className="h-9" />
        <Skeleton className="h-9" />
        <Skeleton className="h-9" />
      </>
    );
  }

  const { subscription, ended } = state;

  if (!subscription) return null;

  return (
    <>
      <DetailRow
        label="Billing period"
        value={subscription.interval ? INTERVAL_LABEL[subscription.interval] : null}
      />
      <DetailRow
        label="Started at"
        value={subscription.subscribed_at ? formatDateTime(subscription.subscribed_at) : null}
      />
      {subscription.ends_at ? (
        <DetailRow label={ended ? 'Ended at' : 'Ends at'} value={formatDateTime(subscription.ends_at)} />
      ) : (
        <DetailRow
          label="Renews at"
          value={subscription.next_charge_at ? formatDateTime(subscription.next_charge_at) : null}
        />
      )}
    </>
  );
}
