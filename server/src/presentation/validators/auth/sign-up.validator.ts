import { z } from 'zod';
import { AUTH_ERROR_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';

export const signUpBodySchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, AUTH_ERROR_MESSAGES.FULL_NAME_REQUIRED)
      .max(80, 'Full name cannot exceed 80 characters.'),
    email: z
      .string()
      .trim()
      .min(1, AUTH_ERROR_MESSAGES.INVALID_EMAIL)
      .email(AUTH_ERROR_MESSAGES.INVALID_EMAIL),
    password: z
      .string()
      .min(6, AUTH_ERROR_MESSAGES.WEAK_PASSWORD)
      .max(128, 'Password cannot exceed 128 characters.'),
    confirmPassword: z.string().optional(),
  })
  .refine(
    (data) =>
      data.confirmPassword === undefined || data.password === data.confirmPassword,
    {
      path: ['confirmPassword'],
      message: AUTH_ERROR_MESSAGES.PASSWORD_MISMATCH,
    },
  );
