import { z } from 'zod';

const base = {
  prompt: z.string().min(1),
  options: z
    .array(z.strictObject({ id: z.string().min(1), text: z.string().min(1) }))
    .min(2)
    .refine((list) => new Set(list.map((o) => o.id)).size === list.length, 'Option ids must be unique.'),
};

export const choiceSchema = z
  .discriminatedUnion('mode', [
    z.strictObject({ ...base, mode: z.literal('practice'), answerId: z.string(), explanation: z.string().optional() }),
    z.strictObject({ ...base, mode: z.literal('assessed') }),
    z.strictObject({ ...base, mode: z.literal('ungraded') }),
  ])
  .refine((p) => p.mode !== 'practice' || p.options.some((o) => o.id === p.answerId), 'answerId must match an option.');
