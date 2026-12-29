import { z } from 'zod';
import {
  AUTH_ERROR_MESSAGES,
  AUTH_VALIDATION_RULES,
} from '../../../shared/constants/messages/error/auth.error-messages';

export const verifyResetTokenQuerySchema = z.object({
  token: z
    .string()
    .trim()
    .min(1, AUTH_ERROR_MESSAGES.RESET_TOKEN_REQUIRED),
});

export const resetPasswordBodySchema = z
  .object({
    token: z
      .string()
      .trim()
      .min(1, AUTH_ERROR_MESSAGES.RESET_TOKEN_REQUIRED),
    password: z
      .string()
      .min(AUTH_VALIDATION_RULES.MIN_PASSWORD_LENGTH, AUTH_ERROR_MESSAGES.WEAK_PASSWORD)
      .max(AUTH_VALIDATION_RULES.MAX_PASSWORD_LENGTH, AUTH_ERROR_MESSAGES.PASSWORD_TOO_LONG),
    confirmPassword: z.string().min(1, AUTH_ERROR_MESSAGES.PASSWORD_MISMATCH),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: AUTH_ERROR_MESSAGES.PASSWORD_MISMATCH,
  });
