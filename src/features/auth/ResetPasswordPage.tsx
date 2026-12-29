import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import type { z } from 'zod';
import { Button } from '@/components/ui/button';
import { AuthShell } from '../../components/auth/AuthShell';
import { FormField } from '../../components/auth/FormField';
import { live } from '../../components/auth/live';
import { neu } from '../../components/auth/neu';
import { OtpField } from '../../components/auth/OtpField';
import { authAPI } from '../../shared/api';
import { getErrorMessage } from '../../shared/errors';
import { resetSchema } from './schemas';

type Values = z.infer<typeof resetSchema>;

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const email = useSearchParams()[0].get('email');
  const { register, control, handleSubmit, getValues, trigger, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(resetSchema),
    defaultValues: { otp: '', password: '', confirmPassword: '' },
    ...live,
  });
  const password = useWatch({ control, name: 'password' });
  const reset = useMutation({
    mutationFn: (v: Values) =>
      authAPI.resetPassword({ email: email!, otp: v.otp, new_password: v.password, confirm_password: v.confirmPassword }),
    onSuccess: () => navigate('/login?reset=1', { replace: true }),
  });

  if (!email) return <Navigate to="/forgot-password" replace />;

  return (
    <AuthShell
      title="Choose a new password"
      description={`If ${email} has an account, we've sent it a code.`}
      footer={<>No code? <Link to="/forgot-password" className={neu.link}>Request another</Link></>}
    >
      <form noValidate onSubmit={handleSubmit((v) => reset.mutate(v))} className="space-y-4">
        <Controller
          name="otp"
          control={control}
          render={({ field }) => <OtpField value={field.value} onChange={field.onChange} error={errors.otp?.message} />}
        />
        <FormField required label="New password" type="password" autoComplete="new-password" hint="Use at least 8 characters." valid={resetSchema.shape.password.safeParse(password).success} error={errors.password?.message} {...register('password', {
          onChange: () => {
            if (getValues('confirmPassword')) void trigger('confirmPassword');
          },
        })} />
        <FormField required label="Confirm password" type="password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
        {reset.error && (
          <p role="alert" className="text-sm text-destructive">
            {getErrorMessage(reset.error, { 400: 'That code is invalid or has expired.' })}
          </p>
        )}
        <Button type="submit" className={neu.primary} disabled={reset.isPending}>
          {reset.isPending ? 'Saving…' : 'Reset password'}
        </Button>
      </form>
    </AuthShell>
  );
}
