import { useState } from 'react';
import type { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Markdown } from '../../Markdown';
import type { ViewProps } from '../../types';
import type { stepsSchema } from './schema';

export function StepsView({ payload, progress, onDone }: ViewProps<z.infer<typeof stepsSchema>>) {
  const [count, setCount] = useState(1);
  const shown = progress ? payload.steps.length : count;

  const next = () => {
    if (shown < payload.steps.length) setCount(shown + 1);
    else onDone();
  };

  return (
    <>
      {payload.intro && <Markdown>{payload.intro}</Markdown>}
      <ol className="list-decimal space-y-3 pl-5">
        {payload.steps.slice(0, shown).map((step, index) => (
          <li key={index}>
            <Markdown>{step}</Markdown>
          </li>
        ))}
      </ol>
      {!progress && <Button onClick={next}>{shown < payload.steps.length ? 'Show next step' : 'Continue'}</Button>}
    </>
  );
}
