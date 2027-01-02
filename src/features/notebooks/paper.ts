import type { CSSProperties } from 'react';

export const PAPERS = ['plain', 'lined', 'grid', 'dots'] as const;
export type Paper = (typeof PAPERS)[number];
export const TINTS = ['#ffffff', '#fbf6ea', '#eef6f1', '#eef3fa'];

const RULE = '#64748b33';

export function paperStyle(paper: Paper = 'plain', tint = TINTS[0], zoom = 1): CSSProperties {
  const step = 40 * zoom;
  const image = {
    plain: undefined,
    lined: `linear-gradient(${RULE} 1px, transparent 1px)`,
    grid: `linear-gradient(${RULE} 1px, transparent 1px), linear-gradient(90deg, ${RULE} 1px, transparent 1px)`,
    dots: 'radial-gradient(#64748b66 1px, transparent 1.4px)',
  }[paper];
  return { backgroundColor: tint, backgroundImage: image, backgroundSize: `${step}px ${step}px` };
}
