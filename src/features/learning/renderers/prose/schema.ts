import { z } from 'zod';

export const proseSchema = z.strictObject({ body: z.string().min(1) });
