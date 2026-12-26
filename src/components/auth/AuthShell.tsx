import type { PropsWithChildren, ReactNode } from 'react';

interface Props extends PropsWithChildren {
  title: string;
  description?: string;
  footer?: ReactNode;
}

export function AuthShell({ title, description, footer, children }: Props) {
  return (
    <div className="flex flex-col gap-6">
      <header className="space-y-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </header>
      {children}
      {footer && <footer className="text-center text-sm text-muted-foreground">{footer}</footer>}
    </div>
  );
}
