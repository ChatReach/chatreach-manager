export const PLAN_LIMITS = [
  'phone_numbers',
  'members',
  'contacts',
  'workflows',
  'flows',
] as const;

export type PlanLimit = (typeof PLAN_LIMITS)[number];

/** Limits that are counted again every month, starting on the day the workspace subscribed. */
export const PLAN_MONTHLY_LIMITS = ['broadcasts'] as const;

export type PlanMonthlyLimit = (typeof PLAN_MONTHLY_LIMITS)[number];

export const PLAN_FEATURES = [
  'multi_team_inbox',
  'campaign_analytics',
  'conversation_analytics',
  'team_analytics',
  'touchpoint_widgets',
  'zapier',
  'calendly',
  'remove_touchpoint_widget_branding',
  'ai_assistant',
  'ai_segments',
] as const;

export type PlanFeature = (typeof PLAN_FEATURES)[number];

/** An addon sells either extra units of a limit or a monthly limit, or a single feature. */
export type AddonType = PlanLimit | PlanMonthlyLimit | PlanFeature;

export type BillingInterval = 'monthly' | 'annual';

export type BillingProvider = 'stripe' | 'shopify';

export interface SubscriptionAddon {
  id: string;
  /** Null when the addon is sold on top of any plan. */
  subscription_plan_id: string | null;
  type: AddonType;
  plan_limit: PlanLimit | null;
  plan_monthly_limit: PlanMonthlyLimit | null;
  plan_feature: PlanFeature | null;
  amount_per_unit: number;
  max_quantity: number;
  is_active: boolean;
  monthly_price: number | null;
  annual_price: number | null;
  stripe_monthly_price_id: string | null;
  stripe_annual_price_id: string | null;
  stripe_monthly_url: string | null;
  stripe_annual_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
  is_public: boolean;
  is_popular: boolean;
  is_trial: boolean;
  sort_order: number;
  monthly_price: number | null;
  annual_price: number | null;
  limits: Partial<Record<PlanLimit, number>>;
  monthly_limits: Partial<Record<PlanMonthlyLimit, number>>;
  features: Partial<Record<PlanFeature, boolean>>;
  stripe_monthly_price_id: string | null;
  stripe_annual_price_id: string | null;
  stripe_monthly_url: string | null;
  stripe_annual_url: string | null;
  shopify_plan_handle: string | null;
  addons: SubscriptionAddon[];
  created_at: string;
  updated_at: string;
}

export interface PlanPayload {
  name: string;
  slug: string;
  description?: string | null;
  is_active: boolean;
  is_public: boolean;
  is_popular: boolean;
  is_trial: boolean;
  sort_order?: number;
  monthly_price?: number | null;
  annual_price?: number | null;
  stripe_monthly_price_id?: string | null;
  stripe_annual_price_id?: string | null;
  shopify_plan_handle?: string | null;
  limits?: Partial<Record<PlanLimit, number>>;
  monthly_limits?: Partial<Record<PlanMonthlyLimit, number>>;
  features?: Partial<Record<PlanFeature, boolean>>;
}

export interface AddonPayload {
  plan_limit?: PlanLimit | null;
  plan_monthly_limit?: PlanMonthlyLimit | null;
  plan_feature?: PlanFeature | null;
  amount_per_unit: number;
  max_quantity: number;
  is_active: boolean;
  monthly_price?: number | null;
  annual_price?: number | null;
  stripe_monthly_price_id?: string | null;
  stripe_annual_price_id?: string | null;
}

export interface TenantSubscriptionAddon {
  type: AddonType;
  plan_limit: PlanLimit | null;
  plan_monthly_limit: PlanMonthlyLimit | null;
  plan_feature: PlanFeature | null;
  quantity: number;
  price: number | null;
}

export interface TenantSubscription {
  billing_provider: BillingProvider;
  status: string;
  /** Links to the merchant's own Shopify admin, so only they can open them. */
  shopify_manage_billing_url: string | null;
  shopify_view_bills_url: string | null;
  plan: { name: string; slug: string } | null;
  price: number | null;
  interval: BillingInterval | null;
  ends_at: string | null;
  next_charge_at: string | null;
  subscribed_at: string | null;
  addons: TenantSubscriptionAddon[];
}

export interface TenantSubscriptionState {
  /** How the workspace is billed now, which can differ from the provider of `subscription` right after a switch. */
  billing_provider: BillingProvider;
  shopify_shop: string | null;
  subscribed: boolean;
  on_trial: boolean;
  trial_ends_at: string | null;
  canceled: boolean;
  on_grace_period: boolean;
  ended: boolean;
  subscription: TenantSubscription | null;
}

export interface StartSubscriptionResponse {
  /** Null when the plan is free: the subscription is active straight away, without Checkout. */
  url: string | null;
}

export interface SwapPayload {
  plan: string;
  interval: BillingInterval;
}

export interface AddonQuantityPayload {
  type: AddonType;
  /** Feature addons are a toggle, so they are bought and removed without a quantity. */
  quantity?: number;
}
