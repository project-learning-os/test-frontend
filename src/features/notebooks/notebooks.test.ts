import { describe, expect, it } from 'vitest';
import { fitPage, movePage } from './model';
import type { Page } from './model';

const page = (id: string, position: number): Page => ({ id, position, notebookId: 'n', elements: [], updatedAt: '' });

describe('notebook pages', () => {
  it('fits a landscape page inside a tall screen', () => {
    expect(fitPage(707, 2000)).toEqual({ zoom: 0.5, width: 707, height: 500 });
  });

  it('swaps positions and ignores moves past the end', () => {
    const pages = [page('a', 0), page('b', 1)];
    expect(movePage(pages, 'b', -1).map((p) => p.id)).toEqual(['b', 'a']);
    expect(movePage(pages, 'b', 1)).toBe(pages);
  });
});
