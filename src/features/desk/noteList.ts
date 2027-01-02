export interface Note {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
}

export const NOTE_LIMIT = 20;

export function addNote(all: Note[], color: string): Note[] {
  if (all.length >= NOTE_LIMIT) return all;
  const offset = (all.length % 6) * 24;
  return [...all, { id: crypto.randomUUID(), x: -360 + offset, y: 130 + offset, text: '', color }];
}
