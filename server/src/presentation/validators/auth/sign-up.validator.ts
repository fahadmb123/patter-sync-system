import { z } from 'zod';
import {
  AUTH_ERROR_MESSAGES,
  AUTH_VALIDATION_RULES,
} from '../../../shared/constants/messages/error/auth.error-messages';

export const signUpBodySchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(AUTH_VALIDATION_RULES.MIN_FULL_NAME_LENGTH, AUTH_ERROR_MESSAGES.FULL_NAME_REQUIRED)
      .max(AUTH_VALIDATION_RULES.MAX_FULL_NAME_LENGTH, AUTH_ERROR_MESSAGES.FULL_NAME_TOO_LONG),
    email: z
      .string()
      .trim()
      .min(1, AUTH_ERROR_MESSAGES.INVALID_EMAIL)
      .email(AUTH_ERROR_MESSAGES.INVALID_EMAIL),
    password: z
      .string()
      .min(AUTH_VALIDATION_RULES.MIN_PASSWORD_LENGTH, AUTH_ERROR_MESSAGES.WEAK_PASSWORD)
      .max(AUTH_VALIDATION_RULES.MAX_PASSWORD_LENGTH, AUTH_ERROR_MESSAGES.PASSWORD_TOO_LONG),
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
