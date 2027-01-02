import type { ReactNode } from 'react';

interface Props {
  label: string;
  icon: ReactNode;
  active?: boolean;
  open: boolean;
  onOpen: () => void;
  onClick?: () => void;
  /** Set while the dock is collapsed: the distance to its center. */
  shift?: number;
}

export function DockItem({ label, icon, active, open, onOpen, onClick, shift }: Props) {
  const hidden = shift !== undefined && !active;
  return (
    <button
      aria-label={label}
      aria-pressed={active}
      aria-expanded={open}
      style={{ translate: `${shift ?? 0}px`, opacity: hidden ? 0 : 1, pointerEvents: hidden ? 'none' : 'auto' }}
      className={`press relative grid size-11 place-items-center rounded-full ${active ? 'text-primary-foreground' : open ? 'bg-foreground/8' : ''}`}
      onPointerEnter={(e) => e.pointerType === 'mouse' && onOpen()}
      onClick={() => {
        onClick?.();
        onOpen();
      }}
    >
      {icon}
    </button>
  );
}
