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

  function drop(e: PointerEvent) {
    const el = e.currentTarget.parentElement!;
    // offsetLeft is where the note is really drawn, including the on-screen clamp.
    if (drag) onEdit(note.id, { x: el.offsetLeft + drag.dx - el.offsetParent!.clientWidth / 2, y: Math.max(112, el.offsetTop + drag.dy) });
    setDrag(null);
  }

  return (
    <div
      data-drag={drag ? true : undefined}
      className="note group absolute flex w-44 flex-col rounded-md"
      style={{
        left: `clamp(8px, calc(50% + ${note.x}px), calc(100% - 184px))`,
        top: `clamp(112px, ${note.y}px, calc(100% - 260px))`,
        translate: drag ? `${drag.dx}px ${drag.dy}px` : undefined,
        background: `linear-gradient(165deg, #ffffff66, transparent 45%), ${note.color}`,
      }}
    >
      <div
        className="flex h-7 cursor-grab touch-none justify-end active:cursor-grabbing"
        onPointerDown={(e) => {
          if (e.target !== e.currentTarget) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          setDrag({ startX: e.clientX, startY: e.clientY, dx: 0, dy: 0 });
        }}
        onPointerMove={move}
        onPointerUp={drop}
        onPointerCancel={drop}
      >
        <button aria-label="Delete note" className="press m-0.5 grid size-6 place-items-center rounded-full bg-black/10 text-neutral-700 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100" onClick={() => onRemove(note.id)}>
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
