import type { ComponentType } from 'react';
import { z } from 'zod';

export const conceptSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  elements: z
    .array(z.object({ id: z.string().min(1), type: z.string(), required: z.boolean().default(true), payload: z.unknown() }))
    .refine((list) => new Set(list.map((e) => e.id)).size === list.length, 'Element ids must be unique.'),
});

export type ElementEnvelope = z.infer<typeof conceptSchema>['elements'][number];

export interface ElementProgress {
  answer?: string;
}

export type Progress = Record<string, ElementProgress>;

export interface ViewProps<P> {
  payload: P;
  progress: ElementProgress | undefined;
  onDone: (answer?: string) => void;
}

export interface Renderer<P> {
  schema: z.ZodType<P>;
  View: ComponentType<ViewProps<P>>;
}
