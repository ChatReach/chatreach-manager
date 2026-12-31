import type { UserLocale } from '@/api/admin/users/types';

export interface EmailTemplateSummary {
  slug: string;
  subject: string;
  locales: UserLocale[];
}

export interface EmailTemplate {
  slug: string;
  locale: UserLocale;
  subject: string;
  html: string;
  text: string;
  sample_data: Record<string, unknown>;
}
