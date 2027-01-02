import { useEffect, useState } from 'react';
import { greetingFor, readLastVisit, recordVisit } from './greetingText';
export function Greeting({ userId, name }: { userId: number; name: string }) {
  const [lastVisit] = useState(() => readLastVisit(userId));
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    recordVisit(userId);
    const refresh = () => setNow(new Date());
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, [userId]);

  return (
    <header className="pointer-events-none absolute inset-x-0 top-[max(8rem,17%)] px-6 text-center select-none">
      <h1 className="font-heading text-2xl font-semibold text-foreground md:text-3xl">{greetingFor(name, now, lastVisit)}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
      </p>
    </header>
  );
}
