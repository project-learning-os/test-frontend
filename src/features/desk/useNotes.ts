import { useEffect, useState } from 'react';
import { loadNotes, saveNotes } from './storage';

export interface Note {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
}

export const NOTE_LIMIT = 20;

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
    add: (color: string) =>
      change((all) => {
        if (all.length >= NOTE_LIMIT) return all;
        const offset = (all.length % 6) * 24;
        return [...all, { id: crypto.randomUUID(), x: -360 + offset, y: 110 + offset, text: '', color }];
      }),
    edit: (id: string, patch: Partial<Note>) => change((all) => all.map((n) => (n.id === id ? { ...n, ...patch } : n))),
    remove: (id: string) => change((all) => all.filter((n) => n.id !== id)),
  };
}
