import { getStroke } from 'perfect-freehand';

export type Point = [x: number, y: number, pressure: number];

export interface Stroke {
  id: string;
  points: Point[];
  simulatePressure: boolean;
  size?: number;
  color?: string;
}

export const DEFAULT_SIZE = 6;

// Same settings as Excalidraw 0.18.1 freedraw.
const PEN = {
  thinning: 0.6,
  smoothing: 0.5,
  streamline: 0.5,
  easing: (t: number) => Math.sin((t * Math.PI) / 2),
};

export function toPath(stroke: Stroke, done: boolean): string {
  const { points, simulatePressure } = stroke;
  const outline = getStroke(points, { ...PEN, size: stroke.size ?? DEFAULT_SIZE, simulatePressure, last: done });
  if (!outline.length) return '';

  const curves = outline.map(([x, y], i) => {
    const [nx, ny] = outline[(i + 1) % outline.length];
    return `${x} ${y} ${(x + nx) / 2} ${(y + ny) / 2}`;
  });
  return `M ${outline[0][0]} ${outline[0][1]} Q ${curves.join(' ')} Z`;
}

export function touches(stroke: Stroke, [px, py]: Point, radius: number): boolean {
  const { points } = stroke;
  return points.some(([ax, ay], i) => {
    const [bx, by] = points[i + 1] ?? points[i];
    const dx = bx - ax;
    const dy = by - ay;
    const length = dx * dx + dy * dy;
    const t = length ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / length)) : 0;
    return Math.hypot(px - ax - t * dx, py - ay - t * dy) <= radius + (stroke.size ?? DEFAULT_SIZE) / 2;
  });
}
