'use client';

import { use, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ShieldOff } from 'lucide-react';
import { getUser, getUserPersonalData, restoreUser, trashUser } from '@/api/admin/users';
import { type AdminUser, USER_LOCALE_LABELS } from '@/api/admin/users/types';
import { EditUserDialog } from './EditUserDialog';
import { ImpersonateDialog } from '@/components/ImpersonateDialog';
import { RevealGate } from '@/components/RevealGate';
import { TrashDialog } from '@/components/trash/TrashDialog';
import { TrashedBanner } from '@/components/trash/TrashedBanner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { deletionReasonLabel } from '@/lib/deletionReason';
import { formatDate, formatDateTime } from '@/lib/utils';
import { APP_ROUTES } from '@/constants/routes';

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

const TABS = ['overview', 'workspaces'] as const;

type Tab = (typeof TABS)[number];

const isTab = (value: string | null): value is Tab => TABS.includes(value as Tab);

export default function UserDetailPage({ params }: { params: Promise<{ id: string }> }) {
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
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  const load = useCallback(() => {
    getUser(id)
      .then(setUser)
      .catch((err) => setError(err.message ?? 'Failed to load user.'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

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

  if (!user) return null;

  const trashed = !!user.deleted_at;
  const supportAccess = user.support_access_enabled;
  const attribution = user.signup_attribution;
  const activeTenants = (user.tenants ?? []).filter((tenant) => !tenant.deleted_at);
  const soloTenants = activeTenants.filter((tenant) => tenant.users_count === 1);
  const sharedTenants = activeTenants.filter((tenant) => tenant.users_count !== 1);
  const subscribedSoloTenant = soloTenants.find((tenant) => tenant.is_subscribed);

  return (
    <div className="flex flex-col gap-6">
      <Link
        href={APP_ROUTES.USERS}
        className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-sm w-fit"
      >
        <ArrowLeft className="size-4" />
        Back to Users
      </Link>

      {user.deleted_at && (
        <TrashedBanner
          subject="user"
          deletedAt={user.deleted_at}
          reason={user.deletion_reason}
          restoreNote="Workspaces that were trashed together with this user are restored too."
          onRestore={() => restoreUser(user.id)}
          onRestored={load}
        />
      )}

      <div className="flex items-center gap-3 flex-wrap">
        <h1 className="text-2xl font-semibold">{user.firstname}</h1>
        {user.is_admin && <Badge variant="outline">Admin</Badge>}
        {trashed && <Badge variant="destructive">Trashed</Badge>}
        {!trashed && (
          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              Edit
            </Button>
            {!user.is_admin && (
              <TrashDialog
                title={`Trash ${user.firstname}`}
                description="The user can no longer sign in. You can restore them from the trash later."
                warning={
                  activeTenants.length > 0 && (
                    <div className="flex flex-col gap-2 text-sm">
                      {soloTenants.length > 0 && (
                        <div>
                          <p className="font-medium">
                            These workspaces have no other members and are trashed too:
                          </p>
                          <ul className="text-muted-foreground list-disc pl-5">
                            {soloTenants.map((tenant) => (
                              <li key={tenant.id}>{tenant.name}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {sharedTenants.length > 0 && (
                        <div>
                          <p className="font-medium">
                            These workspaces have other members and stay active:
                          </p>
                          <ul className="text-muted-foreground list-disc pl-5">
                            {sharedTenants.map((tenant) => (
                              <li key={tenant.id}>{tenant.name}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )
                }
                blockedReason={
                  subscribedSoloTenant &&
                  `The workspace ${subscribedSoloTenant.name} has an active subscription. Cancel it before trashing this user.`
                }
                successMessage="The user has been moved to the trash."
                onConfirm={() => trashUser(user.id)}
                onTrashed={load}
              />
            )}
          </div>
        )}
      </div>

      <EditUserDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        user={user}
        onChanged={load}
      />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="workspaces">Workspaces</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Details</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                <DetailRow label="First name" value={user.firstname} />
                <DetailRow label="Email" value={user.email} />
                <div className="sm:col-span-2">
                  <RevealGate
                    label="View personal data"
                    description="Last name and phone number are hidden. Viewing them is logged."
                    load={() => getUserPersonalData(id)}
                  >
                    {(personalData) => (
                      <div className="grid gap-3 sm:grid-cols-2">
                        <DetailRow label="Last name" value={personalData.lastname} />
                        <DetailRow label="Phone number" value={personalData.phone_number} />
                      </div>
                    )}
                  </RevealGate>
                </div>
                <DetailRow label="Email verified" value={
                  user.email_verified_at ? formatDateTime(user.email_verified_at) : 'No'
                } />
                <DetailRow label="Two-factor" value={
                  user.two_factor_enabled ? 'Enabled' : 'Disabled'
                } />
                <DetailRow label="Marketing" value={
                  user.marketing_unsubscribed_at
                    ? `Unsubscribed on ${formatDate(user.marketing_unsubscribed_at)}`
                    : 'Subscribed'
                } />
                <DetailRow label="Language" value={USER_LOCALE_LABELS[user.locale] ?? user.locale} />
                <DetailRow label="Admin" value={user.is_admin ? 'Yes' : 'No'} />
                <DetailRow label="User ID" value={
                  <span className="font-mono text-xs">{user.id}</span>
                } />
                <DetailRow label="Joined" value={formatDateTime(user.created_at)} />
                <DetailRow label="Last active" value={
                  user.last_activity_at ? formatDateTime(user.last_activity_at) : 'Never'
                } />
                <DetailRow label="Last updated" value={
                  user.updated_at ? formatDateTime(user.updated_at) : null
                } />
                {user.deleted_at && (
                  <>
                    <DetailRow label="Trashed" value={formatDateTime(user.deleted_at)} />
                    <DetailRow label="Trash reason" value={deletionReasonLabel(user.deletion_reason)} />
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">Support Access</CardTitle>
                <Badge variant={supportAccess ? 'default' : 'secondary'}>
                  {supportAccess ? 'Enabled' : 'Disabled'}
                </Badge>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <DetailRow label="Expires" value={
                  user.support_access_until ? formatDateTime(user.support_access_until) : null
                } />

                {trashed ? (
                  <p className="text-muted-foreground text-sm">
                    Impersonation is unavailable while the user is trashed.
                  </p>
                ) : supportAccess ? (
                  <>
                    <p className="text-muted-foreground text-sm">
                      This user granted support access, so you can sign in as them.
                    </p>
                    <div>
                      <ImpersonateDialog userId={user.id} userName={user.firstname} />
                    </div>
                  </>
                ) : (
                  <div className="text-muted-foreground flex items-start gap-2 text-sm">
                    <ShieldOff className="size-4 shrink-0 mt-0.5" />
                    <span>
                      Impersonation is unavailable. Only this user can grant support access, from
                      their own account settings.
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Source</CardTitle>
              </CardHeader>
              <CardContent>
                {attribution ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <DetailRow label="Source" value={attribution.utm_source ?? attribution.referrer ?? 'Direct'} />
                    <DetailRow label="Medium" value={attribution.utm_medium} />
                    <DetailRow label="Campaign" value={attribution.utm_campaign} />
                    <DetailRow label="Referrer" value={attribution.referrer} />
                    <DetailRow label="Landing page" value={attribution.landing_page} />
                    <DetailRow label="Sign-up page" value={attribution.signup_page} />
                    {attribution.utm_term && <DetailRow label="Term" value={attribution.utm_term} />}
                    {attribution.utm_content && <DetailRow label="Content" value={attribution.utm_content} />}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">
                    Not recorded. The user signed up before sources were tracked, or went straight to the app.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="workspaces">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Workspaces</CardTitle>
            </CardHeader>
            <CardContent>
              {user.tenants?.length ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Workspace</TableHead>
                      <TableHead>Role</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {user.tenants.map((tenant) => (
                      <TableRow
                        key={tenant.id}
                        className="cursor-pointer"
                        onClick={() => router.push(`/workspaces/${tenant.id}`)}
                      >
                        <TableCell>
                          <Link
                            href={`/workspaces/${tenant.id}`}
                            className="font-medium hover:underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {tenant.name}
                          </Link>
                          {tenant.deleted_at && (
                            <Badge variant="destructive" className="ml-2">
                              Trashed
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          {tenant.role ? (
                            <Badge variant="secondary" className="capitalize">
                              {tenant.role}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-muted-foreground text-sm">
                  This user does not belong to any workspace.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
