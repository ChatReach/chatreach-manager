import type { PlanFeature } from '@/api/admin/subscriptions/types';

export const FEATURE_LABELS: Record<PlanFeature, string> = {
  multi_team_inbox: 'Multi-team inbox',
  campaign_analytics: 'Campaign analytics',
  conversation_analytics: 'Conversation analytics',
  team_analytics: 'Team analytics',
  touchpoint_widgets: 'Touchpoint widgets',
  zapier: 'Zapier',
  calendly: 'Calendly',
  remove_touchpoint_widget_branding: 'Remove touchpoint widget branding',
  ai_assistant: 'AI assistant',
  ai_segments: 'AI segments',
};

const LABEL_OVERRIDES: Record<string, string> = {
  ...FEATURE_LABELS,
  workflows: 'Active workflows/automations',
  flows: 'Flows/Forms',
  broadcasts: 'Campaign Broadcasts',
};

export const humanize = (value: string): string =>
  LABEL_OVERRIDES[value] ??
  value
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
