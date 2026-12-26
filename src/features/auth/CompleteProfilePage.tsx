import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router';
import type { z } from 'zod';
import { Button } from '@/components/ui/button';
import { AuthShell } from '../../components/auth/AuthShell';
import { FormField } from '../../components/auth/FormField';
import { neu } from '../../components/auth/neu';
import { SelectField } from '../../components/auth/SelectField';
import { useAuth } from '../../contexts/AuthContext';
import { authAPI } from '../../shared/api';
import { getErrorMessage } from '../../shared/errors';
import { profileSchema } from './schemas';

type Values = z.infer<typeof profileSchema>;

const ACCOUNT_TYPES = [
  { value: 'learner', label: 'Learner' },
  { value: 'educator', label: 'Educator' },
];
const COUNTRY_CODES = ['+91', '+1', '+44', '+61', '+49', '+81'];
const EXPIRED = 'Your signup session expired. Please start over.';

export function CompleteProfilePage() {
  const { refreshUser } = useAuth();
  const [params] = useSearchParams();
  const { register, handleSubmit, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      accountType: 'learner',
      username: params.get('username') ?? '',
      nickname: params.get('nickname') ?? '',
      dob: '',
      gender: '',
      countryCode: '+91',
      phone: '',
    },
  });
  const create = useMutation({
    mutationFn: async (v: Values) => {
      await authAPI.createProfile({
        account_type: v.accountType,
        username: v.username,
        nickname: v.nickname,
        dob: v.dob || null,
        gender: v.gender || null,
        mobile_phone_number: v.phone || null,
        country_code: v.phone ? v.countryCode : null,
      });
      await refreshUser();
    },
  });

  return (
    <AuthShell
      title="Set up your profile"
      footer={<Link to="/signup" className={neu.link}>Start over</Link>}
    >
      <form noValidate onSubmit={handleSubmit((v) => create.mutate(v))} className="space-y-4">
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">I am a</legend>
          <div className="grid grid-cols-2 gap-3">
            {ACCOUNT_TYPES.map((type) => (
              <label key={type.value} className="cursor-pointer">
                <input type="radio" value={type.value} className="peer sr-only" {...register('accountType')} />
                <span className="neu-raised flex h-11 items-center justify-center rounded-md text-sm font-semibold peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring">
                  {type.label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <FormField label="Username" autoComplete="username" error={errors.username?.message} {...register('username')} />
        <FormField label="Nickname" autoComplete="nickname" error={errors.nickname?.message} {...register('nickname')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Date of birth (optional)" type="date" max={new Date().toISOString().slice(0, 10)} {...register('dob')} />
          <SelectField label="Gender (optional)" {...register('gender')}>
            <option value="">Select</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="non_binary">Non-binary</option>
            <option value="prefer_not_to_say">Prefer not to say</option>
          </SelectField>
        </div>
        <div className="grid grid-cols-[6rem_1fr] gap-3">
          <SelectField label="Code" {...register('countryCode')}>
            {COUNTRY_CODES.map((code) => <option key={code}>{code}</option>)}
          </SelectField>
          <FormField label="Phone (optional)" type="tel" autoComplete="tel-national" error={errors.phone?.message} {...register('phone')} />
        </div>
        {create.error && (
          <p role="alert" className="text-sm text-destructive">
            {getErrorMessage(create.error, { 400: EXPIRED, 401: EXPIRED, 409: 'That username or email is already taken.' })}
          </p>
        )}
        <Button type="submit" className={neu.primary} disabled={create.isPending}>
          {create.isPending ? 'Creating account…' : 'Finish setup'}
        </Button>
      </form>
    </AuthShell>
  );
}
