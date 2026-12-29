import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import type { z } from 'zod';
import { Button } from '@/components/ui/button';
import { AuthShell } from '../../components/auth/AuthShell';
import { FormField } from '../../components/auth/FormField';
import { GoogleButton } from '../../components/auth/GoogleButton';
import { live } from '../../components/auth/live';
import { neu } from '../../components/auth/neu';
import { authAPI } from '../../shared/api';
import { getErrorMessage } from '../../shared/errors';
import { signupSchema } from './schemas';

type Values = z.infer<typeof signupSchema>;

export function SignupPage() {
  const navigate = useNavigate();
  const { register, control, handleSubmit, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(signupSchema),
    defaultValues: { email: '', password: '' },
    ...live,
  });
  const password = useWatch({ control, name: 'password' });
  const signup = useMutation({
    mutationFn: (v: Values) => authAPI.signup(v.email, v.password),
    onSuccess: (_, v) => navigate(`/verify-email?email=${encodeURIComponent(v.email)}`),
  });

  return (
    <AuthShell
      title="Create your account"
      footer={<>Already have an account? <Link to="/login" className={neu.link}>Sign in</Link></>}
    >
      <GoogleButton />
      <form noValidate onSubmit={handleSubmit((v) => signup.mutate(v))} className="space-y-4">
        <FormField required label="Email address" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <FormField required label="Password" type="password" autoComplete="new-password" hint="Use at least 8 characters." valid={signupSchema.shape.password.safeParse(password).success} error={errors.password?.message} {...register('password')} />
        {signup.error && <p role="alert" className="text-sm text-destructive">{getErrorMessage(signup.error, { 503: "We couldn't send the email. Please try again." })}</p>}
        <Button type="submit" className={neu.primary} disabled={signup.isPending}>
          {signup.isPending ? 'Sending code…' : 'Create account'}
        </Button>
      </form>
    </AuthShell>
  );
}
