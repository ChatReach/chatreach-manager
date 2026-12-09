'use client';

import { type ReactNode, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';

import { Alert, AlertAction, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { type DeletionReason, deletionReasonLabel } from '@/lib/deletionReason';
import { formatDateTime } from '@/lib/utils';

interface Props {
  /** "user" or "workspace", used in the copy. */
  subject: string;
  deletedAt: string;
  reason: DeletionReason | null | undefined;
  /** Extra context for the restore confirmation, e.g. what else gets restored. */
  restoreNote?: string;
  /** Shown below the reason, e.g. why restoring is not possible. */
  children?: ReactNode;
  onRestore: () => Promise<unknown>;
  onRestored: () => void;
}

export function TrashedBanner({
  subject,
  deletedAt,
  reason,
  restoreNote,
  children,
  onRestore,
  onRestored,
}: Props) {
  const [restoring, setRestoring] = useState(false);

  const restore = async () => {
    if (!window.confirm(`Restore this ${subject}?${restoreNote ? ` ${restoreNote}` : ''}`)) return;

    setRestoring(true);

    try {
      await onRestore();
      toast.success(`The ${subject} has been restored.`);
      onRestored();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : `Failed to restore the ${subject}.`);
    } finally {
      setRestoring(false);
    }
  };

  return (
    <Alert variant="destructive">
      <Trash2 />
      <AlertTitle>
        This {subject} is trashed since {formatDateTime(deletedAt)}
      </AlertTitle>
      <AlertDescription>
        <p>
          Reason: {deletionReasonLabel(reason) ?? <span className="italic">not recorded</span>}
        </p>
        {children}
      </AlertDescription>
      <AlertAction>
        <Button variant="outline" size="sm" onClick={restore} disabled={restoring}>
          {restoring ? 'Restoring…' : 'Restore'}
        </Button>
      </AlertAction>
    </Alert>
  );
}
