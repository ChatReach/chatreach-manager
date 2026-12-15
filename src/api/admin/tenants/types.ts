import type { DeletionReason } from '@/lib/deletionReason';

import type { BillingProvider, PlanLimit, PlanMonthlyLimit } from '@/api/admin/subscriptions/types';

export interface TenantOwner {
  id: string;
  firstname: string;
  email: string;
  deleted_at?: string | null;
}

export interface TenantMember {
  id: string;
  firstname: string;
  email: string;
  profile_photo_url?: string;
  role: string | null;
}

export type BetaAccessStatus = 'not_requested' | 'pending' | 'approved' | 'denied';

export interface BillingAddress {
  line1: string;
  line2: string | null;
  postal_code: string;
  city: string;
  state: string | null;
  /** ISO 3166-1 alpha-2 country code. */
  country: string;
}

export interface TenantBusinessAccount {
  id: string;
  messaging_account_id: string;
  name: string | null;
  currency: string | null;
  monthly_spending_limit: number | null;
  current_month_spending: number;
  has_exceeded_spending_limit: boolean;
}

export type OnboardingAnswers = Record<string, string | null>;

export interface Tenant {
  id: string;
  reference: string;
  name: string;
  is_personal: boolean;
  owner: TenantOwner;
  billing_provider: BillingProvider;
  stripe_id: string | null;
  subscription_plan: string | null;
  is_on_trial: boolean;
  trial_ends_at: string | null;
  /** Set when the workspace used the one-time extension from the trial-ended email. */
  trial_extended_at: string | null;
  is_subscribed: boolean;
  onboarding_answers: OnboardingAnswers | null;
  beta_access_status: BetaAccessStatus;
  beta_access_requested_at: string | null;
  has_exceeded_spending_limit: boolean;
  business_accounts?: TenantBusinessAccount[];
  users?: TenantMember[];
  users_count: number;
  campaigns_count: number;
  active_workflows_count: number;
  contacts_count: number;
  business_phone_numbers_count: number;
  connected_integrations_count: number;
  pending_invitations_count: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  deletion_reason: DeletionReason | null;
}

/** Served only by the billing endpoint, which audit-logs every read. */
export interface TenantBilling {
  billing_name: string | null;
  billing_email: string | null;
  billing_phone_number: string | null;
  billing_address: BillingAddress | null;
}

export interface TenantLimitUsage {
  /** Null when the limit is unlimited. */
  limit: number | null;
  used: number;
  remaining: number | null;
}

export interface TenantActivity {
  messages_sent_30d: number;
  messages_received_30d: number;
}

export type IntegrationType = 'shopify' | 'zapier' | 'calendly';

export type IntegrationStatus = 'connected' | 'error';

interface TenantIntegrationBase {
  id: string;
  name: string;
  status: IntegrationStatus;
  connected_at: string | null;
  expires_at: string | null;
  refresh_token_expires_at: string | null;
  installed_via_app_store: boolean;
  shopify_billing_disabled_at: string | null;
  created_at: string;
}

export type TenantIntegration = TenantIntegrationBase &
  (
    | {
        type: 'shopify';
        account: { shop: string; sync_contacts: boolean; contacts_count: number };
      }
    | {
        type: 'calendly';
        account: {
          name: string | null;
          email: string | null;
          avatar_url: string | null;
          timezone: string | null;
          last_synced_at: string | null;
        };
      }
    | { type: 'zapier'; account: { api_key_last_four: string | null } }
  );

export type PhoneNumberHealth = 'AVAILABLE' | 'LIMITED' | 'BLOCKED';

export interface PhoneNumberHealthStatus {
  can_send_message: PhoneNumberHealth;
  checked_at: string | null;
  issues: {
    entity_type: string | null;
    can_send_message: PhoneNumberHealth | null;
    error_code: number | null;
    description: string | null;
    solution: string | null;
  }[];
  additional_info: string[];
}

/** Shared by all WhatsApp numbers of the business portfolio. */
export interface PhoneNumberMessagingLimit {
  tier: string | null;
  /** Null when the limit is unlimited or unknown; `tier` tells which. */
  limit: number | null;
  used: number;
  remaining: number | null;
  resets_at: string | null;
  /** Meta's answer to the latest request for a higher limit, when it was denied. */
  eligibility: string | null;
  eligibility_description: string | null;
}

export type CoexistenceSyncStatus = 'pending' | 'syncing' | 'completed' | 'declined' | 'failed';

export interface CoexistenceSync {
  status: CoexistenceSyncStatus;
  history_progress: number;
  history_phase: 0 | 1 | 2 | null;
  contacts_synced: number;
  completed_at: string | null;
}

export interface TenantPhoneNumber {
  id: string;
  name: string | null;
  verified_name: string | null;
  display_phone_number: string | null;
  name_status: string | null;
  status: string | null;
  paused_at: string | null;
  paused_reason: 'ACCESS_LOST' | 'PARTNER_REMOVED' | null;
  account_mode: string | null;
  code_verification_status: string | null;
  throughput_level: string | null;
  quality_rating: string | null;
  messaging_limit: PhoneNumberMessagingLimit | null;
  health_status: PhoneNumberHealthStatus | null;
  routing_enabled: boolean;
  routing_roles: string[];
  coexistence_sync: CoexistenceSync | null;
  business_account: {
    id: string;
    messaging_account_id: string;
    name: string | null;
    disabled_at: string | null;
    disabled_reason: string | null;
    business_portfolio: { id: string; business_id: string; name: string | null } | null;
  } | null;
}

export interface TenantUsage {
  /** Without a plan the workspace can't add anything that has a limit. */
  has_plan: boolean;
  limits: Record<PlanLimit, TenantLimitUsage>;
  monthly_limits: Record<PlanMonthlyLimit, TenantLimitUsage>;
  monthly_period: { starts_at: string; resets_at: string };
}

export interface CreateTenantPayload {
  name: string;
  is_personal?: boolean;
  trial_days?: number;
  owner_id?: string;
  owner?: {
    firstname: string;
    lastname: string;
    email: string;
  };
}

export interface UpdateTenantPayload {
  name?: string;
  billing_name?: string | null;
  billing_email?: string | null;
  billing_phone_number?: string | null;
  billing_address?: BillingAddress | null;
}

export interface UpdateBetaAccessPayload {
  status: 'approved' | 'denied';
}

export interface TenantsResponse {
  data: Tenant[];
  links: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
  meta: {
    current_page: number;
    from: number | null;
    last_page: number;
    per_page: number;
    to: number | null;
    total: number;
  };
}
