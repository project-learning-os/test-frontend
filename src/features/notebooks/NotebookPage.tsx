import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { IconArrowBarLeft, IconArrowBarRight, IconArrowLeft, IconChevronLeft, IconChevronRight, IconPlus, IconTrash } from '@tabler/icons-react';
import { Link, useParams } from 'react-router';
import { movePage } from './model';
import { PageEditor } from './PageEditor';
import { holdPage } from './pageTurn';
import { railButton } from './ToolRails';
import { addPage, listPages, removePage, savePages } from './store';
import { useNotebooks } from './useNotebooks';
import { ConfirmDelete } from './ConfirmDelete';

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

  const host = useRef<HTMLDivElement>(null);
  const turn = useRef<(() => void) | null>(null);
  const hold = (direction: 1 | -1) => {
    turn.current = holdPage(host.current!, direction);
  };

  async function add() {
    await addPage(id, (pages.at(-1)?.position ?? -1) + 1);
    await reload();
    hold(1);
    setIndex(pages.length);
  }

  function move(step: -1 | 1) {
    const next = movePage(pages, page.id, step);
    if (next === pages) return;
    run(savePages(next.map((p) => ({ ...p, elements: client.getQueryData<typeof pages>(key)!.find((q) => q.id === p.id)!.elements }))).then(() => setIndex(at + step)));
  }

  async function go(to: number) {
    await reload();
    if (to !== at) hold(to > at ? 1 : -1);
    setIndex(to);
  }

  if (!isLoading && !notebook) return <main className="p-8 pt-32 text-center">Notebook not found. <Link to="/notebooks" className="underline">Back</Link></main>;
  if (!notebook || !page) return null;

  return (
    <main className="desk desk-bg relative flex h-svh flex-col overflow-hidden pb-20 max-sm:pb-32">
      <header className="flex flex-wrap items-center justify-between gap-x-4 px-4 py-2">
        <nav aria-label="Breadcrumb" className="flex min-w-0 flex-1 items-center gap-2 text-sm max-sm:basis-full">
          <Link to="/notebooks" className="press flex h-9 items-center gap-1.5 rounded-full px-3 text-muted-foreground"><IconArrowLeft size={16} stroke={1.7} />Notebooks</Link>
          <span aria-hidden className="size-3 shrink-0 rounded-sm" style={{ background: notebook.color }} />
          <h1 title={notebook.title} className="truncate font-heading font-semibold">{notebook.title}</h1>
        </nav>
        <div role="toolbar" aria-label="Pages" className="flex items-center max-sm:mx-auto">
          <button className={railButton} aria-label="Previous page" title="Previous page" disabled={at === 0} onClick={() => go(at - 1)}><IconChevronLeft size={16} stroke={1.7} /></button>
          <span className="px-1 text-sm whitespace-nowrap tabular-nums">Page {at + 1} of {pages.length}</span>
          <button className={railButton} aria-label="Next page" title="Next page" disabled={at === pages.length - 1} onClick={() => go(at + 1)}><IconChevronRight size={16} stroke={1.7} /></button>
          <button className={railButton} aria-label="Add page" title="Add page" onClick={() => run(add())}><IconPlus size={16} stroke={1.7} /></button>
          <button className={railButton} aria-label="Move page back" title="Move page back" disabled={at === 0} onClick={() => go(at).then(() => move(-1))}><IconArrowBarLeft size={16} stroke={1.7} /></button>
          <button className={railButton} aria-label="Move page forward" title="Move page forward" disabled={at === pages.length - 1} onClick={() => go(at).then(() => move(1))}><IconArrowBarRight size={16} stroke={1.7} /></button>
          <ConfirmDelete
            title={`Delete page ${at + 1}?`}
            description="Everything drawn on this page will be deleted. You can’t undo this."
            action="Delete page"
            onConfirm={() => { hold(-1); run(removePage(page.id)); }}
            trigger={<button className={railButton} aria-label="Delete page" title="Delete page" disabled={pages.length === 1}><IconTrash size={16} stroke={1.7} /></button>}
          />
        </div>
        <p role="status" className="flex-1 text-right text-xs text-muted-foreground max-md:hidden">{status}</p>
      </header>
      <div ref={host} className="flex min-h-0 flex-1">
        <PageEditor key={page.id} page={page} paper={notebook.paper} tint={notebook.tint} onSaveState={setStatus} onReady={() => { turn.current?.(); turn.current = null; }} />
      </div>
    </main>
  );
}
