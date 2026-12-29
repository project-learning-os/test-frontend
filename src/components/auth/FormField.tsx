import { Check, Eye, EyeOff } from 'lucide-react';
import { useId, useState } from 'react';
import type { ComponentProps } from 'react';
import { Input } from '@/components/ui/input';
import { FieldLabel } from './FieldLabel';
import { neu } from './neu';

type Props = ComponentProps<'input'> & {
  label: string;
  error?: string;
  /** Rule shown under the field before there is anything to correct. */
  hint?: string;
  valid?: boolean;
};

export function FormField({ label, error, hint, valid, type, required, ...props }: Props) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';
  const message = error ?? hint;

  return (
    <div className="space-y-1.5">
      <FieldLabel htmlFor={id} required={required}>{label}</FieldLabel>
      <div className="relative">
        <Input
          id={id}
          type={isPassword && visible ? 'text' : type}
          required={required}
          aria-invalid={!!error}
          aria-describedby={message ? `${id}-message` : undefined}
          className={`${neu.input} ${isPassword ? 'pr-11' : ''}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-3 text-muted-foreground"
          >
            {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        )}
      </div>
      {message && (
        <p
          id={`${id}-message`}
          role={error ? 'alert' : undefined}
          className={`flex items-center gap-1 text-xs transition-colors ${error ? 'text-destructive' : 'text-muted-foreground'}`}
        >
          {valid && !error && <Check aria-label="Looks good" className="size-3.5 text-emerald-700" />}
          {message}
        </p>
      )}
    </div>
  );
}
