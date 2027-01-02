import { useEffect, useMemo, useRef, useState } from 'react';
import { CaptureUpdateAction, Excalidraw, getSceneVersion, newElementWith, restoreElements } from '@excalidraw/excalidraw';
import type { AppState, ExcalidrawImperativeAPI, NormalizedZoomValue } from '@excalidraw/excalidraw/types';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import '@excalidraw/excalidraw/index.css';
import './editor.css';
import { fitPage } from './model';
import type { Page } from './model';
import { saveElements } from './store';
import { paperStyle } from './paper';
import type { Paper } from './paper';
import { ToolRails } from './ToolRails';
import type { Keys, Style, ToolType } from './ToolRails';

const SAVE_DELAY_MS = 800;

export function PageEditor({ page, paper, tint, onSaveState }: { page: Page; paper?: Paper; tint?: string; onSaveState: (state: string) => void }) {
  const frame = useRef<HTMLDivElement>(null);
  const api = useRef<ExcalidrawImperativeAPI | null>(null);
  const [fit, setFit] = useState<ReturnType<typeof fitPage> | null>(null);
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
    const observer = new ResizeObserver(([entry]) => setFit(fitPage(entry.contentRect.width, entry.contentRect.height)));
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

  const view = (zoom: number) => ({ scrollX: 0, scrollY: 0, zoom: { value: zoom as NormalizedZoomValue } });

  function lockView() {
    const current = api.current?.getAppState();
    if (!current || !fit) return;
    if (Math.abs(current.scrollX) < 0.5 && Math.abs(current.scrollY) < 0.5 && Math.abs(current.zoom.value - fit.zoom) < 0.001) return;
    api.current!.updateScene({ appState: view(fit.zoom), captureUpdate: CaptureUpdateAction.NEVER });
  }

  useEffect(lockView, [fit]);

  function onChange(elements: readonly ExcalidrawElement[], state: AppState) {
    const chosen = elements.filter((e) => state.selectedElementIds[e.id]);
    const keys = ['strokeColor', 'backgroundColor', 'fillStyle', 'strokeWidth', 'strokeStyle', 'roughness', 'roundness', 'opacity', 'fontFamily', 'fontSize', 'textAlign', 'startArrowhead', 'endArrowhead'];
    const values = Object.fromEntries(keys.map((key) => [key, (state as unknown as Style)[currentKey(key)]])) as Style;
    const now = { tool: state.activeTool.type, selected: chosen.map((e) => e.type), values };
    if (JSON.stringify(now) !== JSON.stringify(ui)) setUi(now);
    lockView();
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
    <div ref={frame} className="flex min-h-0 min-w-0 flex-1 self-stretch items-center justify-center overflow-hidden">
      {fit && (
        <div
          className="notebook-page relative shrink-0 rounded-md shadow-lg"
          style={{ width: fit.width, height: fit.height, ...paperStyle(paper, tint, fit.zoom) }}
          onWheelCapture={(e) => e.stopPropagation()}
          onKeyDownCapture={(e) => {
            // "?" would open Excalidraw's help, which links to its own sites.
            if (e.key !== '?' || (e.target as HTMLElement).tagName === 'TEXTAREA') return;
            e.stopPropagation();
            setHelp(true);
          }}
          onDropCapture={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          <div aria-hidden className="absolute inset-y-4 left-1/2 w-px bg-slate-300" />
          <Excalidraw
            excalidrawAPI={(value) => (api.current = value)}
            initialData={{ elements: initial, appState: { viewBackgroundColor: 'transparent', activeTool: { type: 'freedraw', locked: true, customType: null, lastActiveTool: null }, currentItemStrokeWidth: 2, ...view(fit.zoom) } }}
            onChange={onChange}
            onScrollChange={lockView}
            onPaste={(data) => !data.files}
            UIOptions={{ tools: { image: false }, canvasActions: { loadScene: false, export: false, saveToActiveFile: false, saveAsImage: false, changeViewBackgroundColor: false, toggleTheme: false } }}
          />
        </div>
      )}
    </div>
    <ToolRails {...ui} onTool={setTool} onStyle={setStyle} onKeys={press} help={help} onHelp={setHelp} />
    </>
  );
}
