import { useState } from 'react';
import type { PointerEvent } from 'react';
import { IconX } from '@tabler/icons-react';
import type { Note } from './noteList';

interface Props {
  note: Note;
  onEdit: (id: string, patch: Partial<Note>) => void;
  onRemove: (id: string) => void;
}

export function StickyNote({ note, onEdit, onRemove }: Props) {
  const [drag, setDrag] = useState<{ startX: number; startY: number; dx: number; dy: number } | null>(null);

  function move(event: PointerEvent) {
    if (drag) setDrag({ ...drag, dx: event.clientX - drag.startX, dy: event.clientY - drag.startY });
  }

  function drop() {
    if (drag) onEdit(note.id, { x: note.x + drag.dx, y: Math.max(112, note.y + drag.dy) });
    setDrag(null);
  }

  return (
    <div
      className="absolute flex w-44 flex-col rounded-sm shadow-md"
      style={{ left: `calc(50% + ${note.x + (drag?.dx ?? 0)}px)`, top: note.y + (drag?.dy ?? 0), background: note.color }}
    >
      <div
        className="flex h-6 cursor-grab touch-none justify-end active:cursor-grabbing"
        onPointerDown={(e) => {
          if (e.target !== e.currentTarget) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          setDrag({ startX: e.clientX, startY: e.clientY, dx: 0, dy: 0 });
        }}
        onPointerMove={move}
        onPointerUp={drop}
        onPointerCancel={drop}
      >
        <button aria-label="Delete note" className="px-1 text-neutral-600" onClick={() => onRemove(note.id)}>
          <IconX size={14} />
        </button>
      </div>
      <textarea
        aria-label="Note text"
        maxLength={280}
        value={note.text}
        onChange={(e) => onEdit(note.id, { text: e.target.value })}
        className="h-32 resize-none bg-transparent px-3 pb-3 font-[Excalifont,cursive] text-neutral-900 outline-none"
      />
    </div>
  );
}
