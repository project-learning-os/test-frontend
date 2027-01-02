import type { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Markdown } from '../../Markdown';
import type { ViewProps } from '../../types';
import type { proseSchema } from './schema';

export function ProseView({ payload, progress, onDone }: ViewProps<z.infer<typeof proseSchema>>) {
  return (
    <>
      <Markdown>{payload.body}</Markdown>
      {!progress && <Button onClick={() => onDone()}>Continue</Button>}
    </>
  );
}
