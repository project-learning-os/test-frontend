import type { ReactNode } from 'react';
import { AlertDialog } from 'radix-ui';

interface Props {
  /** The button that opens the dialog. */
  trigger: ReactNode;
  title: string;
  description: string;
  action: string;
  onConfirm: () => void;
}

export function ConfirmDelete({ trigger, title, description, action, onConfirm }: Props) {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger asChild>{trigger}</AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="shade fixed inset-0 z-30 bg-foreground/20" />
        <AlertDialog.Content className="modal glass fixed top-1/2 left-1/2 z-40 w-[min(22rem,calc(100%-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-3xl p-5">
          <AlertDialog.Title className="font-heading font-semibold break-words">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-1 text-sm text-muted-foreground">{description}</AlertDialog.Description>
          <div className="mt-5 flex justify-end gap-2 text-sm">
            <AlertDialog.Cancel className="press rounded-full px-4 py-2">Cancel</AlertDialog.Cancel>
            <AlertDialog.Action className="press rounded-full bg-destructive px-4 py-2 font-medium text-white" onClick={onConfirm}>{action}</AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
