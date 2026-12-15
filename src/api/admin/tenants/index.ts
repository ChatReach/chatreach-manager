import { fetchClient } from '@/api/fetchClient';
import { API_ROUTES } from '@/constants/api';
import type {
  CreateTenantPayload,
  Tenant,
  TenantActivity,
  TenantBilling,
  TenantBusinessAccount,
  TenantIntegration,
  TenantPhoneNumber,
  TenantsResponse,
  TenantUsage,
  UpdateBetaAccessPayload,
  UpdateTenantPayload,
} from './types';

export const getTenants = (params?: Record<string, string | number>) =>
  fetchClient<TenantsResponse>(API_ROUTES.ADMIN.TENANTS, { params });

export const getTenant = (id: string) =>
  fetchClient<Tenant>(API_ROUTES.ADMIN.TENANT(id));

export const getTenantBilling = (id: string) =>
  fetchClient<TenantBilling>(API_ROUTES.ADMIN.TENANT_BILLING(id));

export const getTenantUsage = (id: string) =>
  fetchClient<TenantUsage>(API_ROUTES.ADMIN.TENANT_USAGE(id));

export const getTenantActivity = (id: string) =>
  fetchClient<TenantActivity>(API_ROUTES.ADMIN.TENANT_ACTIVITY(id));

export const getTenantIntegrations = (id: string) =>
  fetchClient<TenantIntegration[]>(API_ROUTES.ADMIN.TENANT_INTEGRATIONS(id));

export const getTenantPhoneNumbers = (id: string) =>
  fetchClient<TenantPhoneNumber[]>(API_ROUTES.ADMIN.TENANT_PHONE_NUMBERS(id));

export const createTenant = (data: CreateTenantPayload) =>
  fetchClient<Tenant>(API_ROUTES.ADMIN.TENANTS, { method: 'POST', body: JSON.stringify(data) });

export const updateTenant = (id: string, data: UpdateTenantPayload) =>
  fetchClient<Tenant>(API_ROUTES.ADMIN.TENANT(id), {
    method: 'PATCH',
    body: JSON.stringify(data),
  });

export const trashTenant = (id: string) =>
  fetchClient<Tenant>(API_ROUTES.ADMIN.TENANT(id), { method: 'DELETE' });

export const restoreTenant = (id: string) =>
  fetchClient<Tenant>(API_ROUTES.ADMIN.TENANT_RESTORE(id), { method: 'POST' });

export const updateTenantBetaAccess =(id: string, data: UpdateBetaAccessPayload) =>
  fetchClient<Tenant>(API_ROUTES.ADMIN.TENANT_BETA_ACCESS(id), {
    method: 'PATCH',
    body: JSON.stringify(data),
  });

/** Extends a running trial, or starts a new one when it has ended. */
export const updateTenantTrial = (id: string, endsAt: string) =>
  fetchClient<Tenant>(API_ROUTES.ADMIN.TENANT_TRIAL(id), {
    method: 'PUT',
    body: JSON.stringify({ ends_at: endsAt }),
  });

export const endTenantTrial = (id: string) =>
  fetchClient<Tenant>(API_ROUTES.ADMIN.TENANT_TRIAL(id), { method: 'DELETE' });

export const updateBusinessAccountSpendingLimit = (
  tenantId: string,
  businessAccountId: string,
  monthlySpendingLimit: number | null,
) =>
  fetchClient<TenantBusinessAccount>(
    API_ROUTES.ADMIN.TENANT_BUSINESS_ACCOUNT_SPENDING_LIMIT(tenantId, businessAccountId),
    {
      method: 'PUT',
      body: JSON.stringify({ monthly_spending_limit: monthlySpendingLimit }),
    },
  );
