import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { Button } from '@/components/ui/button';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { AuthShell } from '../../components/auth/AuthShell';
import { neu } from '../../components/auth/neu';
import { authAPI, getErrorMessage } from '../../shared/api';

export function VerifyEmailPage() {
  const navigate = useNavigate();
  const email = useSearchParams()[0].get('email');
  const [otp, setOtp] = useState('');
  const verify = useMutation({
    mutationFn: (code: string) => authAPI.verifyOtp(email!, code),
    onSuccess: () => navigate('/complete-profile', { replace: true }),
  });
  const resend = useMutation({ mutationFn: () => authAPI.resendOtp(email!) });

  if (!email) return <Navigate to="/signup" replace />;
  const error = verify.error ?? resend.error;

  return (
    <AuthShell
      title="Check your inbox"
      description={`Enter the six-digit code we sent to ${email}.`}
      footer={<>Wrong address? <Link to="/signup" className={neu.link}>Start over</Link></>}
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          resend.reset();
          verify.mutate(otp);
        }}
      >
        <InputOTP maxLength={6} inputMode="numeric" pattern="^\d*$" value={otp} onChange={setOtp} aria-label="Verification code">
          <InputOTPGroup className="w-full justify-between gap-2">
            {Array.from({ length: 6 }, (_, i) => (
              <InputOTPSlot key={i} index={i} className={`size-11 rounded-md border-0 ${neu.input}`} />
            ))}
          </InputOTPGroup>
        </InputOTP>
        {error && <p role="alert" className="text-sm text-destructive">{getErrorMessage(error)}</p>}
        {resend.isSuccess && <p role="status" className="text-sm">A new code has been sent.</p>}
        <Button type="submit" className={neu.primary} disabled={otp.length < 6 || verify.isPending}>
          {verify.isPending ? 'Verifying…' : 'Verify email'}
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="w-full"
          disabled={resend.isPending}
          onClick={() => {
            verify.reset();
            resend.mutate();
          }}
        >
          Resend code
        </Button>
      </form>
    </AuthShell>
  );
}
