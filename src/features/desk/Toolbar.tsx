import { IconArrowBackUp, IconEraser, IconNote, IconPalette, IconPencil } from '@tabler/icons-react';
import { DockItem } from './DockItem';
import type { Tool } from './useInk';

const INK = ['currentColor', '#d9485f', '#e8890c', '#2f9e44', '#1971c2', '#7048e8'];
const PAPER = ['#fae7a6', '#ffd6d6', '#d3f0d0', '#d6e9fb'];
const SIZES = [3, 6, 10, 16];

const dot = 'grid size-7 shrink-0 place-items-center rounded-full transition-transform duration-150 hover:scale-125';

interface Props {
  tool: Tool;
  size: number;
  color: string;
  notesFull: boolean;
  canUndo: boolean;
  onUndo: () => void;
  onTool: (tool: Tool) => void;
  onSize: (size: number) => void;
  onColor: (color: string) => void;
  onNote: (paper: string) => void;
}

export function Toolbar({ tool, size, color, notesFull, canUndo, onUndo, onTool, onSize, onColor, onNote }: Props) {
  const pick = (next: string) => {
    onColor(next);
    onTool('pen');
  };

  return (
    <div role="group" aria-label="Desk tools" className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1 rounded-full border bg-card p-1 shadow-md">
      <DockItem
        label="Colour"
        icon={<IconPalette style={{ color }} />}
        options={[
          ...INK.map((c) => (
            <button key={c} aria-label={c === 'currentColor' ? 'Ink' : c} aria-pressed={color === c} className={dot} onClick={() => pick(c)}>
              <span className={`size-5 rounded-full ${color === c ? 'ring-2 ring-ring ring-offset-1' : ''}`} style={{ background: c }} />
            </button>
          )),
          <input key="mix" type="color" aria-label="Mix a colour" className="size-7 shrink-0 cursor-pointer bg-transparent" onChange={(e) => pick(e.target.value)} />,
        ]}
      />
      <DockItem
        label={notesFull ? 'Note limit reached' : 'Sticky note'}
        icon={<IconNote />}
        options={PAPER.map((paper) => (
          <button key={paper} aria-label={`Add note ${paper}`} disabled={notesFull} className={`${dot} disabled:opacity-40`} onClick={() => onNote(paper)}>
            <span className="size-5 rounded-sm border" style={{ background: paper }} />
          </button>
        ))}
      />
      <DockItem
        label="Pen"
        icon={<IconPencil />}
        active={tool === 'pen'}
        onClick={() => onTool('pen')}
        options={SIZES.map((s) => (
          <button
            key={s}
            aria-label={`Size ${s}`}
            aria-pressed={size === s}
            className={`${dot} ${size === s ? 'bg-accent' : ''}`}
            onClick={() => {
              onSize(s);
              onTool('pen');
            }}
          >
            <span className="rounded-full bg-foreground" style={{ width: s, height: s }} />
          </button>
        ))}
      />
      <DockItem label="Eraser" icon={<IconEraser />} active={tool === 'eraser'} onClick={() => onTool('eraser')}
        options={[
          <button key="undo" aria-label="Undo" title="Undo (Ctrl+Z)" disabled={!canUndo} className={`${dot} disabled:opacity-40`} onClick={onUndo}>
            <IconArrowBackUp size={18} />
          </button>,
        ]}
      />
    </div>
  );
}
