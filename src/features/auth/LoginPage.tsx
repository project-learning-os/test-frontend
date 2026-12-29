import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router';
import type { z } from 'zod';
import { Button } from '@/components/ui/button';
import { AuthShell } from '../../components/auth/AuthShell';
import { FormField } from '../../components/auth/FormField';
import { GoogleButton } from '../../components/auth/GoogleButton';
import { live } from '../../components/auth/live';
import { neu } from '../../components/auth/neu';
import { useAuth } from '../../contexts/AuthContext';
import { getErrorMessage } from '../../shared/errors';
import { loginSchema } from './schemas';

type Values = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { login } = useAuth();
  const [params] = useSearchParams();
  const { register, handleSubmit, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: false },
    ...live,
  });
  const signIn = useMutation({ mutationFn: (v: Values) => login(v.email, v.password, v.rememberMe) });
  const error = signIn.error
    ? getErrorMessage(signIn.error, { 401: 'Incorrect email or password.', 403: 'This account is disabled.' })
    : params.get('error') && 'Google sign-in could not be completed. Please try again.';

  return (
    <AuthShell
      title="Sign in"
      footer={<>New to Learning OS? <Link to="/signup" className={neu.link}>Create an account</Link></>}
    >
      {params.get('reset') && <p role="status" className="text-sm">Password reset. Sign in with your new password.</p>}
      <GoogleButton />
      <form noValidate onSubmit={handleSubmit((v) => signIn.mutate(v))} className="space-y-4">
        <FormField required label="Email address" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <FormField required label="Password" type="password" autoComplete="current-password" error={errors.password?.message} {...register('password')} />
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" className="size-4 accent-primary" {...register('rememberMe')} />
            Keep me signed in
          </label>
          <Link to="/forgot-password" className={neu.link}>Forgot password?</Link>
        </div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className={neu.primary} disabled={signIn.isPending}>
          {signIn.isPending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </AuthShell>
  );
}
