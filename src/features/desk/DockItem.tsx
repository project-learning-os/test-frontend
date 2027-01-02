import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';

interface Props {
  label: string;
  icon: ReactNode;
  active?: boolean;
  onClick?: () => void;
  options: ReactNode[];
}

export function DockItem({ label, icon, active, onClick, options }: Props) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('pointerdown', close);
    document.addEventListener('focusin', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('focusin', close);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className="relative"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
    >
      <Button
        size="icon-sm"
        variant={active ? 'default' : 'ghost'}
        aria-label={label}
        aria-pressed={active}
        aria-expanded={options.length ? open : undefined}
        className="transition-transform hover:scale-110"
        onClick={() => {
          onClick?.();
          setOpen(true);
        }}
      >
        {icon}
      </Button>
      {options.length > 0 && <div
        inert={!open}
        className={`absolute bottom-full left-1/2 -translate-x-1/2 pb-2 ${open ? '' : 'pointer-events-none'}`}
      >
        <div
          className={`flex items-center gap-1 rounded-full border bg-card p-1 shadow-md transition duration-200 ease-out motion-reduce:transition-none ${open ? 'scale-100 opacity-100' : 'translate-y-2 scale-75 opacity-0'}`}
        >
          {options}
        </div>
      </div>}
    </div>
  );
}
