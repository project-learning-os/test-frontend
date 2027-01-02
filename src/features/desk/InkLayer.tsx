import { memo } from 'react';
import { toPath } from './ink';
import type { Stroke } from './ink';
import { ERASER_RADIUS, useInk } from './useInk';
import type { Tool } from './useInk';

const InkPath = memo(function InkPath({ stroke, done }: { stroke: Stroke; done: boolean }) {
  return <path d={toPath(stroke, done)} fill={stroke.color ?? 'currentColor'} />;
});

const size = ERASER_RADIUS * 2 + 2;
const eraserCursor = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${ERASER_RADIUS}" fill="white" stroke="black"/></svg>`,
)}") ${size / 2} ${size / 2}, cell`;

export function InkLayer({ userId, tool, size: penSize, color }: { userId: number; tool: Tool; size: number; color: string }) {
  const { strokes, live, status, handlers } = useInk(userId, tool, penSize, color);

  return (
    <>
      <svg
        aria-label="Desk drawing area"
        className="absolute inset-0 size-full touch-none text-primary select-none"
        style={{ cursor: tool === 'pen' ? 'crosshair' : eraserCursor }}
        {...handlers}
      >
        <svg x="50%" overflow="visible">
          {strokes.map((stroke) => (
            <InkPath key={stroke.id} stroke={stroke} done />
          ))}
          {live && <InkPath stroke={live} done={false} />}
        </svg>
      </svg>
      {status === 'error' && (
        <p role="alert" className="absolute inset-x-0 top-4 text-center text-sm text-destructive">
          Your drawing can’t be saved in this browser.
        </p>
      )}
    </>
  );
}
