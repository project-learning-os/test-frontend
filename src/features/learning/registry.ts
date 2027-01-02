import type { RendererId } from './catalog';
import { choiceSchema } from './renderers/choice/schema';
import { ChoiceView } from './renderers/choice/View';
import { proseSchema } from './renderers/prose/schema';
import { ProseView } from './renderers/prose/View';
import { stepsSchema } from './renderers/steps/schema';
import { StepsView } from './renderers/steps/View';
import type { Renderer } from './types';

export const registry: Record<RendererId, Renderer<any>> = {
  prose: { schema: proseSchema, View: ProseView },
  steps: { schema: stepsSchema, View: StepsView },
  choice: { schema: choiceSchema, View: ChoiceView },
};
