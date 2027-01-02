export type RendererId = 'prose' | 'steps' | 'choice';

export const catalog: Record<string, { renderer: RendererId; label: string }> = {
  brief: { renderer: 'prose', label: 'Introduction' },
  explanation: { renderer: 'prose', label: 'Explanation' },
  comparison: { renderer: 'prose', label: 'Comparison' },
  summary: { renderer: 'prose', label: 'Summary' },
  derivation: { renderer: 'steps', label: 'Derivation' },
  worked_example: { renderer: 'steps', label: 'Worked example' },
  mcq: { renderer: 'choice', label: 'Question' },
  reflect: { renderer: 'choice', label: 'Reflection' },
};
