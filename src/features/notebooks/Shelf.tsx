import { useState } from 'react';
import { IconNotebook, IconPin, IconPinnedFilled, IconPlus } from '@tabler/icons-react';
import { Link, useNavigate } from 'react-router';
import { NotebookForm } from './NotebookForm';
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
          <h2 className="font-[Excalifont,cursive] text-xl">My notebooks</h2>
          <NotebookForm
            heading="New notebook"
            onSubmit={(d) => create(d).catch(fail)}
            trigger={<button aria-label="New notebook" className="press glass grid size-8 place-items-center rounded-full"><IconPlus size={16} stroke={1.7} /></button>}
          />
        </div>
        <ul className="flex flex-col px-1">
          {notebooks.slice(0, 6).map((n, i) => (
            <li key={n.id} className="thumb drop group relative hover:translate-x-2 focus-within:translate-x-2" style={{ marginLeft: (i % 3) * 5, marginRight: ((i + 1) % 3) * 4 }}>
              <Link
                to={`/notebooks/${n.id}`}
                className="flex h-10 items-center rounded-l-md rounded-r-sm border-b-2 border-black/20 pr-9 pl-7 text-sm font-medium text-neutral-900 shadow-[0_3px_6px_#0002,inset_0_1px_0_#fff6]"
                style={{ background: `repeating-linear-gradient(#f8fafc 0 2px, #0003 2px 3px, transparent 3px 6px) 9px 3px / 7px calc(100% - 6px) no-repeat, linear-gradient(90deg, transparent calc(100% - 7px), #fdfaf0 0), ${n.color}` }}
              >
                <span className="truncate">{n.title}</span>
              </Link>
              <button
                aria-label={n.pinned ? `Unpin ${n.title}` : `Pin ${n.title}`}
                aria-pressed={n.pinned}
                className={`press absolute top-1.5 right-2 grid size-7 place-items-center rounded-full text-neutral-900 ${n.pinned ? '' : 'md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100'}`}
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
