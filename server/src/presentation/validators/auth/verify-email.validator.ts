import { z } from 'zod';
import { AUTH_ERROR_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';

export const verifyEmailBodySchema = z.object({
  token: z
    .string()
    .trim()
    .min(1, AUTH_ERROR_MESSAGES.VERIFICATION_TOKEN_REQUIRED),
});

export const resendVerificationBodySchema = z.object({
  email: z
    .string()
    .trim()
    .email(AUTH_ERROR_MESSAGES.INVALID_EMAIL),
});
