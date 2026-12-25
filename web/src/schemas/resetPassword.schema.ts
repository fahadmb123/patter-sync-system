// [schemas] Zod field-wise validation schema for resetting password after verification

import { z } from 'zod';
import {
  confirmPasswordFieldSchema,
  passwordFieldSchema,
  validatePasswordsMatch,
} from './authFields.schema';

export const resetPasswordSchema = z
  .object({
    password: passwordFieldSchema,
    confirmPassword: confirmPasswordFieldSchema,
  })
  .superRefine(validatePasswordsMatch);

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
