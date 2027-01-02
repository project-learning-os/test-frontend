import type { ElementEnvelope, Progress } from './types';

export function progressReducer(state: Progress, action: { id: string; answer?: string }): Progress {
  if (state[action.id]) return state;
  return { ...state, [action.id]: { answer: action.answer } };
}

export function visibleElements(
  elements: ElementEnvelope[],
  progress: Progress,
  isUsable: (element: ElementEnvelope) => boolean,
): ElementEnvelope[] {
  const blocker = elements.findIndex((e) => e.required && !progress[e.id] && isUsable(e));
  return blocker === -1 ? elements : elements.slice(0, blocker + 1);
}
