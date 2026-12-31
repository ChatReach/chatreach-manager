'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getEmailTemplate, getEmailTemplates } from '@/api/admin/email-templates';
import type { EmailTemplate } from '@/api/admin/email-templates/types';
import { type UserLocale, USER_LOCALE_LABELS } from '@/api/admin/users/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { APP_ROUTES } from '@/constants/routes';

const PREVIEW_WIDTHS = { desktop: '100%', mobile: '375px' };

type PreviewDevice = keyof typeof PREVIEW_WIDTHS;

export default function EmailTemplatePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [translations, setTranslations] = useState<EmailTemplate[]>([]);
  const [locale, setLocale] = useState<UserLocale>('en');
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getEmailTemplates()
      .then((templates) => {
        const locales = templates.find((template) => template.slug === slug)?.locales;
        if (!locales) throw new Error('This email template does not exist.');

        return Promise.all(locales.map((available) => getEmailTemplate(slug, available)));
      })
      .then(setTranslations)
      .catch((err) => setError(err.message ?? 'Failed to load email template.'))
      .finally(() => setLoading(false));
  }, [slug]);

  const template = translations.find((translation) => translation.locale === locale) ?? translations[0];

  return (
    <div className="flex flex-col gap-6">
      <Link
        href={APP_ROUTES.EMAIL_TEMPLATES}
        className="text-muted-foreground hover:text-foreground flex w-fit items-center gap-1.5 text-sm"
      >
        <ArrowLeft className="size-4" />
        Back to Email Templates
      </Link>

      {error && <p className="text-destructive text-sm">{error}</p>}

      {loading && <Skeleton className="h-96" />}

      {template && (
        <>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold">{template.subject}</h1>
              <p className="text-muted-foreground font-mono text-sm">{template.slug}</p>
            </div>
            <Tabs value={template.locale} onValueChange={(value) => setLocale(value as UserLocale)}>
              <TabsList>
                {translations.map((translation) => (
                  <TabsTrigger key={translation.locale} value={translation.locale}>
                    {USER_LOCALE_LABELS[translation.locale]}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          <Tabs defaultValue="preview">
            <TabsList>
              <TabsTrigger value="preview">Preview</TabsTrigger>
              <TabsTrigger value="text">Plain text</TabsTrigger>
              <TabsTrigger value="data">Sample data</TabsTrigger>
            </TabsList>
            <TabsContent value="preview" className="flex flex-col gap-3">
              <Tabs value={device} onValueChange={(value) => setDevice(value as PreviewDevice)}>
                <TabsList>
                  <TabsTrigger value="desktop">Desktop</TabsTrigger>
                  <TabsTrigger value="mobile">Mobile</TabsTrigger>
                </TabsList>
              </Tabs>
              {/* The empty sandbox blocks scripts, forms and navigation inside the email. */}
              <iframe
                title={`Preview of ${template.slug}`}
                sandbox=""
                srcDoc={template.html}
                className="mx-auto h-[75vh] max-w-full rounded-md border bg-white"
                style={{ width: PREVIEW_WIDTHS[device] }}
              />
            </TabsContent>
            <TabsContent value="text">
              <pre className="rounded-md border p-4 text-sm break-words whitespace-pre-wrap">{template.text}</pre>
            </TabsContent>
            <TabsContent value="data">
              <pre className="overflow-x-auto rounded-md border p-4 text-xs">
                {JSON.stringify(template.sample_data, null, 2)}
              </pre>
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}
