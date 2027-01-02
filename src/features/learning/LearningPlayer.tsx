import { useMemo, useReducer } from 'react';
import { catalog } from './catalog';
import { progressReducer, visibleElements } from './progress';
import { registry } from './registry';
import { conceptSchema } from './types';

function prepare(input: unknown) {
  const concept = conceptSchema.safeParse(input);
  if (!concept.success) return null;

  const parsed = new Map(
    concept.data.elements.flatMap((element) => {
      const entry = Object.hasOwn(catalog, element.type) ? catalog[element.type] : undefined;
      if (!entry) return [];
      const renderer = registry[entry.renderer];
      const payload = renderer.schema.safeParse(element.payload);
      return payload.success ? [[element.id, { label: entry.label, View: renderer.View, payload: payload.data }] as const] : [];
    }),
  );
  return { ...concept.data, parsed };
}

export function LearningPlayer({ concept: input }: { concept: unknown }) {
  const concept = useMemo(() => prepare(input), [input]);
  const [progress, complete] = useReducer(progressReducer, {});

  if (!concept) return <p role="alert">This concept could not be loaded.</p>;

  const visible = visibleElements(concept.elements, progress, (e) => concept.parsed.has(e.id));

  return (
    <article className="mx-auto max-w-2xl space-y-6 px-4 py-8">
      <header>
        <h1 className="text-2xl font-bold">{concept.title}</h1>
        <p className="text-sm text-muted-foreground">
          {Object.keys(progress).length} of {concept.parsed.size} done
        </p>
      </header>
      {visible.map((element) => {
        const item = concept.parsed.get(element.id);
        if (!item) {
          return (
            <p key={element.id} className="neu-card p-5 text-sm text-muted-foreground">
              This part cannot be shown yet.
            </p>
          );
        }
        const { View } = item;
        return (
          <section key={element.id} aria-label={item.label} className="neu-card space-y-4 p-5">
            <h2 className="font-semibold">{item.label}</h2>
            <View payload={item.payload} progress={progress[element.id]} onDone={(answer) => complete({ id: element.id, answer })} />
          </section>
        );
      })}
    </article>
  );
}
