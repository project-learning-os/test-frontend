import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { neu } from './neu';

interface Props {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export function OtpField({ value, onChange, error }: Props) {
  return (
    <div className="space-y-1.5">
      <InputOTP maxLength={6} inputMode="numeric" pattern="^\d*$" value={value} onChange={onChange} aria-label="Six-digit code">
        <InputOTPGroup className="w-full justify-between gap-2">
          {Array.from({ length: 6 }, (_, i) => (
            <InputOTPSlot key={i} index={i} className={`size-11 rounded-md ${neu.input}`} />
          ))}
        </InputOTPGroup>
      </InputOTP>
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
