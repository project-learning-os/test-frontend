import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { IconArrowBarLeft, IconArrowBarRight, IconArrowLeft, IconChevronLeft, IconChevronRight, IconPlus, IconTrash } from '@tabler/icons-react';
import { Link, useParams } from 'react-router';
import { movePage } from './model';
import { PageEditor } from './PageEditor';
import { rail, railButton } from './ToolRails';
import { addPage, listPages, removePage, savePages } from './store';
import { useNotebooks } from './useNotebooks';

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
    <main className="desk-bg flex h-svh gap-2 p-2 portrait:flex-col">
      <div role="toolbar" aria-label="Pages" className={`${rail} flex w-40 flex-col gap-1 portrait:w-full portrait:flex-row portrait:items-center`}>
        <div className="flex min-w-0 items-center gap-1 portrait:flex-1">
          <Link to="/notebooks" aria-label="Back to notebooks" className={railButton}><IconArrowLeft size={16} stroke={1.7} /></Link>
          <h1 title={notebook.title} className="line-clamp-2 text-sm font-medium break-words">{notebook.title}</h1>
        </div>
        <div className="flex items-center justify-between">
        <button className={railButton} aria-label="Previous page" title="Previous page" disabled={at === 0} onClick={() => go(at - 1)}><IconChevronLeft size={16} stroke={1.7} /></button>
        <span className="text-xs whitespace-nowrap tabular-nums text-muted-foreground">{at + 1} / {pages.length}</span>
        <button className={railButton} aria-label="Next page" title="Next page" disabled={at === pages.length - 1} onClick={() => go(at + 1)}><IconChevronRight size={16} stroke={1.7} /></button>
        </div>
        <div className="flex justify-between">
        <button className={railButton} aria-label="Add page" title="Add page" onClick={() => run(add())}><IconPlus size={16} stroke={1.7} /></button>
        <button className={railButton} aria-label="Move page back" title="Move page back" disabled={at === 0} onClick={() => go(at).then(() => move(-1))}><IconArrowBarLeft size={16} stroke={1.7} /></button>
        <button className={railButton} aria-label="Move page forward" title="Move page forward" disabled={at === pages.length - 1} onClick={() => go(at).then(() => move(1))}><IconArrowBarRight size={16} stroke={1.7} /></button>
        <button className={railButton} aria-label="Delete page" title="Delete page" disabled={pages.length === 1} onClick={() => confirm('Delete this page?') && run(removePage(page.id))}><IconTrash size={16} stroke={1.7} /></button>
        </div>
        <p role="status" className="px-2 text-[11px] text-muted-foreground portrait:hidden">{status}</p>
      </div>
      <PageEditor key={page.id} page={page} paper={notebook.paper} tint={notebook.tint} onSaveState={setStatus} />
    </main>
  );
}
