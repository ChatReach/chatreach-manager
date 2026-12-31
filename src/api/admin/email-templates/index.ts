import { fetchClient } from '@/api/fetchClient';
import { API_ROUTES } from '@/constants/api';
import type { EmailTemplate, EmailTemplateSummary } from './types';

export const getEmailTemplates = () => fetchClient<EmailTemplateSummary[]>(API_ROUTES.ADMIN.EMAIL_TEMPLATES);

export const getEmailTemplate = (slug: string, locale: string) =>
  fetchClient<EmailTemplate>(API_ROUTES.ADMIN.EMAIL_TEMPLATE(slug, locale));
