import { z } from 'zod';

export const stepsSchema = z.strictObject({
  intro: z.string().optional(),
  steps: z.array(z.string().min(1)).min(1),
});
