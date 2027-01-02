import { useState } from 'react';
import { IconEdit, IconPin, IconPinnedFilled, IconPlus, IconTrash } from '@tabler/icons-react';
import { Link, useNavigate } from 'react-router';
import { NotebookForm } from './NotebookForm';
import { Rings } from './Rings';
import type { Details } from './NotebookForm';
import { createNotebook, removeNotebook, saveNotebook, setPinned } from './store';
import { useNotebooks } from './useNotebooks';
import { ConfirmDelete } from './ConfirmDelete';

export default function NotebooksPage() {
  const { userId, notebooks, isLoading, isError, refresh } = useNotebooks();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const shown = notebooks.filter((n) => n.title.toLowerCase().includes(search.trim().toLowerCase()));

  async function create(details: Details) {
    const notebook = await createNotebook(userId, details);
    await refresh();
    navigate(`/notebooks/${notebook.id}`);
  }

  const run = (work: Promise<unknown>) => work.then(refresh).catch(() => alert('Could not save. Please try again.'));

  return (
    <main className="desk-bg mx-auto min-h-svh max-w-5xl px-4 pt-32 pb-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-heading text-2xl font-semibold">Notebooks</h1>
        <div className="flex items-center gap-2">
          <input type="search" aria-label="Search notebooks" placeholder="Search notebooks" value={search} onChange={(e) => setSearch(e.target.value)} className="glass h-9 w-36 rounded-full px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-56" />
          <NotebookForm
            heading="New notebook"
            onSubmit={(d) => run(create(d))}
            trigger={<button className="press glass flex h-9 items-center gap-1.5 rounded-full px-4 text-sm"><IconPlus size={16} stroke={1.7} /> New</button>}
          />
        </div>
      </div>
      {isError && <p role="alert" className="text-destructive">Notebooks are unavailable in this browser.</p>}
      {!isLoading && !isError && !notebooks.length && <p className="text-muted-foreground">No notebooks yet.</p>}
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-6">
        {shown.map((n) => (
          <li key={n.id} className="flex flex-col gap-2">
            <Link to={`/notebooks/${n.id}`} aria-label={`Open ${n.title}`} className="relative aspect-4/3 rounded-r-xl rounded-l-sm shadow-md transition-transform hover:-translate-y-1 motion-reduce:transition-none" style={{ background: n.color }}>
              <Rings count={8} />
            </Link>
            <p className="truncate px-1 font-medium">{n.title}</p>
            <div className="flex items-center gap-1">
              <NotebookForm
                heading="Edit notebook"
                initial={n}
                onSubmit={(d) => run(saveNotebook({ ...n, ...d }))}
                trigger={<button className="press ml-auto grid size-8 place-items-center rounded-full" aria-label="Edit notebook"><IconEdit size={16} stroke={1.7} /></button>}
              />
              <button className="press grid size-8 place-items-center rounded-full" aria-label={n.pinned ? 'Unpin' : 'Pin'} onClick={() => run(setPinned(n.id, !n.pinned))}>
                {n.pinned ? <IconPinnedFilled size={16} /> : <IconPin size={16} stroke={1.7} />}
              </button>
              <ConfirmDelete
                title={`Delete “${n.title}”?`}
                description="The notebook and all its pages will be deleted. You can’t undo this."
                action="Delete notebook"
                onConfirm={() => run(removeNotebook(n.id))}
                trigger={<button className="press grid size-8 place-items-center rounded-full" aria-label="Delete notebook"><IconTrash size={16} stroke={1.7} /></button>}
              />
            </div>
          </li>
        ))}
      </ul>
      {notebooks.length > 0 && !shown.length && <p className="text-muted-foreground">No notebook matches “{search}”.</p>}
    </main>
  );
}
