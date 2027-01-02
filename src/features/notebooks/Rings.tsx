export const Rings = ({ count }: { count: number }) => (
  <span aria-hidden className="pointer-events-none absolute inset-y-1 -left-2 flex flex-col justify-around">
    {Array.from({ length: count }, (_, i) => <span key={i} className="h-1.5 w-4 rounded-full border-2 border-slate-500 bg-slate-200" />)}
  </span>
);
