export function ComingSoonPage({ title }: { title: string }) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-2 px-6 text-center">
      <h1 className="font-heading text-2xl font-semibold">{title}</h1>
      <p className="text-muted-foreground">Coming soon.</p>
    </main>
  );
}
