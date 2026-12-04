'use client';

import { useEffect, useState } from 'react';
import { getTenantIntegrations } from '@/api/admin/tenants';
import type { TenantIntegration } from '@/api/admin/tenants/types';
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
import { INTEGRATION_TYPE_LABEL } from '@/lib/integrationType';
import { formatDateTime } from '@/lib/utils';

interface Props {
  tenantId: string;
}

function LinkedAccount({ integration }: { integration: TenantIntegration }) {
  switch (integration.type) {
    case 'shopify':
      return (
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-medium">{integration.account.shop}</span>
            {integration.installed_via_app_store && <Badge variant="secondary">App Store</Badge>}
            {integration.shopify_billing_disabled_at && (
              <Badge variant="outline">Shopify billing disabled</Badge>
            )}
          </div>
          <span className="text-muted-foreground text-xs">
            {integration.account.contacts_count.toLocaleString()} contacts · contact sync{' '}
            {integration.account.sync_contacts ? 'on' : 'off'}
          </span>
        </div>
      );
    case 'calendly':
      return (
        <div className="flex flex-col gap-1">
          <span className="font-medium">{integration.account.name ?? integration.name}</span>
          <span className="text-muted-foreground text-xs">
            {[
              integration.account.email,
              integration.account.timezone,
              integration.account.last_synced_at &&
                `synced ${formatDateTime(integration.account.last_synced_at)}`,
            ]
              .filter(Boolean)
              .join(' · ')}
          </span>
        </div>
      );
    case 'zapier':
      return (
        <span className="font-mono text-sm">
          {integration.account.api_key_last_four ? `•••• ${integration.account.api_key_last_four}` : '—'}
        </span>
      );
  }
}

export function IntegrationsCard({ tenantId }: Props) {
  const [integrations, setIntegrations] = useState<TenantIntegration[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getTenantIntegrations(tenantId)
      .then(setIntegrations)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load integrations.'));
  }, [tenantId]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Integrations</CardTitle>
      </CardHeader>
      <CardContent>
        {error ? (
          <p className="text-destructive text-sm">{error}</p>
        ) : !integrations ? (
          <Skeleton className="h-24" />
        ) : integrations.length === 0 ? (
          <p className="text-muted-foreground text-sm">No integrations connected.</p>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Integration</TableHead>
                  <TableHead>Linked account</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Connected</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {integrations.map((integration) => (
                  <TableRow key={integration.id}>
                    <TableCell className="font-medium">{INTEGRATION_TYPE_LABEL[integration.type]}</TableCell>
                    <TableCell>
                      <LinkedAccount integration={integration} />
                    </TableCell>
                    <TableCell>
                      {integration.status === 'error' ? (
                        <Badge variant="destructive">Error</Badge>
                      ) : (
                        <Badge variant="secondary">Connected</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDateTime(integration.connected_at)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
