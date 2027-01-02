import { useState } from 'react';
import type { CSSProperties } from 'react';
import { IconAdjustmentsHorizontal, IconArrowBackUp, IconArrowForwardUp, IconArrowRight, IconCircle, IconDiamond, IconEraser, IconFrame, IconKeyboard, IconLine, IconPencil, IconPointer, IconPointerBolt, IconSquare, IconTypography } from '@tabler/icons-react';
import { Dialog } from 'radix-ui';

const TOOLS = [
  ['selection', 'Select', IconPointer, 'V'], ['freedraw', 'Pen', IconPencil, 'P'], ['eraser', 'Eraser', IconEraser, 'E'],
  ['rectangle', 'Rectangle', IconSquare, 'R'], ['ellipse', 'Ellipse', IconCircle, 'O'], ['diamond', 'Diamond', IconDiamond, 'D'],
  ['arrow', 'Arrow', IconArrowRight, 'A'], ['line', 'Line', IconLine, 'L'], ['text', 'Text', IconTypography, 'T'],
  ['frame', 'Frame', IconFrame, 'F'], ['laser', 'Laser pointer', IconPointerBolt, 'K'],
] as const;
export type ToolType = (typeof TOOLS)[number][0];
export type Style = Record<string, string | number | null>;
/** [key, code, ctrl or cmd, shift] of an Excalidraw shortcut. */
export type Keys = [string, string, boolean?, boolean?];

const INK = ['#1e1e1e', '#e03131', '#e8890c', '#2f9e44', '#1971c2', '#7048e8'];
const FILL = ['transparent', '#ffc9c9', '#ffec99', '#b2f2bb', '#a5d8ff', '#d0bfff'];
const CHOICES: [string, string, [string, string | number | null][], string[]][] = [
  ['Fill style', 'fillStyle', [['Lines', 'hachure'], ['Cross', 'cross-hatch'], ['Solid', 'solid']], ['rectangle', 'ellipse', 'diamond']],
  ['Width', 'strokeWidth', [['Thin', 1], ['Bold', 2], ['Heavy', 4]], ['freedraw', 'rectangle', 'ellipse', 'diamond', 'arrow', 'line']],
  ['Stroke', 'strokeStyle', [['Solid', 'solid'], ['Dashed', 'dashed'], ['Dotted', 'dotted']], ['rectangle', 'ellipse', 'diamond', 'arrow', 'line']],
  ['Roughness', 'roughness', [['Clean', 0], ['Sketch', 1], ['Rough', 2]], ['rectangle', 'ellipse', 'diamond', 'arrow', 'line']],
  ['Corners', 'roundness', [['Sharp', 'sharp'], ['Round', 'round']], ['rectangle', 'diamond', 'line', 'arrow']],
  ['Font', 'fontFamily', [['Hand', 5], ['Normal', 6], ['Code', 8]], ['text']],
  ['Size', 'fontSize', [['S', 16], ['M', 20], ['L', 28], ['XL', 36]], ['text']],
  ['Align', 'textAlign', [['Left', 'left'], ['Center', 'center'], ['Right', 'right']], ['text']],
  ['Start', 'startArrowhead', [['None', null], ['Arrow', 'arrow'], ['Dot', 'dot']], ['arrow']],
  ['End', 'endArrowhead', [['None', null], ['Arrow', 'arrow'], ['Dot', 'dot']], ['arrow']],
];
const ACTIONS: [string, Keys][] = [
  ['Duplicate', ['d', 'KeyD', true]], ['Delete', ['Delete', 'Delete']],
  ['To front', [']', 'BracketRight', true, true]], ['To back', ['[', 'BracketLeft', true, true]],
  ['Group', ['g', 'KeyG', true]], ['Ungroup', ['g', 'KeyG', true, true]],
  ['Align left', ['ArrowLeft', 'ArrowLeft', true, true]], ['Align right', ['ArrowRight', 'ArrowRight', true, true]],
  ['Align top', ['ArrowUp', 'ArrowUp', true, true]], ['Align bottom', ['ArrowDown', 'ArrowDown', true, true]],
];

export const rail = 'glass shrink-0 self-center overflow-auto rounded-3xl p-1 max-h-full';
export const railButton = 'press relative grid size-9 shrink-0 place-items-center rounded-full disabled:opacity-30';
const chip = 'press rounded-full px-2.5 py-1 text-xs hover:bg-accent aria-pressed:bg-primary aria-pressed:text-primary-foreground';

interface Props {
  tool: string;
  /** Element types of the current selection. */
  selected: string[];
  values: Style;
  onTool: (tool: ToolType) => void;
  onStyle: (style: Style) => void;
  onKeys: (keys: Keys) => void;
  help: boolean;
  onHelp: (open: boolean) => void;
}

export function ToolRails({ tool, selected, values, onTool, onStyle, onKeys, help, onHelp }: Props) {
  const [open, setOpen] = useState(false);
  const kinds = selected.length ? selected : [tool];
  const at = TOOLS.findIndex(([id]) => id === tool);
  const swatches = (label: string, key: string, colors: string[]) => (
    <fieldset>
      <legend className="mb-1 text-xs text-muted-foreground">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {colors.map((c) => (
          <button key={c} aria-label={`${label} ${c}`} aria-pressed={values[key] === c} className="press size-6 rounded-full border border-foreground/15 aria-pressed:ring-2 aria-pressed:ring-ring aria-pressed:ring-offset-1" style={{ background: c }} onClick={() => onStyle({ [key]: c })} />
        ))}
        <label className="size-6 cursor-pointer rounded-full bg-[conic-gradient(#f55,#fc3,#4c6,#3af,#a5f,#f55)] focus-within:ring-2 focus-within:ring-ring">
          <input type="color" aria-label={`Custom ${label.toLowerCase()}`} className="sr-only" onChange={(e) => onStyle({ [key]: e.target.value })} />
        </label>
      </div>
    </fieldset>
  );

  return (
    <>
      {open && (
        <div role="group" aria-label="Style options" className="glass drop absolute top-1/2 right-26 z-20 flex max-h-[95svh] w-60 -translate-y-1/2 flex-col gap-3 overflow-y-auto rounded-3xl p-3 portrait:inset-x-2 portrait:top-auto portrait:bottom-24 portrait:max-h-[45svh] portrait:w-auto portrait:translate-y-0">
          {swatches('Colour', 'strokeColor', INK)}
          {kinds.some((k) => ['rectangle', 'ellipse', 'diamond', 'line'].includes(k)) && swatches('Background', 'backgroundColor', FILL)}
          {CHOICES.filter(([, , , types]) => kinds.some((k) => types.includes(k))).map(([label, key, options]) => (
            <fieldset key={key}>
              <legend className="mb-1 text-xs text-muted-foreground">{label}</legend>
              <div className="flex flex-wrap gap-1">
                {options.map(([name, value]) => <button key={name} className={chip} aria-pressed={values[key] === value} onClick={() => onStyle({ [key]: value })}>{name}</button>)}
              </div>
            </fieldset>
          ))}
          <label className="text-xs text-muted-foreground">
            Opacity
            <input type="range" min={10} max={100} step={10} value={Number(values.opacity)} className="w-full accent-primary" onChange={(e) => onStyle({ opacity: Number(e.target.value) })} />
          </label>
          {selected.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {ACTIONS.map(([name, keys]) => <button key={name} className={chip} onClick={() => onKeys(keys)}>{name}</button>)}
            </div>
          )}
        </div>
      )}
      <div role="toolbar" aria-label="Tools" className={rail}>
        <div className="relative grid grid-cols-2 portrait:grid-cols-8">
          {at >= 0 && (
            <span aria-hidden className="thumb absolute top-0 left-0 size-9 translate-x-(--x) translate-y-(--y) rounded-full bg-primary portrait:translate-x-(--px) portrait:translate-y-(--py)" style={{ '--x': `${(at % 2) * 36}px`, '--y': `${Math.floor(at / 2) * 36}px`, '--px': `${(at % 8) * 36}px`, '--py': `${Math.floor(at / 8) * 36}px` } as CSSProperties} />
          )}
          {TOOLS.map(([id, label, Icon, key]) => (
            <button key={id} aria-label={label} title={`${label} (${key})`} aria-pressed={tool === id} className={`${railButton} ${tool === id ? 'text-primary-foreground' : ''}`} onClick={() => onTool(id)}>
              <Icon size={18} stroke={1.7} />
            </button>
          ))}
          <button aria-label="Style options" title="Style options" aria-expanded={open} className={`${railButton} aria-expanded:bg-accent`} onClick={() => setOpen(!open)}><IconAdjustmentsHorizontal size={18} stroke={1.7} /></button>
          <button aria-label="Undo" title="Undo" className={railButton} onClick={() => onKeys(['z', 'KeyZ', true])}><IconArrowBackUp size={18} stroke={1.7} /></button>
          <button aria-label="Redo" title="Redo" className={railButton} onClick={() => onKeys(['z', 'KeyZ', true, true])}><IconArrowForwardUp size={18} stroke={1.7} /></button>
          <button aria-label="Shortcuts" title="Shortcuts (?)" className={railButton} onClick={() => onHelp(true)}><IconKeyboard size={18} stroke={1.7} /></button>
        </div>
      </div>
      <Dialog.Root open={help} onOpenChange={onHelp}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-30 bg-foreground/20" />
          <Dialog.Content aria-describedby={undefined} className="glass fixed top-1/2 left-1/2 z-30 max-h-[85svh] w-[min(22rem,92vw)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl p-5 text-sm">
            <Dialog.Title className="mb-3 font-heading font-semibold">Keyboard shortcuts</Dialog.Title>
            {[...TOOLS.map(([, label, , key]) => [label, key]), ['Undo', 'Ctrl/⌘ Z'], ['Redo', 'Ctrl/⌘ Shift Z'], ['Duplicate', 'Ctrl/⌘ D'], ['Copy, paste', 'Ctrl/⌘ C, V'], ['Select all', 'Ctrl/⌘ A'], ['Group', 'Ctrl/⌘ G'], ['Delete', 'Delete']].map(([label, key]) => (
              <p key={label} className="flex justify-between py-1">{label}<kbd className="text-muted-foreground">{key}</kbd></p>
            ))}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
