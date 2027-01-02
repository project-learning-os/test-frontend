import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { touches } from './ink';
import type { Point, Stroke } from './ink';
import { loadStrokes, saveStrokes } from './storage';

export type Tool = 'pen' | 'eraser';

export const ERASER_RADIUS = 10;
const HISTORY_LIMIT = 50;

function pointsFrom(event: PointerEvent<SVGSVGElement>): Point[] {
  const box = event.currentTarget.getBoundingClientRect();
  const native = event.nativeEvent;
  const coalesced = native.getCoalescedEvents?.() ?? [];
  // x is measured from the centre so ink stays aligned when the window width changes.
  return (coalesced.length ? coalesced : [native]).map((e) => [
    e.clientX - box.left - box.width / 2,
    e.clientY - box.top,
    e.pressure,
  ]);
}

export function useInk(userId: number, tool: Tool, size: number, color: string) {
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [live, setLive] = useState<Stroke | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const saved = useRef<Stroke[]>([]);
  const current = useRef<Stroke[]>([]);
  const drawing = useRef<Stroke | null>(null);
  const pointer = useRef<number | null>(null);
  const last = useRef<Point | null>(null);
  const history = useRef<Stroke[][]>([]);
  const before = useRef<Stroke[]>([]);
  const [canUndo, setCanUndo] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadStrokes(userId)
      .then((loaded) => {
        if (cancelled) return;
        saved.current = current.current = loaded;
        setStrokes(loaded);
        setStatus('ready');
      })
      .catch(() => !cancelled && setStatus('error'));
    return () => {
      cancelled = true;
    };
  }, [userId]);

  function update(next: Stroke[]) {
    current.current = next;
    setStrokes(next);
  }

  function persist() {
    // After a failed load, never save: it would overwrite the stored desk.
    if (status !== 'ready' || current.current === saved.current) return;
    saved.current = current.current;
    saveStrokes(userId, current.current).catch(() => setStatus('error'));
  }

  function undo() {
    if (pointer.current !== null) return;
    const previous = history.current.pop();
    if (!previous) return;
    update(previous);
    setCanUndo(history.current.length > 0);
    persist();
  }

  const onUndoKey = useEffectEvent((event: KeyboardEvent) => {
    const typing = event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement;
    if (typing || event.shiftKey || !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'z') return;
    event.preventDefault();
    undo();
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onUndoKey(event);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  function erase(point: Point) {
    const [fx, fy] = last.current ?? point;
    const steps = Math.max(1, Math.ceil(Math.hypot(point[0] - fx, point[1] - fy) / ERASER_RADIUS));
    const path: Point[] = Array.from({ length: steps }, (_, i) => {
      const t = (i + 1) / steps;
      return [fx + (point[0] - fx) * t, fy + (point[1] - fy) * t, 0];
    });
    const next = current.current.filter((stroke) => !path.some((p) => touches(stroke, p, ERASER_RADIUS)));
    if (next.length !== current.current.length) update(next);
    last.current = point;
  }

  function apply(points: Point[]) {
    if (tool === 'eraser') {
      points.forEach(erase);
    } else if (drawing.current) {
      drawing.current = { ...drawing.current, points: [...drawing.current.points, ...points] };
      setLive(drawing.current);
    }
  }

  function onPointerDown(event: PointerEvent<SVGSVGElement>) {
    if (status === 'loading' || pointer.current !== null || event.button !== 0) return;
    pointer.current = event.pointerId;
    last.current = null;
    before.current = current.current;
    event.currentTarget.setPointerCapture(event.pointerId);
    if (tool === 'pen') {
      drawing.current = { id: crypto.randomUUID(), points: [], size, color, simulatePressure: event.pointerType !== 'pen' };
    }
    apply(pointsFrom(event));
  }

  function onPointerMove(event: PointerEvent<SVGSVGElement>) {
    if (event.pointerId === pointer.current) apply(pointsFrom(event));
  }

  function onPointerEnd(event: PointerEvent<SVGSVGElement>) {
    if (event.pointerId !== pointer.current) return;
    pointer.current = null;
    if (drawing.current) update([...current.current, drawing.current]);
    drawing.current = null;
    setLive(null);

    if (current.current === before.current) return;
    history.current = [...history.current, before.current].slice(-HISTORY_LIMIT);
    setCanUndo(true);
    persist();
  }

  return {
    strokes,
    live,
    status,
    undo,
    canUndo,
    handlers: { onPointerDown, onPointerMove, onPointerUp: onPointerEnd, onPointerCancel: onPointerEnd },
  };
}
