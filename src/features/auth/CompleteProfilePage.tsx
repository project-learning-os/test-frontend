import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router';
import type { z } from 'zod';
import { Button } from '@/components/ui/button';
import { AuthShell } from '../../components/auth/AuthShell';
import { FormField } from '../../components/auth/FormField';
import { live } from '../../components/auth/live';
import { neu } from '../../components/auth/neu';
import { RoleSwitch } from '../../components/auth/RoleSwitch';
import { SelectMenu } from '../../components/auth/SelectMenu';
import { useAuth } from '../../contexts/AuthContext';
import { authAPI } from '../../shared/api';
import { getErrorMessage } from '../../shared/errors';
import { profileSchema } from './schemas';

type Values = z.infer<typeof profileSchema>;

const COUNTRY_CODES = ['+91', '+1', '+44', '+61', '+49', '+81'].map((code) => ({ value: code, label: code }));
const GENDERS = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'non_binary', label: 'Non-binary' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];
const TODAY = new Date().toISOString().slice(0, 10);
const EXPIRED = 'Your signup session expired. Please start over.';

export function CompleteProfilePage() {
  const { refreshUser } = useAuth();
  const [params] = useSearchParams();
  const { register, control, handleSubmit, formState: { errors } } = useForm<Values>({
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
    ...live,
  });
  const accountType = useWatch({ control, name: 'accountType' });
  const username = useWatch({ control, name: 'username' });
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
        <RoleSwitch value={accountType} field={register('accountType')} />
        <FormField
          required
          label="Username"
          autoComplete="username"
          hint="3 to 30 letters, numbers, _ or -."
          valid={profileSchema.shape.username.safeParse(username).success}
          error={errors.username?.message}
          {...register('username')}
        />
        <FormField required label="Nickname" autoComplete="nickname" error={errors.nickname?.message} {...register('nickname')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Date of birth" type="date" min="1900-01-01" max={TODAY} error={errors.dob?.message} {...register('dob')} />
          <Controller
            name="gender"
            control={control}
            render={({ field }) => (
              <SelectMenu label="Gender" placeholder="Select" options={GENDERS} value={field.value} onChange={field.onChange} />
            )}
          />
        </div>
        <div className="grid grid-cols-[6rem_1fr] items-start gap-3">
          <Controller
            name="countryCode"
            control={control}
            render={({ field }) => (
              <SelectMenu label="Code" options={COUNTRY_CODES} value={field.value} onChange={field.onChange} />
            )}
          />
          <FormField label="Phone" type="tel" inputMode="numeric" autoComplete="tel-national" error={errors.phone?.message} {...register('phone')} />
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
