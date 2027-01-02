import { describe, expect, it } from 'vitest';
import { catalog } from './catalog';
import { binarySearch } from './mocks/binarySearch';
import { progressReducer, visibleElements } from './progress';
import { choiceSchema } from './renderers/choice/schema';
import { conceptSchema } from './types';

const { elements } = conceptSchema.parse(binarySearch);
const options = [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }];

describe('progress', () => {
  it('stops at the first unfinished required element', () => {
    expect(visibleElements(elements, {}, () => true)).toHaveLength(1);
    expect(visibleElements(elements, { intro: {} }, () => true)).toHaveLength(2);
  });

  it('does not block on elements that cannot be shown', () => {
    expect(visibleElements(elements, {}, () => false)).toHaveLength(elements.length);
  });

  it('keeps the first answer', () => {
    const first = progressReducer({}, { id: 'q', answer: 'a' });
    expect(progressReducer(first, { id: 'q', answer: 'b' }).q.answer).toBe('a');
  });
});

describe('schemas', () => {
  it('rejects an assessed question that carries its answer', () => {
    expect(choiceSchema.safeParse({ mode: 'assessed', prompt: 'P', options, answerId: 'a' }).success).toBe(false);
  });

  it('rejects an answer that is not an option', () => {
    expect(choiceSchema.safeParse({ mode: 'practice', prompt: 'P', options, answerId: 'z' }).success).toBe(false);
  });

  it('knows every type in the mock', () => {
    expect(elements.every((e) => e.type in catalog)).toBe(true);
  });
});
