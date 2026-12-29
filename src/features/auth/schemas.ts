import { z } from 'zod';

const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address.'));
const password = z.string().min(8, 'Use at least 8 characters.').max(128, 'Use at most 128 characters.');

export const signupSchema = z.object({ email, password });

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password.').max(128),
  rememberMe: z.boolean(),
});

export const forgotSchema = z.object({ email });

export const resetSchema = z
  .object({
    otp: z.string().regex(/^\d{6}$/, 'Enter the six-digit code.'),
    password,
    confirmPassword: z.string().min(1, 'Repeat your new password.'),
  })
  .refine((v) => !v.confirmPassword || v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
    // Without this, zod skips the match check until every other field (including the code) is valid.
    when: ({ value }) =>
      z.object({ password: z.string(), confirmPassword: z.string() }).safeParse(value).success,
  });

export const profileSchema = z.object({
  accountType: z.enum(['learner', 'educator']),
  username: z.string().trim().regex(/^[a-zA-Z0-9_-]{3,30}$/, '3 to 30 letters, numbers, _ or -.'),
  nickname: z.string().trim().min(1, 'Enter a nickname.').max(100, 'Use at most 100 characters.'),
  dob: z.string().refine(
    (v) => !v || (v >= '1900-01-01' && v <= new Date().toISOString().slice(0, 10)),
    'Enter a real date of birth.',
  ),
  gender: z.string(),
  countryCode: z.string(),
  phone: z
    .string()
    .regex(/^[\d\s()-]*$/, 'Use digits only.')
    .transform((v) => v.replace(/\D/g, '')).pipe(z.string().max(12, 'Use at most 12 digits.')),
});
