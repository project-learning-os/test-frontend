import { useEffect, useMemo, useRef, useState } from 'react';
import { CaptureUpdateAction, Excalidraw, getSceneVersion, newElementWith, restoreElements } from '@excalidraw/excalidraw';
import type { AppState, ExcalidrawImperativeAPI, NormalizedZoomValue } from '@excalidraw/excalidraw/types';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import '@excalidraw/excalidraw/index.css';
import './editor.css';
import { IconMinus, IconPlus } from '@tabler/icons-react';
import { fitPage, PAGE } from './model';
import type { Page } from './model';
import { saveElements } from './store';
import { paperStyle } from './paper';
import type { Paper } from './paper';
import { ToolRails } from './ToolRails';
import type { Keys, Style, ToolType } from './ToolRails';

const SAVE_DELAY_MS = 800;

export function PageEditor({ page, paper, tint, onSaveState, onReady }: { onReady: () => void; page: Page; paper?: Paper; tint?: string; onSaveState: (state: string) => void }) {
  const frame = useRef<HTMLDivElement>(null);
  const api = useRef<ExcalidrawImperativeAPI | null>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [view, setView] = useState({ scrollX: 0, scrollY: 0, zoom: 1 });
  // The zoom at which the whole page fits on screen: shown to the person as 100%.
  const fit = size ? fitPage(size.width - 40, size.height - 40).zoom : 1;
  const fitted = useRef(false);
  const [ready, setReady] = useState(false);
  const initial = useMemo(() => restoreElements(page.elements as ExcalidrawElement[], null), [page]);
  const version = useRef(getSceneVersion(initial));
  const pending = useRef<ExcalidrawElement[] | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const [ui, setUi] = useState<{ tool: string; selected: string[]; values: Style }>({ tool: 'freedraw', selected: [], values: { strokeColor: '#1e1e1e', strokeWidth: 2, opacity: 100 } });
  const [help, setHelp] = useState(false);

  function setTool(type: ToolType) {
    api.current?.setActiveTool({ type, locked: true });
  }

  const currentKey = (key: string) => `currentItem${key[0].toUpperCase()}${key.slice(1)}`;

  function setStyle(style: Style) {
    const editor = api.current;
    if (!editor) return;
    const { selectedElementIds } = editor.getAppState();
    const all = editor.getSceneElementsIncludingDeleted();
    const changed = all.map((e) => {
      if (!selectedElementIds[e.id]) return e;
      const round = 'roundness' in style && { roundness: style.roundness === 'round' ? { type: e.type === 'rectangle' ? 3 : 2 } : null };
      return newElementWith(e, { ...style, ...round } as object);
    });
    editor.updateScene({
      // Text has to be measured again after a font or size change.
      elements: 'fontSize' in style || 'fontFamily' in style ? restoreElements(changed, null, { refreshDimensions: true }) : changed,
      appState: Object.fromEntries(Object.entries(style).map(([key, value]) => [currentKey(key), value])) as unknown as AppState,
      captureUpdate: CaptureUpdateAction.IMMEDIATELY,
    });
  }

  // Excalidraw has no public API for these actions, so this sends its own shortcuts.
  function press([key, code, mod, shiftKey]: Keys) {
    const mac = /Mac|iP(hone|ad)/.test(navigator.userAgent);
    frame.current?.querySelector('.excalidraw')?.dispatchEvent(new KeyboardEvent('keydown', { key, code, ctrlKey: mod && !mac, metaKey: mod && mac, shiftKey, bubbles: true }));
  }

  function flush() {
    window.clearTimeout(timer.current);
    const elements = pending.current;
    if (!elements) return;
    pending.current = null;
    saveElements(page.id, elements)
      .then(() => onSaveState('Saved on this device'))
      .catch(() => {
        pending.current ??= elements;
        onSaveState('Could not save');
      });
  }

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', flush);
      flush();
    };
  }, []);

  const limit = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

  /** Moves or zooms the page, never letting it leave the screen. */
  function place(scrollX: number, scrollY: number, zoom: number) {
    const editor = api.current;
    if (!editor || !size) return;
    const z = limit(zoom, fit * 0.5, fit * 6);
    const next = {
      zoom: z,
      scrollX: limit(scrollX, 80 / z - PAGE.width, (size.width - 80) / z),
      scrollY: limit(scrollY, 80 / z - PAGE.height, (size.height - 80) / z),
    };
    const now = editor.getAppState();
    if (Math.abs(now.scrollX - next.scrollX) > 0.5 || Math.abs(now.scrollY - next.scrollY) > 0.5 || Math.abs(now.zoom.value - z) > 0.001) {
      editor.updateScene({ appState: { ...next, zoom: { value: z as NormalizedZoomValue } }, captureUpdate: CaptureUpdateAction.NEVER });
    }
    setView((old) => (old.zoom === next.zoom && old.scrollX === next.scrollX && old.scrollY === next.scrollY ? old : next));
  }

  function fitView() {
    if (size) place((size.width / fit - PAGE.width) / 2, (size.height / fit - PAGE.height) / 2, fit);
  }

  /** Zooms while the point (x, y) of the page area stays where it is. */
  function zoomBy(factor: number, x = (size?.width ?? 0) / 2, y = (size?.height ?? 0) / 2) {
    const now = api.current?.getAppState();
    if (!now) return;
    const from = now.zoom.value;
    const to = limit(from * factor, fit * 0.5, fit * 6);
    place(now.scrollX + x / to - x / from, now.scrollY + y / to - y / from, to);
  }

  function sync() {
    const now = api.current?.getAppState();
    if (now && fitted.current) place(now.scrollX, now.scrollY, now.zoom.value);
  }

  // Refit when the window changes size. The first fit waits for Excalidraw to be ready.
  useEffect(() => {
    if (!size) return;
    const timeout = window.setTimeout(() => {
      const first = !fitted.current;
      fitted.current = true;
      fitView();
      // Two frames, so the strokes are painted before the old page leaves.
      if (first) {
        requestAnimationFrame(() => requestAnimationFrame(() => {
          setReady(true);
          onReady();
        }));
      }
    }, fitted.current ? 0 : 100);
    return () => window.clearTimeout(timeout);
  }, [size]);

  // Browser zoom would scale the menus too, so zoom gestures anywhere here move only the page.
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      const onPage = (e.target as Element).closest('.excalidraw');
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const box = frame.current!.getBoundingClientRect();
        if (!onPage) zoomBy(Math.exp(-e.deltaY / 200), e.clientX - box.left, e.clientY - box.top);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || !['+', '=', '-', '0'].includes(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.key === '0') fitView();
      else zoomBy(e.key === '-' ? 1 / 1.2 : 1.2);
    };
    const block = (e: Event) => e.preventDefault();
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey, true);
    document.addEventListener('gesturestart', block);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey, true);
      document.removeEventListener('gesturestart', block);
    };
  }, [size]);

  function onChange(elements: readonly ExcalidrawElement[], state: AppState) {
    const chosen = elements.filter((e) => state.selectedElementIds[e.id]);
    const keys = ['strokeColor', 'backgroundColor', 'fillStyle', 'strokeWidth', 'strokeStyle', 'roughness', 'roundness', 'opacity', 'fontFamily', 'fontSize', 'textAlign', 'startArrowhead', 'endArrowhead'];
    const values = Object.fromEntries(keys.map((key) => [key, (state as unknown as Style)[currentKey(key)]])) as Style;
    const now = { tool: state.activeTool.type, selected: chosen.map((e) => e.type), values };
    if (JSON.stringify(now) !== JSON.stringify(ui)) setUi(now);
    sync();
    if (elements.some((e) => e.type === 'image' && !e.isDeleted)) {
      api.current?.updateScene({ elements: elements.filter((e) => e.type !== 'image') });
      return;
    }
    const next = getSceneVersion(elements);
    if (next === version.current) return;
    version.current = next;
    pending.current = elements.filter((e) => !e.isDeleted);
    onSaveState('Saving…');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(flush, SAVE_DELAY_MS);
  }

  return (
    <>
    <div ref={frame} data-page className="relative min-h-0 min-w-0 flex-1 touch-none overflow-hidden">
      {size && (
        <div className={ready ? undefined : 'opacity-0'}>
          <div aria-hidden className="absolute rounded-md shadow-lg" style={{ left: view.scrollX * view.zoom, top: view.scrollY * view.zoom, width: PAGE.width * view.zoom, height: PAGE.height * view.zoom, ...paperStyle(paper, tint, view.zoom) }}>
            <div className="absolute inset-y-4 left-1/2 w-px bg-slate-300" />
          </div>
          {/* Clipped to the page, so nothing can be drawn on the desk around it. */}
          <div
            className="notebook-page absolute inset-0"
            style={{ clipPath: `inset(${view.scrollY * view.zoom}px ${size.width - (view.scrollX + PAGE.width) * view.zoom}px ${size.height - (view.scrollY + PAGE.height) * view.zoom}px ${view.scrollX * view.zoom}px)` }}
            onDropCapture={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onKeyDownCapture={(e) => {
              // "?" would open Excalidraw's help, which links to its own sites.
              if (e.key !== '?' || (e.target as HTMLElement).tagName === 'TEXTAREA') return;
              e.stopPropagation();
              setHelp(true);
            }}
          >
            <Excalidraw
              excalidrawAPI={(value) => (api.current = value)}
              initialData={{ elements: initial, appState: { viewBackgroundColor: 'transparent', activeTool: { type: 'freedraw', locked: true, customType: null, lastActiveTool: null }, currentItemStrokeWidth: 2 } }}
              onChange={onChange}
              onScrollChange={sync}
              onPaste={(data) => !data.files}
              UIOptions={{ tools: { image: false }, canvasActions: { loadScene: false, export: false, saveToActiveFile: false, saveAsImage: false, changeViewBackgroundColor: false, toggleTheme: false } }}
            />
          </div>
          <div role="group" aria-label="Zoom" className="glass absolute top-2 right-3 flex items-center rounded-full p-0.5">
            <button aria-label="Zoom out" title="Zoom out" className="press grid size-8 place-items-center rounded-full" onClick={() => zoomBy(1 / 1.2)}><IconMinus size={15} /></button>
            <button title="Fit page" className="press h-8 w-14 rounded-full text-xs tabular-nums" onClick={fitView}>{Math.round((view.zoom / fit) * 100)}%</button>
            <button aria-label="Zoom in" title="Zoom in" className="press grid size-8 place-items-center rounded-full" onClick={() => zoomBy(1.2)}><IconPlus size={15} /></button>
          </div>
        </div>
      )}
    </div>
    <ToolRails {...ui} onTool={setTool} onStyle={setStyle} onKeys={press} help={help} onHelp={setHelp} />
    </>
  );
}
