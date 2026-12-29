import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import type { z } from 'zod';
import { Button } from '@/components/ui/button';
import { AuthShell } from '../../components/auth/AuthShell';
import { FormField } from '../../components/auth/FormField';
import { live } from '../../components/auth/live';
import { neu } from '../../components/auth/neu';
import { authAPI } from '../../shared/api';
import { getErrorMessage } from '../../shared/errors';
import { forgotSchema } from './schemas';

type Values = z.infer<typeof forgotSchema>;

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
    ...live,
  });
  const request = useMutation({
    mutationFn: (v: Values) => authAPI.forgotPassword(v.email),
    onSuccess: (_, v) => navigate(`/reset-password?email=${encodeURIComponent(v.email)}`),
  });

  return (
    <AuthShell
      title="Reset your password"
      description="We'll email you a six-digit code."
      footer={<Link to="/login" className={neu.link}>Back to sign in</Link>}
    >
      <form noValidate onSubmit={handleSubmit((v) => request.mutate(v))} className="space-y-4">
        <FormField required label="Email address" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        {request.error && <p role="alert" className="text-sm text-destructive">{getErrorMessage(request.error)}</p>}
        <Button type="submit" className={neu.primary} disabled={request.isPending}>
          {request.isPending ? 'Sending code…' : 'Send code'}
        </Button>
      </form>
    </AuthShell>
  );
}
