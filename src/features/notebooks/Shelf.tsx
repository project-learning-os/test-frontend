import { useState } from 'react';
import { IconNotebook, IconPin, IconPinnedFilled, IconPlus } from '@tabler/icons-react';
import { Link, useNavigate } from 'react-router';
import { NotebookForm } from './NotebookForm';
import { Rings } from './Rings';
import type { Details } from './NotebookForm';
import { createNotebook, setPinned } from './store';
import { useNotebooks } from './useNotebooks';

export function Shelf() {
  const { userId, notebooks, refresh } = useNotebooks();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const fail = () => alert('Could not save. Please try again.');

  async function create(details: Details) {
    const notebook = await createNotebook(userId, details);
    await refresh();
    navigate(`/notebooks/${notebook.id}`);
  }

  return (
    <>
      <button aria-label="Notebooks" aria-expanded={open} className="press glass absolute bottom-5 left-4 z-10 grid size-11 place-items-center rounded-full md:hidden" onClick={() => setOpen(!open)}>
        <IconNotebook className="size-[18px]" stroke={1.7} />
      </button>
      <aside aria-label="Notebooks" className={`absolute bottom-20 left-5 z-10 w-56 flex-col md:bottom-24 md:flex ${open ? 'flex' : 'hidden'}`}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-heading text-base font-semibold">My notebooks</h2>
          <NotebookForm
            heading="New notebook"
            onSubmit={(d) => create(d).catch(fail)}
            trigger={<button aria-label="New notebook" className="press glass grid size-8 place-items-center rounded-full"><IconPlus size={16} stroke={1.7} /></button>}
          />
        </div>
        <ul className="flex flex-col gap-1 pl-2">
          {notebooks.slice(0, 6).map((n) => (
            <li key={n.id} className="group relative">
              <Link to={`/notebooks/${n.id}`} className="relative flex h-10 items-center rounded-r-md rounded-l-sm border-b-2 border-black/20 pr-3 pl-5 text-sm font-medium text-neutral-900 shadow-sm transition-[filter,box-shadow] hover:shadow-md hover:brightness-105" style={{ background: n.color }}>
                <Rings count={4} />
                <span className="truncate">{n.title}</span>
              </Link>
              <button
                aria-label={n.pinned ? `Unpin ${n.title}` : `Pin ${n.title}`}
                aria-pressed={n.pinned}
                className={`press absolute top-1.5 left-full ml-1 grid size-7 place-items-center rounded-full text-neutral-900 ${n.pinned ? '' : 'md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100'}`}
                onClick={() => setPinned(n.id, !n.pinned).then(refresh).catch(fail)}
              >
                {n.pinned ? <IconPinnedFilled size={15} /> : <IconPin size={15} stroke={1.7} />}
              </button>
            </li>
          ))}
          {!notebooks.length && <li className="rounded-md border border-dashed border-foreground/25 px-3 py-4 text-sm text-muted-foreground">Your shelf is empty. Add a notebook with +.</li>}
        </ul>
        <div aria-hidden className="h-1.5 rounded-full bg-foreground/15" />
        <Link to="/notebooks" className="press glass mt-3 flex h-9 items-center justify-center rounded-full text-sm">
          View all{notebooks.length > 0 && ` (${notebooks.length})`}
        </Link>
      </aside>
    </>
  );
}
