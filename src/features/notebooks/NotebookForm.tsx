import { useState } from 'react';
import type { ReactNode } from 'react';
import { Dialog } from 'radix-ui';
import { COLORS } from './model';
import { PAPERS, paperStyle, TINTS } from './paper';
import type { Paper } from './paper';

export interface Details {
  title: string;
  color: string;
  paper: Paper;
  tint: string;
}

interface Props {
  trigger: ReactNode;
  heading: string;
  initial?: Partial<Details>;
  onSubmit: (details: Details) => void;
}

const swatch = 'press size-7 rounded-full border border-foreground/10 aria-pressed:ring-2 aria-pressed:ring-ring aria-pressed:ring-offset-2';

function Fields({ initial, onSubmit }: Pick<Props, 'initial' | 'onSubmit'>) {
  const [d, setD] = useState<Details>({ title: '', color: COLORS[0], paper: 'plain', tint: TINTS[0], ...initial });
  const set = (patch: Partial<Details>) => setD({ ...d, ...patch });

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ ...d, title: d.title.trim() || 'Untitled' });
      }}
    >
      <input aria-label="Name" placeholder="Name your notebook" autoFocus maxLength={80} value={d.title} onChange={(e) => set({ title: e.target.value })} className="border-b border-foreground/20 bg-transparent py-2 text-lg outline-none focus:border-ring" />
      <fieldset className="flex gap-3">
        <legend className="mb-2 text-sm text-muted-foreground">Cover</legend>
        {COLORS.map((c) => (
          <button type="button" key={c} aria-label={`Cover ${c}`} aria-pressed={d.color === c} className={swatch} style={{ background: c }} onClick={() => set({ color: c })} />
        ))}
      </fieldset>
      <fieldset className="grid grid-cols-4 gap-2">
        <legend className="mb-2 text-sm text-muted-foreground">Page</legend>
        {PAPERS.map((p) => (
          <button type="button" key={p} aria-pressed={d.paper === p} className="press flex flex-col items-center gap-1 text-xs capitalize aria-pressed:font-semibold" onClick={() => set({ paper: p })}>
            <span className={`aspect-[1.414] w-full rounded-md border ${d.paper === p ? 'ring-2 ring-ring' : ''}`} style={paperStyle(p, d.tint, 0.25)} />
            {p}
          </button>
        ))}
      </fieldset>
      <fieldset className="flex gap-3">
        <legend className="mb-2 text-sm text-muted-foreground">Page colour</legend>
        {TINTS.map((t) => (
          <button type="button" key={t} aria-label={`Page colour ${t}`} aria-pressed={d.tint === t} className={swatch} style={{ background: t }} onClick={() => set({ tint: t })} />
        ))}
      </fieldset>
      <button className="press h-10 rounded-full bg-primary text-sm font-medium text-primary-foreground">Save notebook</button>
    </form>
  );
}

export function NotebookForm({ trigger, heading, initial, onSubmit }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="shade fixed inset-0 z-30 bg-black/30" />
        <Dialog.Content aria-describedby={undefined} className="modal fixed top-1/2 left-1/2 z-30 max-h-[90svh] w-[min(24rem,92vw)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-card p-6 shadow-2xl">
          <Dialog.Title className="mb-3 font-heading text-lg font-semibold">{heading}</Dialog.Title>
          <Fields
            initial={initial}
            onSubmit={(details) => {
              setOpen(false);
              onSubmit(details);
            }}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
