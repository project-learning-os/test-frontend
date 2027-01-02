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
    <h1 className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center font-[Excalifont,cursive] text-4xl text-foreground select-none md:text-5xl">
      {greetingFor(name, now, lastVisit)}
    </h1>
  );
}
