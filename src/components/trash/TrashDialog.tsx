'use client';

import { type ReactNode, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface Props {
  title: string;
  description: ReactNode;
  /** Shown below the description, e.g. what else gets trashed. */
  warning?: ReactNode;
  /** Explains why trashing is not possible right now; disables the confirm button. */
  blockedReason?: ReactNode;
  successMessage: string;
  onConfirm: () => Promise<unknown>;
  onTrashed: () => void;
}

export function TrashDialog({
  title,
  description,
  warning,
  blockedReason,
  successMessage,
  onConfirm,
  onTrashed,
}: Props) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onOpenChange = (next: boolean) => {
    setOpen(next);

    if (!next) {
      setError(null);
    }
  };

  const confirm = async () => {
    setBusy(true);
    setError(null);

    try {
      await onConfirm();
      toast.success(successMessage);
      onOpenChange(false);
      onTrashed();
    } catch (err) {
      setError((err as Error)?.message || 'Failed to move to the trash.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="destructive" size="sm">
          Trash
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {(warning || blockedReason || error) && (
          <div className="flex flex-col gap-4">
            {warning}
            {blockedReason && <p className="text-destructive text-sm">{blockedReason}</p>}
            {error && <p className="text-destructive text-sm">{error}</p>}
          </div>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={confirm} disabled={busy || !!blockedReason}>
            {busy ? 'Trashing…' : 'Move to trash'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
