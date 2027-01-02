import { describe, expect, it } from 'vitest';
import { greetingFor } from './greetingText';
import { touches } from './ink';
import type { Stroke } from './ink';
import { addNote, NOTE_LIMIT } from './noteList';
import type { Note } from './noteList';

const line: Stroke = { id: 'a', points: [[0, 0, 0.5], [100, 0, 0.5]], simulatePressure: true };

describe('eraser', () => {
  it('hits between two points of a stroke', () => {
    expect(touches(line, [50, 8, 0], 10)).toBe(true);
  });

  it('misses a distant stroke', () => {
    expect(touches(line, [50, 40, 0], 10)).toBe(false);
  });
});

describe('greeting', () => {
  const noon = new Date(2027, 2, 10, 13);

  it('follows the time of day', () => {
    expect(greetingFor('Sam', noon, noon.getTime())).toBe('Good afternoon, Sam');
  });

  it('puts New Year first', () => {
    expect(greetingFor('Sam', new Date(2027, 0, 1), null)).toBe('Happy New Year, Sam');
  });
});

describe('note limit', () => {
  it('stops adding at the limit', () => {
    let notes: Note[] = [];
    for (let i = 0; i <= NOTE_LIMIT; i++) notes = addNote(notes, 'yellow');
    expect(notes).toHaveLength(NOTE_LIMIT);
  });
});
