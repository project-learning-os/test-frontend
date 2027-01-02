import { IconArrowBackUp, IconArrowForwardUp, IconArrowRight, IconCircle, IconDiamond, IconDroplet, IconEraser, IconLine, IconPencil, IconPointer, IconSquare, IconTypography } from '@tabler/icons-react';

export const TOOLS = [
  ['selection', 'Select', IconPointer],
  ['freedraw', 'Pen', IconPencil],
  ['eraser', 'Eraser', IconEraser],
  ['rectangle', 'Rectangle', IconSquare],
  ['ellipse', 'Ellipse', IconCircle],
  ['diamond', 'Diamond', IconDiamond],
  ['arrow', 'Arrow', IconArrowRight],
  ['line', 'Line', IconLine],
  ['text', 'Text', IconTypography],
] as const;

export type ToolType = (typeof TOOLS)[number][0];

export interface ItemStyle {
  strokeColor?: string;
  strokeWidth?: number;
  backgroundColor?: string;
}

const INK = ['#1e1e1e', '#e03131', '#e8890c', '#2f9e44', '#1971c2', '#7048e8'];

export const rail = 'glass flex shrink-0 flex-col items-center gap-0.5 self-center overflow-auto rounded-3xl p-1 max-h-full portrait:max-w-full portrait:flex-row';
export const railButton = 'press grid size-9 shrink-0 place-items-center rounded-full disabled:opacity-30 aria-pressed:bg-primary aria-pressed:text-primary-foreground';

interface Props {
  tool: string;
  color: string;
  width: number;
  filled: boolean;
  onTool: (tool: ToolType) => void;
  onStyle: (style: ItemStyle) => void;
  onHistory: (redo: boolean) => void;
}

export function ToolRails({ tool, color, width, filled, onTool, onStyle, onHistory }: Props) {
  return (
    <>
      <div role="group" aria-label="Tool properties" className={`${rail} ${tool === 'eraser' ? 'invisible' : ''}`}>
        {INK.map((c) => (
          <button key={c} aria-label={`Colour ${c}`} className={railButton} onClick={() => onStyle({ strokeColor: c, ...(filled && { backgroundColor: `${c}33` }) })}>
            <span className={`size-5 rounded-full ${color === c ? 'ring-2 ring-ring ring-offset-2' : ''}`} style={{ background: c }} />
          </button>
        ))}
        {[1, 2, 4].map((w) => (
          <button key={w} aria-label={`Width ${w}`} aria-pressed={width === w} className={railButton} onClick={() => onStyle({ strokeWidth: w })}>
            <span className="w-4 -rotate-30 rounded-full bg-current" style={{ height: w * 1.5 }} />
          </button>
        ))}
        <button aria-label="Fill shapes" title="Fill shapes" aria-pressed={filled} className={railButton} onClick={() => onStyle({ backgroundColor: filled ? 'transparent' : `${color}33` })}>
          <IconDroplet size={18} stroke={1.7} />
        </button>
      </div>
      <div role="group" aria-label="Tools" className={rail}>
        {TOOLS.map(([id, label, Icon]) => (
          <button key={id} aria-label={label} title={label} aria-pressed={tool === id} className={railButton} onClick={() => onTool(id)}>
            <Icon size={18} stroke={1.7} />
          </button>
        ))}
        <button aria-label="Undo" title="Undo" className={railButton} onClick={() => onHistory(false)}><IconArrowBackUp size={18} stroke={1.7} /></button>
        <button aria-label="Redo" title="Redo" className={railButton} onClick={() => onHistory(true)}><IconArrowForwardUp size={18} stroke={1.7} /></button>
      </div>
    </>
  );
}
