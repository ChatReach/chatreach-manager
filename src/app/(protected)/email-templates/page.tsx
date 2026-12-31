'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getEmailTemplates } from '@/api/admin/email-templates';
import type { EmailTemplateSummary } from '@/api/admin/email-templates/types';
import { USER_LOCALE_LABELS } from '@/api/admin/users/types';
import SearchInput from '@/components/common/SearchInput';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { APP_ROUTES } from '@/constants/routes';

export default function EmailTemplatesPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<EmailTemplateSummary[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getEmailTemplates()
      .then(setTemplates)
      .catch((err) => setError(err.message ?? 'Failed to load email templates.'))
      .finally(() => setLoading(false));
  }, []);

  const query = search.trim().toLowerCase();
  const visibleTemplates = templates.filter(({ slug, subject }) => `${slug} ${subject}`.toLowerCase().includes(query));

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold">Email Templates</h1>
        <p className="text-muted-foreground text-sm">The emails ChatReach sends, shown with sample data.</p>
      </div>

      {error && <p className="text-destructive text-sm">{error}</p>}

      <SearchInput value={search} onChange={setSearch} placeholder="Search templates…" className="max-w-sm" />

      {loading ? (
        <Skeleton className="h-40" />
      ) : (
        !error && (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Slug</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Languages</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleTemplates.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-muted-foreground text-center">
                      No email templates found.
                    </TableCell>
                  </TableRow>
                ) : (
                  visibleTemplates.map(({ slug, subject, locales }) => (
                    <TableRow
                      key={slug}
                      className="cursor-pointer"
                      onClick={() => router.push(APP_ROUTES.EMAIL_TEMPLATE(slug))}
                    >
                      <TableCell className="font-mono text-xs">
                        <Link
                          href={APP_ROUTES.EMAIL_TEMPLATE(slug)}
                          className="hover:underline"
                          onClick={(event) => event.stopPropagation()}
                        >
                          {slug}
                        </Link>
                      </TableCell>
                      <TableCell>{subject}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {locales.map((locale) => (
                            <Badge key={locale} variant="secondary">
                              {USER_LOCALE_LABELS[locale]}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )
      )}
    </div>
  );
}
