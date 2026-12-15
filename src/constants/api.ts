export const API_ROUTES = {
  AUTH: {
    SESSION: '/session',
    GOOGLE_REDIRECT: '/admin/auth/google/redirect',
    GOOGLE_CALLBACK: '/admin/auth/google/callback',
    LOCAL_LOGIN: '/admin/auth/login',
    LOGOUT: '/admin/auth/logout',
    USER: '/admin/auth/user',
  },
  ADMIN: {
    USERS: '/admin/users',
    USER: (id: string) => `/admin/users/${id}`,
    USER_SEND_PASSWORD_RESET: (id: string) => `/admin/users/${id}/send-password-reset`,
    USER_PERSONAL_DATA: (id: string) => `/admin/users/${id}/personal-data`,
    USER_IMPERSONATE: (id: string) => `/admin/users/${id}/impersonate`,
    USER_RESTORE: (id: string) => `/admin/users/${id}/restore`,
    IMPERSONATION_END: (id: string) => `/admin/impersonation/${id}/end`,
    TENANTS: '/admin/tenants',
    TENANT: (id: string) => `/admin/tenants/${id}`,
    TENANT_RESTORE: (id: string) => `/admin/tenants/${id}/restore`,
    TENANT_BILLING: (id: string) => `/admin/tenants/${id}/billing`,
    TENANT_USAGE: (id: string) => `/admin/tenants/${id}/usage`,
    TENANT_ACTIVITY: (id: string) => `/admin/tenants/${id}/activity`,
    TENANT_INTEGRATIONS: (id: string) => `/admin/tenants/${id}/integrations`,
    TENANT_PHONE_NUMBERS: (id: string) => `/admin/tenants/${id}/phone-numbers`,
    TENANT_TRIAL: (id: string) => `/admin/tenants/${id}/trial`,
    TENANT_BETA_ACCESS: (id: string) => `/admin/tenants/${id}/beta-access`,
    TENANT_BUSINESS_ACCOUNT_SPENDING_LIMIT: (tenantId: string, businessAccountId: string) =>
      `/admin/tenants/${tenantId}/business-accounts/${businessAccountId}/spending-limit`,

    WEBHOOK_CALLS: '/admin/webhook-calls',
    WEBHOOK_CALL: (id: string) => `/admin/webhook-calls/${id}`,
    WEBHOOK_CALL_HEADERS: (id: string) => `/admin/webhook-calls/${id}/headers`,

    SUBSCRIPTION_PLANS: '/admin/subscription-plans',
    SUBSCRIPTION_PLAN: (id: string) => `/admin/subscription-plans/${id}`,
    SUBSCRIPTION_PLAN_ADDONS: (planId: string) => `/admin/subscription-plans/${planId}/addons`,
    ADDONS: '/admin/addons',
    SUBSCRIPTION_ADDON: (id: string) => `/admin/addons/${id}`,

    FEED_WATCHERS: '/admin/feed-watchers',
    FEED_WATCHER: (id: string) => `/admin/feed-watchers/${id}`,

    TENANT_SUBSCRIPTION: (tenantId: string) => `/admin/tenants/${tenantId}/subscription`,
    TENANT_SUBSCRIPTION_SWITCH_TO_STRIPE: (tenantId: string) =>
      `/admin/tenants/${tenantId}/subscription/switch-to-stripe`,
    TENANT_SUBSCRIPTION_SWAP: (tenantId: string) => `/admin/tenants/${tenantId}/subscription/swap`,
    TENANT_SUBSCRIPTION_CANCEL: (tenantId: string) => `/admin/tenants/${tenantId}/subscription/cancel`,
    TENANT_SUBSCRIPTION_RESUME: (tenantId: string) => `/admin/tenants/${tenantId}/subscription/resume`,
    TENANT_SUBSCRIPTION_ADDONS: (tenantId: string) => `/admin/tenants/${tenantId}/subscription/addons`,
  },
  BROADCASTING_AUTH: '/broadcasting/auth',
};
