import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { IconArrowBackUp, IconArrowForwardUp, IconArrowRight, IconCircle, IconDiamond, IconEraser, IconFrame, IconHandStop, IconKeyboard, IconLine, IconPencil, IconPointer, IconPointerBolt, IconSquare, IconTypography } from '@tabler/icons-react';
import { Dialog } from 'radix-ui';

const TOOLS = [
  ['selection', 'Select', IconPointer, 'V'], ['hand', 'Hand', IconHandStop, 'H'], ['freedraw', 'Pen', IconPencil, 'P'], ['eraser', 'Eraser', IconEraser, 'E'],
  ['rectangle', 'Rectangle', IconSquare, 'R'], ['ellipse', 'Ellipse', IconCircle, 'O'], ['diamond', 'Diamond', IconDiamond, 'D'],
  ['arrow', 'Arrow', IconArrowRight, 'A'], ['line', 'Line', IconLine, 'L'], ['text', 'Text', IconTypography, 'T'],
  ['frame', 'Frame', IconFrame, 'F'], ['laser', 'Laser pointer', IconPointerBolt, 'K'],
] as const;
// Tools with nothing to set.
const PLAIN: string[] = ['hand', 'eraser', 'laser', 'frame'];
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

export const railButton = 'press relative grid size-10 shrink-0 place-items-center rounded-full disabled:opacity-30';
const chip = 'press rounded-full px-2.5 py-1 text-xs aria-pressed:bg-primary aria-pressed:text-primary-foreground';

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
  const [menu, setMenu] = useState<ToolType | null>(null);
  const [bubble, setBubble] = useState<{ x: number; y: number } | null>(null);
  const [place, setPlace] = useState({ left: 0, scale: 1 });
  const panel = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const timer = useRef<number>(undefined);
  const find = (id: string) => dock.current?.querySelector<HTMLElement>(`[data-tool="${id}"]`);

  useLayoutEffect(() => {
    const measure = () => {
      const button = find(tool);
      if (button) setBubble({ x: button.offsetLeft, y: button.offsetTop });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [tool]);

  useEffect(() => {
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !dock.current?.contains(e.target as Node)) setMenu(null);
    };
    document.addEventListener('pointerdown', close, true);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close, true);
      document.removeEventListener('keydown', close);
    };
  }, []);

  function show(id: ToolType) {
    clearTimeout(timer.current);
    if (PLAIN.includes(id)) return setMenu(null);
    setMenu(id);
  }

  const kinds: string[] = menu === 'selection' ? selected : menu ? [menu] : [];
  // Menus with many settings use two columns.
  const wide = CHOICES.filter(([, , , types]) => kinds.some((k) => types.includes(k))).length > 2;

  // Centre the menu on its tool, keep it on screen, and shrink it if the window is too short.
  useLayoutEffect(() => {
    const measure = () => {
      const button = menu && find(menu);
      if (!button || !panel.current) return;
      const box = dock.current!.getBoundingClientRect();
      const width = panel.current.offsetWidth;
      const centre = box.left + button.offsetLeft + button.offsetWidth / 2;
      const left = Math.max(8, Math.min(centre - width / 2, window.innerWidth - width - 8)) - box.left;
      setPlace({ left, scale: Math.min(1, (box.top - 16) / panel.current.offsetHeight) });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [menu, selected.join()]);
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
      <div
        ref={dock}
        role="toolbar"
        aria-label="Tools"
        className="glass absolute bottom-4 left-1/2 z-20 flex w-max max-w-[calc(100%-1rem)] -translate-x-1/2 flex-wrap justify-center rounded-[1.75rem] p-1.5"
        onPointerEnter={() => clearTimeout(timer.current)}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') timer.current = window.setTimeout(() => setMenu(null), 300);
        }}
      >
        {/* Drawn once measured, so it does not slide in from the corner on every page. */}
        {bubble && <span aria-hidden className="thumb absolute top-0 left-0 size-10 rounded-full bg-primary" style={{ translate: `${bubble.x}px ${bubble.y}px` }} />}
        {TOOLS.map(([id, label, Icon, key]) => (
          <button key={id} data-tool={id} aria-label={label} title={PLAIN.includes(id) ? `${label} (${key})` : undefined} aria-pressed={tool === id} className={`${railButton} ${tool === id ? 'text-primary-foreground' : ''}`} onPointerEnter={(e) => e.pointerType === 'mouse' && show(id)} onClick={() => { onTool(id); show(id); }}>
            <Icon size={19} stroke={1.7} />
          </button>
        ))}
        <span aria-hidden className="mx-1 h-6 w-px self-center bg-foreground/15" />
        <button aria-label="Undo" title="Undo" className={railButton} onPointerEnter={() => setMenu(null)} onClick={() => onKeys(['z', 'KeyZ', true])}><IconArrowBackUp size={19} stroke={1.7} /></button>
        <button aria-label="Redo" title="Redo" className={railButton} onClick={() => onKeys(['z', 'KeyZ', true, true])}><IconArrowForwardUp size={19} stroke={1.7} /></button>
        <button aria-label="Shortcuts" title="Shortcuts (?)" className={railButton} onClick={() => onHelp(true)}><IconKeyboard size={19} stroke={1.7} /></button>
        <div inert={!menu} data-open={menu ? true : undefined} className={`pop slide absolute bottom-full left-0 pb-2 ${wide ? 'w-[min(32rem,calc(100vw-1rem))]' : 'w-64'}`} style={{ translate: `${place.left}px` }}>
          <div role="group" aria-label="Style options" ref={panel} className={`glass grid origin-bottom gap-x-4 gap-y-2.5 rounded-3xl p-3 ${wide ? 'sm:grid-cols-2' : ''}`} style={{ scale: `${place.scale}` }}>
            <p className="col-span-full text-sm font-medium">{TOOLS.find(([id]) => id === menu)?.[1]}</p>
            {menu === 'selection' && !selected.length ? (
              <p className="text-xs text-muted-foreground">Select something on the page to change it.</p>
            ) : (
              <>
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
          {menu === 'selection' && (
            <div className="col-span-full flex flex-wrap gap-1">
              {ACTIONS.map(([name, keys]) => <button key={name} className={chip} onClick={() => onKeys(keys)}>{name}</button>)}
            </div>
          )}
              </>
            )}
          </div>
        </div>
      </div>
      <Dialog.Root open={help} onOpenChange={onHelp}>
        <Dialog.Portal>
          <Dialog.Overlay className="shade fixed inset-0 z-30 bg-foreground/20" />
          <Dialog.Content aria-describedby={undefined} className="modal glass fixed top-1/2 left-1/2 z-30 max-h-[85svh] w-[min(22rem,92vw)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl p-5 text-sm">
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
