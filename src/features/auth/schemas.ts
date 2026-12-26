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
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  });

export const profileSchema = z.object({
  accountType: z.enum(['learner', 'educator']),
  username: z.string().trim().regex(/^[a-zA-Z0-9_-]{3,30}$/, '3 to 30 letters, numbers, _ or -.'),
  nickname: z.string().trim().min(1, 'Enter a nickname.').max(100, 'Use at most 100 characters.'),
  dob: z.string(),
  gender: z.string(),
  countryCode: z.string(),
  phone: z.string().transform((v) => v.replace(/\D/g, '')).pipe(z.string().max(12, 'Use at most 12 digits.')),
});
