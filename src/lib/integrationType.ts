import type { IntegrationType } from '@/api/admin/tenants/types';

export const INTEGRATION_TYPE_LABEL: Record<IntegrationType, string> = {
  shopify: 'Shopify',
  zapier: 'Zapier',
  calendly: 'Calendly',
};
