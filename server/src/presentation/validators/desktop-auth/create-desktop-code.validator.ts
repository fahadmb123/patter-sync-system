import { z } from 'zod';
import {
  AUTH_ERROR_MESSAGES,
  AUTH_VALIDATION_RULES,
} from '../../../shared/constants/messages/error/auth.error-messages';

export const createDesktopCodeBodySchema = z
  .object({
    state: z.string().trim().min(AUTH_VALIDATION_RULES.MIN_DESKTOP_CODE_LENGTH).optional(),
    codeChallenge: z.string().trim().min(32).optional(),
  })
  .optional()
  .default({});
