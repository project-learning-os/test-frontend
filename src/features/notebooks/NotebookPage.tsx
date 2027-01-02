import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { IconArrowBarLeft, IconArrowBarRight, IconArrowLeft, IconChevronLeft, IconChevronRight, IconPlus, IconTrash } from '@tabler/icons-react';
import { Link, useParams } from 'react-router';
import { movePage } from './model';
import { PageEditor } from './PageEditor';
import { addPage, listPages, removePage, savePages } from './store';
import { useNotebooks } from './useNotebooks';

const tool = 'press grid size-8 place-items-center rounded-full disabled:opacity-30';

export default function NotebookPage() {
  const { id = '' } = useParams();
  const { notebooks, isLoading } = useNotebooks();
  const notebook = notebooks.find((n) => n.id === id);
  const client = useQueryClient();
  const key = ['pages', id];
  const { data: pages = [] } = useQuery({ queryKey: key, queryFn: () => listPages(id), enabled: !!notebook, staleTime: 0, gcTime: 0, networkMode: 'always' });
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState('Saved on this device');
  const page = pages[Math.min(index, pages.length - 1)];
  const at = page ? pages.indexOf(page) : 0;

  const reload = () => client.invalidateQueries({ queryKey: key });
  const run = (work: Promise<unknown>) => work.then(reload).catch(() => setStatus('Could not save'));

  async function add() {
    await addPage(id, (pages.at(-1)?.position ?? -1) + 1);
    await reload();
    setIndex(pages.length);
  }

  function move(step: -1 | 1) {
    const next = movePage(pages, page.id, step);
    if (next === pages) return;
    run(savePages(next.map((p) => ({ ...p, elements: client.getQueryData<typeof pages>(key)!.find((q) => q.id === p.id)!.elements }))).then(() => setIndex(at + step)));
  }

  async function go(to: number) {
    await reload();
    setIndex(to);
  }

  if (!isLoading && !notebook) return <main className="p-8 pt-32 text-center">Notebook not found. <Link to="/notebooks" className="underline">Back</Link></main>;
  if (!notebook || !page) return null;

  return (
    <main className="desk-bg flex h-svh flex-col gap-1 px-2 pt-28 pb-2 md:pt-16">
      <div className="glass flex max-w-full flex-wrap items-center justify-center gap-0.5 self-center rounded-full px-2 py-1 text-sm">
        <Link to="/notebooks" aria-label="Back to notebooks" className={tool}><IconArrowLeft size={16} stroke={1.7} /></Link>
        <h1 className="max-w-40 truncate px-1 font-medium">{notebook.title}</h1>
        <button className={tool} aria-label="Previous page" title="Previous page" disabled={at === 0} onClick={() => go(at - 1)}><IconChevronLeft size={16} stroke={1.7} /></button>
        <span className="tabular-nums text-muted-foreground">{at + 1} / {pages.length}</span>
        <button className={tool} aria-label="Next page" title="Next page" disabled={at === pages.length - 1} onClick={() => go(at + 1)}><IconChevronRight size={16} stroke={1.7} /></button>
        <button className={tool} aria-label="Add page" title="Add page" onClick={() => run(add())}><IconPlus size={16} stroke={1.7} /></button>
        <button className={tool} aria-label="Move page back" title="Move page back" disabled={at === 0} onClick={() => go(at).then(() => move(-1))}><IconArrowBarLeft size={16} stroke={1.7} /></button>
        <button className={tool} aria-label="Move page forward" title="Move page forward" disabled={at === pages.length - 1} onClick={() => go(at).then(() => move(1))}><IconArrowBarRight size={16} stroke={1.7} /></button>
        <button className={tool} aria-label="Delete page" title="Delete page" disabled={pages.length === 1} onClick={() => confirm('Delete this page?') && run(removePage(page.id))}><IconTrash size={16} stroke={1.7} /></button>
      </div>
      <p role="status" className="text-center text-xs text-muted-foreground">{status}</p>
      <PageEditor key={page.id} page={page} onSaveState={setStatus} />
    </main>
  );
}
