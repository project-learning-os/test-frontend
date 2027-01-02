import { useId, useState } from 'react';
import type { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Markdown } from '../../Markdown';
import type { ViewProps } from '../../types';
import type { choiceSchema } from './schema';

export function ChoiceView({ payload, progress, onDone }: ViewProps<z.infer<typeof choiceSchema>>) {
  const name = useId();
  const [selected, setSelected] = useState('');
  const value = progress?.answer ?? selected;

  return (
    <>
      <fieldset disabled={!!progress} className="space-y-2">
        <legend className="mb-2">
          <Markdown>{payload.prompt}</Markdown>
        </legend>
        {payload.options.map((option) => (
          <label key={option.id} className="neu-raised flex cursor-pointer items-center gap-3 rounded-lg p-3">
            <input type="radio" name={name} className="accent-primary" checked={value === option.id} onChange={() => setSelected(option.id)} />
            <Markdown>{option.text}</Markdown>
          </label>
        ))}
      </fieldset>
      {!progress && (
        <Button disabled={!selected} onClick={() => onDone(selected)}>
          {payload.mode === 'practice' ? 'Check answer' : 'Save answer'}
        </Button>
      )}
      {progress && (
        <div role="status" className="space-y-2">
          {payload.mode === 'practice' ? (
            <>
              <p className="font-semibold">{value === payload.answerId ? 'Correct' : 'Not correct'}</p>
              {value !== payload.answerId && <p>Answer: {payload.options.find((o) => o.id === payload.answerId)?.text}</p>}
              {payload.explanation && <Markdown>{payload.explanation}</Markdown>}
            </>
          ) : (
            <p>Answer recorded.</p>
          )}
        </div>
      )}
    </>
  );
}
