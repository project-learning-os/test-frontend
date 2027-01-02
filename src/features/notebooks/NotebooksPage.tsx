import { IconPin, IconPinnedFilled, IconPlus, IconTrash } from '@tabler/icons-react';
import { Link, useNavigate } from 'react-router';
import { COLORS } from './model';
import { createNotebook, removeNotebook, saveNotebook, setPinned } from './store';
import { useNotebooks } from './useNotebooks';

export default function NotebooksPage() {
  const { userId, notebooks, isLoading, isError, refresh } = useNotebooks();
  const navigate = useNavigate();

  async function create() {
    const notebook = await createNotebook(userId, COLORS[notebooks.length % COLORS.length]);
    await refresh();
    navigate(`/notebooks/${notebook.id}`);
  }

  const run = (work: Promise<unknown>) => work.then(refresh).catch(() => alert('Could not save. Please try again.'));

  return (
    <main className="desk-bg mx-auto min-h-svh max-w-5xl px-4 pt-32 pb-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-heading text-2xl font-semibold">Notebooks</h1>
        <button className="press glass flex h-9 items-center gap-1.5 rounded-full px-4 text-sm" onClick={() => run(create())}>
          <IconPlus size={16} stroke={1.7} /> New notebook
        </button>
      </div>
      {isError && <p role="alert" className="text-destructive">Notebooks are unavailable in this browser.</p>}
      {!isLoading && !isError && !notebooks.length && <p className="text-muted-foreground">No notebooks yet.</p>}
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-6">
        {notebooks.map((n) => (
          <li key={n.id} className="flex flex-col gap-2">
            <Link to={`/notebooks/${n.id}`} aria-label={`Open ${n.title}`} className="relative aspect-4/3 rounded-r-xl rounded-l-sm shadow-md transition-transform hover:-translate-y-1 motion-reduce:transition-none" style={{ background: n.color }}>
              <span aria-hidden className="absolute inset-y-2 -left-1.5 w-4 bg-[repeating-linear-gradient(to_bottom,#6b7280_0_3px,transparent_3px_12px)]" />
            </Link>
            <input
              aria-label="Notebook title"
              defaultValue={n.title}
              maxLength={80}
              className="w-full rounded bg-transparent px-1 font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
              onBlur={(e) => {
                const title = e.target.value.trim() || 'Untitled';
                if (title !== n.title) run(saveNotebook({ ...n, title }));
              }}
            />
            <div className="flex items-center gap-1">
              {COLORS.map((color) => (
                <button key={color} aria-label={`Colour ${color}`} aria-pressed={n.color === color} className="size-4 rounded-full aria-pressed:ring-2 aria-pressed:ring-ring" style={{ background: color }} onClick={() => run(saveNotebook({ ...n, color }))} />
              ))}
              <button className="press ml-auto grid size-8 place-items-center rounded-full" aria-label={n.pinned ? 'Unpin' : 'Pin'} onClick={() => run(setPinned(n.id, !n.pinned))}>
                {n.pinned ? <IconPinnedFilled size={16} /> : <IconPin size={16} stroke={1.7} />}
              </button>
              <button className="press grid size-8 place-items-center rounded-full" aria-label="Delete notebook" onClick={() => confirm(`Delete “${n.title}” and its pages?`) && run(removeNotebook(n.id))}>
                <IconTrash size={16} stroke={1.7} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
