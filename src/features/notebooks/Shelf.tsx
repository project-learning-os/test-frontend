import { useState } from 'react';
import { IconNotebook } from '@tabler/icons-react';
import { Link } from 'react-router';
import { useNotebooks } from './useNotebooks';

export function Shelf() {
  const { notebooks } = useNotebooks();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button aria-label="Notebooks" aria-expanded={open} className="press glass absolute bottom-5 left-4 z-10 grid size-11 place-items-center rounded-full md:hidden" onClick={() => setOpen(!open)}>
        <IconNotebook className="size-[18px]" stroke={1.7} />
      </button>
      <aside aria-label="Notebooks" className={`pointer-events-none absolute bottom-20 left-5 z-10 w-44 flex-col gap-2 md:bottom-1/4 md:flex ${open ? 'flex' : 'hidden'}`}>
        <ul className="pointer-events-auto flex flex-col">
          {notebooks.slice(0, 7).map((n, i) => (
            <li key={n.id}>
              <Link
                to={`/notebooks/${n.id}`}
                className="thumb flex h-7 items-center rounded-[3px] pr-2 pl-6 text-xs text-neutral-900 shadow-[0_1px_2px_#0002] hover:translate-x-2!"
                style={{
                  translate: `${(i % 3) * 3}px`,
                  background: `repeating-linear-gradient(#fff9 0 2px, transparent 2px 5px) 8px 4px / 6px calc(100% - 8px) no-repeat, ${n.color}`,
                }}
              >
                <span className="truncate">{n.title}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/notebooks" className="press pointer-events-auto self-start rounded-full px-1 text-sm text-muted-foreground hover:text-foreground">
          {notebooks.length ? 'All notebooks' : 'Start a notebook'}
        </Link>
      </aside>
    </>
  );
}
