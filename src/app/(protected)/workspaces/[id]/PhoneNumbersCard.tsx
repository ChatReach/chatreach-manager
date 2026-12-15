'use client';

import { useEffect, useState } from 'react';
import { getTenantPhoneNumbers } from '@/api/admin/tenants';
import type { TenantPhoneNumber } from '@/api/admin/tenants/types';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import {
  coexistenceLabel,
  formatMessagingLimit,
  HEALTH,
  phoneNumberQuality,
  phoneNumberRouting,
  phoneNumberStatus,
  phoneNumberTitle,
} from '@/lib/phoneNumber';
import { PhoneNumberDrawer } from './PhoneNumberDrawer';

interface Props {
  tenantId: string;
}

const Empty = () => <span className="text-muted-foreground">—</span>;

function PhoneNumberRow({ phoneNumber, onOpen }: { phoneNumber: TenantPhoneNumber; onOpen: () => void }) {
  const account = phoneNumber.business_account;
  const routing = phoneNumberRouting(phoneNumber);
  const status = phoneNumberStatus(phoneNumber);
  const quality = phoneNumberQuality(phoneNumber.quality_rating);
  const health = phoneNumber.health_status && HEALTH[phoneNumber.health_status.can_send_message];

  return (
    <TableRow className="cursor-pointer" onClick={onOpen}>
      <TableCell>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            className="cursor-pointer font-medium hover:underline"
            onClick={(event) => {
              event.stopPropagation();
              onOpen();
            }}
          >
            {phoneNumberTitle(phoneNumber)}
          </button>
          {phoneNumber.coexistence_sync && (
            <Badge variant="outline">{coexistenceLabel(phoneNumber.coexistence_sync)}</Badge>
          )}
          {routing && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge variant="outline">{routing.label}</Badge>
              </TooltipTrigger>
              <TooltipContent>{routing.description}</TooltipContent>
            </Tooltip>
          )}
        </div>
        <div className="text-muted-foreground text-xs">{phoneNumber.display_phone_number}</div>
      </TableCell>
      <TableCell>
        <div>{account?.name ?? account?.messaging_account_id ?? <Empty />}</div>
        <div className="text-muted-foreground text-xs">{account?.business_portfolio?.name}</div>
      </TableCell>
      <TableCell>
        <div className="flex flex-wrap items-center gap-1.5">
          {status ? (
            <Badge variant="outline" className={status.className}>
              {status.label}
            </Badge>
          ) : (
            <Empty />
          )}
          {health && phoneNumber.health_status?.can_send_message !== 'AVAILABLE' && (
            <Badge variant="outline" className={health.className}>
              {health.label}
            </Badge>
          )}
        </div>
      </TableCell>
      <TableCell>
        {quality ? (
          <Badge variant="outline" className={quality.className}>
            {quality.label}
          </Badge>
        ) : (
          <Empty />
        )}
      </TableCell>
      <TableCell>{formatMessagingLimit(phoneNumber.messaging_limit) ?? <Empty />}</TableCell>
    </TableRow>
  );
}

export function PhoneNumbersCard({ tenantId }: Props) {
  const [phoneNumbers, setPhoneNumbers] = useState<TenantPhoneNumber[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<TenantPhoneNumber | null>(null);

  useEffect(() => {
    getTenantPhoneNumbers(tenantId)
      .then(setPhoneNumbers)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load phone numbers.'));
  }, [tenantId]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Phone numbers</CardTitle>
      </CardHeader>
      <CardContent>
        {error ? (
          <p className="text-destructive text-sm">{error}</p>
        ) : !phoneNumbers ? (
          <Skeleton className="h-24" />
        ) : phoneNumbers.length === 0 ? (
          <p className="text-muted-foreground text-sm">No phone numbers connected.</p>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Number</TableHead>
                  <TableHead>WhatsApp Business Account</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Quality</TableHead>
                  <TableHead>Messaging limit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {phoneNumbers.map((phoneNumber) => (
                  <PhoneNumberRow
                    key={phoneNumber.id}
                    phoneNumber={phoneNumber}
                    onOpen={() => setSelected(phoneNumber)}
                  />
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      <PhoneNumberDrawer phoneNumber={selected} onClose={() => setSelected(null)} />
    </Card>
  );
}
