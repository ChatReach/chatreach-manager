'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { use } from 'react';
import { ArrowLeft } from 'lucide-react';
import { getTenant, getTenantBilling, restoreTenant, trashTenant } from '@/api/admin/tenants';
import type { Tenant } from '@/api/admin/tenants/types';
import { RevealGate } from '@/components/RevealGate';
import { TrashDialog } from '@/components/trash/TrashDialog';
import { TrashedBanner } from '@/components/trash/TrashedBanner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { BETA_ACCESS_ENABLED } from '@/lib/betaAccess';
import { BILLING_PROVIDER_LABEL } from '@/lib/billingProvider';
import { deletionReasonLabel } from '@/lib/deletionReason';
import { formatDateTime } from '@/lib/utils';
import { APP_ROUTES } from '@/constants/routes';
import { BetaAccessCard } from './BetaAccessCard';
import { BusinessAccountSpendingCard } from './BusinessAccountSpendingCard';
import { EditWorkspaceDialog } from './EditWorkspaceDialog';
import { IntegrationsCard } from './IntegrationsCard';
import { ManageSubscriptionDialog } from './ManageSubscriptionDialog';
import { ManageTrialDialog } from './ManageTrialDialog';
import { OnboardingAnswersCard } from './OnboardingAnswersCard';
import { StatisticsSection } from './StatisticsSection';
import { TrialSection } from './TrialSection';
import { UsageCard } from './UsageCard';

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
        {label}
      </span>
      <span className="text-sm">{value ?? <span className="text-muted-foreground">—</span>}</span>
    </div>
  );
}

const TABS = ['overview', 'subscription', 'whatsapp', 'integrations', 'members'] as const;

type Tab = (typeof TABS)[number];

const isTab = (value: string | null): value is Tab => TABS.includes(value as Tab);

export default function WorkspaceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab: Tab = isTab(tabParam) ? tabParam : 'overview';

  // Replaces rather than pushes, so switching tabs doesn't fill the back button history.
  const setActiveTab = (tab: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (tab === 'overview') params.delete('tab');
    else params.set('tab', tab);

    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [manageOpen, setManageOpen] = useState(false);
  const [manageTrialOpen, setManageTrialOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [usageVersion, setUsageVersion] = useState(0);

  const loadTenant = () => {
    getTenant(id)
      .then(setTenant)
      .catch((err) => setError(err.message ?? 'Failed to load workspace.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTenant();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return <p className="text-destructive text-sm">{error}</p>;
  }

  if (!tenant) return null;

  const trashed = !!tenant.deleted_at;
  const ownerTrashed = !!tenant.owner?.deleted_at;

  return (
    <div className="flex flex-col gap-6">
      <Link
        href={APP_ROUTES.WORKSPACES}
        className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-sm w-fit"
      >
        <ArrowLeft className="size-4" />
        Back to Workspaces
      </Link>

      {tenant.deleted_at && (
        <TrashedBanner
          subject="workspace"
          deletedAt={tenant.deleted_at}
          reason={tenant.deletion_reason}
          onRestore={() => restoreTenant(tenant.id)}
          onRestored={loadTenant}
        >
          {ownerTrashed && (
            <p>
              The owner{' '}
              <Link href={APP_ROUTES.USER(tenant.owner.id)} className="font-medium">
                {tenant.owner.firstname}
              </Link>{' '}
              is trashed too. Restore the owner first.
            </p>
          )}
        </TrashedBanner>
      )}

      <div className="flex items-center gap-3 flex-wrap">
        <h1 className="text-2xl font-semibold">{tenant.name}</h1>
        <Badge variant="outline" className="font-mono text-xs">
          {tenant.reference}
        </Badge>
        {trashed && <Badge variant="destructive">Trashed</Badge>}
        {!trashed && (
          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              Edit
            </Button>
            <TrashDialog
              title={`Trash ${tenant.name}`}
              description="Its members can no longer open this workspace. You can restore it from the trash later."
              blockedReason={
                tenant.is_subscribed &&
                'This workspace has an active subscription. Cancel it before trashing the workspace.'
              }
              successMessage="The workspace has been moved to the trash."
              onConfirm={() => trashTenant(tenant.id)}
              onTrashed={loadTenant}
            />
          </div>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="subscription">Subscription</TabsTrigger>
          <TabsTrigger value="whatsapp">WhatsApp</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="flex flex-col gap-6">
        <StatisticsSection tenant={tenant} />

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Organization</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              <DetailRow label="Name" value={tenant.name} />
              <DetailRow label="Reference" value={
                <span className="font-mono">{tenant.reference}</span>
              } />
              <DetailRow label="Personal workspace" value={tenant.is_personal ? 'Yes' : 'No'} />
              <DetailRow label="Stripe ID" value={tenant.stripe_id} />
              <DetailRow label="Created" value={formatDateTime(tenant.created_at)} />
              <DetailRow label="Updated" value={formatDateTime(tenant.updated_at)} />
              {tenant.deleted_at && (
                <>
                  <DetailRow label="Trashed" value={formatDateTime(tenant.deleted_at)} />
                  <DetailRow label="Trash reason" value={deletionReasonLabel(tenant.deletion_reason)} />
                </>
              )}
            </CardContent>
          </Card>

          <OnboardingAnswersCard answers={tenant.onboarding_answers} />

        </div>

        {BETA_ACCESS_ENABLED && (
          <div className="grid gap-4 md:grid-cols-2">
            <BetaAccessCard
              tenantId={tenant.id}
              status={tenant.beta_access_status}
              requestedAt={tenant.beta_access_requested_at}
              onChanged={loadTenant}
              readOnly={trashed}
            />
          </div>
        )}
        </TabsContent>

        <TabsContent value="subscription">
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Subscription</CardTitle>
              {!trashed && (
                <Button variant="outline" size="sm" onClick={() => setManageOpen(true)}>
                  Manage Subscription
                </Button>
              )}
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div className="grid gap-3 sm:grid-cols-2">
              <DetailRow label="Plan" value={
                tenant.subscription_plan ? (
                  <Badge variant="secondary" className="capitalize">
                    {tenant.subscription_plan}
                  </Badge>
                ) : null
              } />
              <DetailRow label="Billed through" value={
                <Badge variant={tenant.billing_provider === 'shopify' ? 'default' : 'outline'}>
                  {BILLING_PROVIDER_LABEL[tenant.billing_provider]}
                </Badge>
              } />
              <DetailRow label="Exceeded spending limit" value={
                tenant.has_exceeded_spending_limit ? (
                  <Badge variant="destructive">Yes</Badge>
                ) : 'No'
              } />
              </div>
              <Separator />
              <TrialSection
                tenant={tenant}
                onManage={trashed ? undefined : () => setManageTrialOpen(true)}
              />
            </CardContent>
          </Card>

          <UsageCard key={usageVersion} tenantId={tenant.id} />

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Billing</CardTitle>
            </CardHeader>
            <CardContent>
              <RevealGate
                label="View billing details"
                description="Billing details are hidden. Viewing them is logged."
                load={() => getTenantBilling(id)}
              >
                {(billing) => (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <DetailRow label="Billing name" value={billing.billing_name} />
                    <DetailRow label="Billing email" value={billing.billing_email} />
                    <DetailRow label="Billing phone" value={billing.billing_phone_number} />
                    <DetailRow
                      label="Billing address"
                      value={
                        billing.billing_address
                          ? [
                              billing.billing_address.line1,
                              billing.billing_address.line2,
                              `${billing.billing_address.postal_code} ${billing.billing_address.city}`,
                              billing.billing_address.state,
                              billing.billing_address.country,
                            ]
                              .filter(Boolean)
                              .join(', ')
                          : null
                      }
                    />
                  </div>
                )}
              </RevealGate>
            </CardContent>
          </Card>
        </div>
        </TabsContent>

        <TabsContent value="whatsapp">
        <div className="grid gap-4 md:grid-cols-2">
          <BusinessAccountSpendingCard
            tenantId={tenant.id}
            businessAccounts={tenant.business_accounts ?? []}
            onChanged={loadTenant}
            readOnly={trashed}
          />

        </div>
        </TabsContent>

        <TabsContent value="integrations">
          <IntegrationsCard tenantId={tenant.id} />
        </TabsContent>

        <TabsContent value="members">
      {/* Members */}
      <div>
        <h2 className="text-base font-semibold mb-3">Members</h2>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tenant.users?.length ? (
                tenant.users.map((member) => (
                  <TableRow
                    key={member.id}
                    className="cursor-pointer"
                    onClick={() => router.push(APP_ROUTES.USER(member.id))}
                  >
                    <TableCell className="font-medium">
                      <Link
                        href={APP_ROUTES.USER(member.id)}
                        className="hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {member.firstname}
                      </Link>
                    </TableCell>
                    <TableCell>{member.email}</TableCell>
                    <TableCell>
                      {member.role ? (
                        <Badge variant="secondary" className="capitalize">
                          {member.role}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3} className="text-muted-foreground text-center">
                    No members found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

        </TabsContent>
      </Tabs>

      <ManageTrialDialog
        open={manageTrialOpen}
        onOpenChange={setManageTrialOpen}
        tenant={tenant}
        onChanged={() => {
          loadTenant();
          setUsageVersion((version) => version + 1);
        }}
      />

      <ManageSubscriptionDialog
        open={manageOpen}
        onOpenChange={setManageOpen}
        tenantId={tenant.id}
        onChanged={() => {
          loadTenant();
          setUsageVersion((version) => version + 1);
        }}
      />

      <EditWorkspaceDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        tenant={tenant}
        onChanged={loadTenant}
      />
    </div>
  );
}
