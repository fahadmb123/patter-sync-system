// [schemas] Shared Zod field schemas and reusable password-confirmation refinement

import { z } from 'zod';

export const fullNameFieldSchema = z
  .string()
  .trim()
  .min(1, 'Full name is required.')
  .min(2, 'Full name must be at least 2 characters.')
  .max(80, 'Full name must be 80 characters or fewer.');

export const emailFieldSchema = z
  .string()
  .trim()
  .min(1, 'Email address is required.')
  .pipe(z.email('Enter a valid email address.'));

export const passwordFieldSchema = z
  .string()
  .min(1, 'Password is required.')
  .min(6, 'Password must be at least 6 characters.')
  .max(72, 'Password must be 72 characters or fewer.');

export const confirmPasswordFieldSchema = z
  .string()
  .min(1, 'Please confirm your password.');

export const otpCodeFieldSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, 'Please enter all 6 numeric verification digits.');

/**
 * Shared password/confirmPassword cross-field matcher pinning mismatch errors strictly to confirmPassword.
 */
export function validatePasswordsMatch(
  data: { password: string; confirmPassword: string },
  ctx: z.RefinementCtx,
): void {
  if (data.password !== data.confirmPassword) {
    ctx.addIssue({
      code: 'custom',
      path: ['confirmPassword'],
      message: 'Passwords do not match.',
    });
  }
}
