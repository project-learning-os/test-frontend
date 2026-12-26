import { useId } from 'react';
import type { ComponentProps } from 'react';
import { Label } from '@/components/ui/label';

type Props = ComponentProps<'select'> & { label: string };

export function SelectField({ label, children, ...props }: Props) {
  const id = useId();

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <select id={id} className="neu-inset h-11 w-full rounded-md bg-background px-3 text-sm" {...props}>
        {children}
      </select>
    </div>
  );
}
