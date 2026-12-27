import { z } from 'zod';
import {
  AUTH_ERROR_MESSAGES,
  AUTH_VALIDATION_RULES,
} from '../../../shared/constants/messages/error/auth.error-messages';

export const exchangeDesktopCodeBodySchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(AUTH_VALIDATION_RULES.MIN_DESKTOP_CODE_LENGTH, AUTH_ERROR_MESSAGES.INVALID_DESKTOP_CODE)
      .optional(),
    state: z
      .string()
      .trim()
      .min(AUTH_VALIDATION_RULES.MIN_DESKTOP_CODE_LENGTH, AUTH_ERROR_MESSAGES.INVALID_DESKTOP_CODE)
      .optional(),
    codeVerifier: z
      .string()
      .trim()
      .min(AUTH_VALIDATION_RULES.MIN_DESKTOP_CODE_LENGTH, AUTH_ERROR_MESSAGES.INVALID_DESKTOP_CODE)
      .optional(),
  })
  .refine(
    (data) => Boolean(data.code) || Boolean(data.state && data.codeVerifier),
    AUTH_ERROR_MESSAGES.INVALID_DESKTOP_CODE,
  );
