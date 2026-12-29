import type { ComponentProps } from 'react';
import { Label } from '@/components/ui/label';

type Props = ComponentProps<typeof Label> & { required?: boolean };

export function FieldLabel({ required, children, ...props }: Props) {
  return (
    <Label {...props}>
      {children}
      {required && <span aria-hidden="true" className="-ml-1 text-destructive">*</span>}
    </Label>
  );
}
