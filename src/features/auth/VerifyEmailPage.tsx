import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { Button } from '@/components/ui/button';
import { AuthShell } from '../../components/auth/AuthShell';
import { neu } from '../../components/auth/neu';
import { OtpField } from '../../components/auth/OtpField';
import { authAPI } from '../../shared/api';
import { getErrorMessage } from '../../shared/errors';

const EXPIRED = 'Your signup expired. Please start over.';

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
  const error =
    (verify.error && getErrorMessage(verify.error, { 400: 'That code is invalid or has expired.' })) ||
    (resend.error && getErrorMessage(resend.error, { 400: EXPIRED }));

  return (
    <AuthShell
      title="Check your inbox"
      description={`We sent an email to ${email}. Enter the six-digit code from it. If it says you already have an account, sign in instead.`}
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
        <OtpField value={otp} onChange={setOtp} />
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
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
