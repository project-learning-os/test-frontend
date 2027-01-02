import type { Stroke } from './ink';
import type { Note } from './noteList';

const DB_NAME = 'learning-os-desk';
const STORE = 'ink';

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const transaction = db.transaction(STORE, mode);
    const request = action(transaction.objectStore(STORE));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = () => reject(transaction.error);
  }).finally(() => db.close());
}

async function load<T>(key: IDBValidKey): Promise<T[]> {
  return (await run<T[] | undefined>('readonly', (store) => store.get(key))) ?? [];
}

async function save<T>(key: IDBValidKey, items: T[]): Promise<void> {
  await run('readwrite', (store) => store.put(items, key));
}

export const loadStrokes = (userId: number) => load<Stroke>(userId);
export const saveStrokes = (userId: number, strokes: Stroke[]) => save(userId, strokes);
export const loadNotes = (userId: number) => load<Note>(`notes:${userId}`);
export const saveNotes = (userId: number, notes: Note[]) => save(`notes:${userId}`, notes);
