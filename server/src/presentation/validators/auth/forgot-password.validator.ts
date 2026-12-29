import { z } from 'zod';
import { AUTH_ERROR_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';

export const forgotPasswordBodySchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, AUTH_ERROR_MESSAGES.INVALID_EMAIL)
    .email(AUTH_ERROR_MESSAGES.INVALID_EMAIL),
});
