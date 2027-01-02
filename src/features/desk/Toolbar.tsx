import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { IconArrowBackUp, IconEraser, IconNote, IconPlus, IconPalette, IconPencil } from '@tabler/icons-react';
import { DockItem } from './DockItem';
import type { Tool } from './useInk';

const INK = ['currentColor', '#d9485f', '#e8890c', '#2f9e44', '#1971c2', '#7048e8'];
const PAPER = ['#fae7a6', '#ffd6d6', '#d3f0d0', '#d6e9fb'];
const SIZES = [3, 6, 10, 16];

const dot = 'press relative grid size-7 shrink-0 place-items-center rounded-full';
const X = { colour: 28, note: 76, pen: 129, eraser: 177 };
type Menu = keyof typeof X;
const icon = 'size-[22px]';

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

  const [menu, setMenu] = useState<Menu | null>(null);
  const [last, setLast] = useState<Menu>('pen');
  const [expanded, setExpanded] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef<number>(undefined);
  const open = (next: Menu) => {
    clearTimeout(timer.current);
    setMenu(next);
    setLast(next);
    setExpanded(true);
  };

  useEffect(() => {
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !root.current?.contains(e.target as Node)) {
        clearTimeout(timer.current);
        setMenu(null);
        setExpanded(false);
      }
    };
    const events = ['pointerdown', 'focusin', 'keydown'];
    events.forEach((name) => document.addEventListener(name, close));
    return () => events.forEach((name) => document.removeEventListener(name, close));
  }, []);

  const ring = (index: number) => (
    <span aria-hidden className="thumb pointer-events-none absolute top-0 left-0 size-7 rounded-full ring-2 ring-ring ring-inset" style={{ translate: `${index * 32}px` }} />
  );
  const inkIndex = INK.indexOf(color);

  const panels: Record<Menu, ReactNode> = {
    colour: (
      <>
        {ring(inkIndex < 0 ? INK.length : inkIndex)}
        {INK.map((c) => (
          <button key={c} aria-label={c === 'currentColor' ? 'Ink' : c} aria-pressed={color === c} className={dot} onClick={() => pick(c)}>
            <span className="size-5 rounded-full" style={{ background: c }} />
          </button>
        ))}
        <label className={`${dot} cursor-pointer`}>
          <span className="grid size-5 place-items-center rounded-full bg-[conic-gradient(#f55,#fc3,#4c6,#3af,#a5f,#f55)] text-white"><IconPlus size={12} stroke={3} /></span>
          <input type="color" aria-label="Mix a colour" className="sr-only" onChange={(e) => pick(e.target.value)} />
        </label>
      </>
    ),
    note: PAPER.map((paper) => (
      <button key={paper} aria-label={`Add note ${paper}`} title={notesFull ? 'Note limit reached' : 'Add note'} disabled={notesFull} className={`${dot} disabled:opacity-40`} onClick={() => onNote(paper)}>
        <span className="size-5 rounded-[3px] drop-shadow-sm [clip-path:polygon(0_0,100%_0,100%_68%,68%_100%,0_100%)]" style={{ background: `linear-gradient(315deg, #0000001f 22%, transparent 22%), ${paper}` }} />
      </button>
    )),
    pen: (
      <>
        {ring(SIZES.indexOf(size))}
        {SIZES.map((s) => (
          <button key={s} aria-label={`Size ${s}`} aria-pressed={size === s} className={dot} onClick={() => { onSize(s); onTool('pen'); }}>
            <span className="w-3.5 -rotate-30 rounded-full" style={{ height: s * 0.75, background: color }} />
          </button>
        ))}
      </>
    ),
    eraser: (
      <button aria-label="Undo" title="Undo (Ctrl+Z)" disabled={!canUndo} className={`${dot} disabled:opacity-40`} onClick={onUndo}>
        <IconArrowBackUp size={16} />
      </button>
    ),
  };
  const item = (id: Menu) => ({ open: menu === id, onOpen: () => open(id), shift: expanded ? undefined : 102.5 - X[id] });

  return (
    <div
      ref={root}
      role="group"
      aria-label="Desk tools"
      className="dock pointer-events-none absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-1 p-1.5"
      onPointerEnter={() => clearTimeout(timer.current)}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') timer.current = window.setTimeout(() => {
          setMenu(null);
          setExpanded(false);
        }, 500);
      }}
    >
      <span aria-hidden className="glass pointer-events-auto absolute inset-y-0 left-1/2 -translate-x-1/2 rounded-full" style={{ width: expanded ? 205 : 56 }} />
      <span aria-hidden className="absolute left-[107px] size-11 rounded-full bg-primary" style={{ translate: `${expanded ? (tool === 'eraser' ? 48 : 0) : -26.5}px` }} />
      <DockItem {...item('colour')} label="Colour" icon={<IconPalette className={icon} stroke={1.7} style={{ color }} />} />
      <DockItem {...item('note')} label="Sticky note" icon={<IconNote className={icon} stroke={1.7} />} />
      <span aria-hidden className="relative h-6 w-px bg-foreground/15" style={{ opacity: expanded ? 1 : 0 }} />
      <DockItem {...item('pen')} label="Pen" active={tool === 'pen'} onClick={() => onTool('pen')} icon={<IconPencil className={icon} stroke={1.7} />} />
      <DockItem {...item('eraser')} label="Eraser" active={tool === 'eraser'} onClick={() => onTool('eraser')} icon={<IconEraser className={icon} stroke={1.7} />} />
      {/* Shows the ink colour while the other tools are tucked away. */}
      <span aria-hidden className="absolute right-[calc(50%-22px)] bottom-2 size-2.5 rounded-full ring-2 ring-card" style={{ background: color, opacity: expanded ? 0 : 1 }} />
      {/* One panel for every tool, so two menus can never show together. */}
      <div
        inert={!menu}
        data-open={menu ? true : undefined}
        className="pop slide pointer-events-auto absolute bottom-full left-0 w-max translate-x-[calc(102px-50%)] pb-2 sm:translate-x-[calc(var(--x)-50%)]"
        style={{ '--x': `${X[last]}px` } as CSSProperties}
      >
        <div className="glass relative rounded-full p-1">
          <div className="relative flex gap-1">{panels[last]}</div>
        </div>
      </div>
    </div>
  );
}
