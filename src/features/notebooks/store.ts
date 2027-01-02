import type { Notebook, Page } from './model';

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('learning-os-notebooks', 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      db.createObjectStore('notebooks', { keyPath: 'id' }).createIndex('userId', 'userId');
      db.createObjectStore('pages', { keyPath: 'id' }).createIndex('notebookId', 'notebookId');
      db.createObjectStore('pins');
      db.createObjectStore('deletions', { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function tx<T>(stores: string[], mode: IDBTransactionMode, work: (t: IDBTransaction) => IDBRequest<T> | void): Promise<T> {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const t = db.transaction(stores, mode);
    const request = work(t);
    t.oncomplete = () => resolve(request?.result as T);
    t.onabort = () => reject(t.error);
  }).finally(() => db.close());
}

const now = () => new Date().toISOString();
const blankPage = (notebookId: string, position: number): Page => ({ id: crypto.randomUUID(), notebookId, position, elements: [], updatedAt: now() });

export async function listNotebooks(userId: number) {
  const all = await tx<Notebook[]>(['notebooks'], 'readonly', (t) => t.objectStore('notebooks').index('userId').getAll(userId));
  const pins = new Set(await tx<IDBValidKey[]>(['pins'], 'readonly', (t) => t.objectStore('pins').getAllKeys()));
  return all
    .map((n) => ({ ...n, pinned: pins.has(n.id) }))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt));
}

export async function createNotebook(userId: number, details: Pick<Notebook, 'title' | 'color' | 'paper' | 'tint'>) {
  const notebook: Notebook = { id: crypto.randomUUID(), userId, ...details, createdAt: now(), updatedAt: now() };
  await tx(['notebooks', 'pages'], 'readwrite', (t) => {
    t.objectStore('notebooks').put(notebook);
    t.objectStore('pages').put(blankPage(notebook.id, 0));
  });
  return notebook;
}

export const saveNotebook = ({ id, userId, title, color, paper, tint, createdAt }: Notebook) =>
  tx(['notebooks'], 'readwrite', (t) => t.objectStore('notebooks').put({ id, userId, title, color, paper, tint, createdAt, updatedAt: now() }));

export const setPinned = (id: string, pinned: boolean) =>
  tx(['pins'], 'readwrite', (t) => {
    const pins = t.objectStore('pins');
    if (pinned) pins.put(true, id);
    else pins.delete(id);
  });

export async function listPages(notebookId: string) {
  const pages = await tx<Page[]>(['pages'], 'readonly', (t) => t.objectStore('pages').index('notebookId').getAll(notebookId));
  return pages.sort((a, b) => a.position - b.position);
}

export async function addPage(notebookId: string, position: number) {
  const page = blankPage(notebookId, position);
  await tx(['pages'], 'readwrite', (t) => t.objectStore('pages').put(page));
  return page;
}

export const savePages = (pages: Page[]) =>
  tx(['pages'], 'readwrite', (t) => pages.forEach((p) => t.objectStore('pages').put(p)));

export function saveElements(pageId: string, elements: readonly unknown[]) {
  return tx(['pages', 'notebooks'], 'readwrite', (t) => {
    const pages = t.objectStore('pages');
    const request = pages.get(pageId);
    request.onsuccess = () => {
      const page = request.result as Page | undefined;
      if (!page) return;
      pages.put({ ...page, elements, updatedAt: now() });
      const notebooks = t.objectStore('notebooks');
      const parent = notebooks.get(page.notebookId);
      parent.onsuccess = () => parent.result && notebooks.put({ ...parent.result, updatedAt: now() });
    };
  });
}

export const removePage = (id: string) =>
  tx(['pages', 'deletions'], 'readwrite', (t) => {
    t.objectStore('pages').delete(id);
    t.objectStore('deletions').put({ id, kind: 'page' });
  });

export async function removeNotebook(id: string) {
  const pages = await listPages(id);
  await tx(['notebooks', 'pages', 'pins', 'deletions'], 'readwrite', (t) => {
    pages.forEach((p) => t.objectStore('pages').delete(p.id));
    t.objectStore('notebooks').delete(id);
    t.objectStore('pins').delete(id);
    t.objectStore('deletions').put({ id, kind: 'notebook' });
  });
}
