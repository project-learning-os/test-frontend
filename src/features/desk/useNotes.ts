import { useEffect, useState } from 'react';
import { addNote, NOTE_LIMIT } from './noteList';
import type { Note } from './noteList';
import { loadNotes, saveNotes } from './storage';

export function useNotes(userId: number) {
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    loadNotes(userId).then(setNotes).catch(() => setFailed(true));
  }, [userId]);

  useEffect(() => {
    if (notes) saveNotes(userId, notes).catch(() => setFailed(true));
  }, [userId, notes]);

  const change = (update: (all: Note[]) => Note[]) => setNotes((all) => all && update(all));

  return {
    notes: notes ?? [],
    failed,
    full: (notes?.length ?? 0) >= NOTE_LIMIT,
    add: (color: string) => change((all) => addNote(all, color)),
    edit: (id: string, patch: Partial<Note>) => change((all) => all.map((n) => (n.id === id ? { ...n, ...patch } : n))),
    remove: (id: string) => change((all) => all.filter((n) => n.id !== id)),
  };
}
