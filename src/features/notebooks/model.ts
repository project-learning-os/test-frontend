import type { Paper } from './paper';

export interface Notebook {
  id: string;
  userId: number;
  title: string;
  color: string;
  paper?: Paper;
  tint?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Page {
  id: string;
  notebookId: string;
  position: number;
  elements: readonly unknown[];
  updatedAt: string;
}

export const COLORS = ['#7aa2c9', '#6fb3a8', '#9b8fc4', '#8fae7e', '#c98f9d', '#5f7f99'];
export const PAGE = { width: 1414, height: 1000 };

export function fitPage(width: number, height: number) {
  const zoom = Math.max(0.1, Math.min(width / PAGE.width, height / PAGE.height));
  return { zoom, width: PAGE.width * zoom, height: PAGE.height * zoom };
}

export function movePage(pages: Page[], id: string, step: -1 | 1): Page[] {
  const from = pages.findIndex((p) => p.id === id);
  const to = from + step;
  if (from < 0 || to < 0 || to >= pages.length) return pages;
  const next = [...pages];
  [next[from], next[to]] = [next[to], next[from]];
  return next.map((p, position) => ({ ...p, position }));
}
