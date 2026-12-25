// [schemas] Zod field-wise validation schema for the Sign Up form

import { z } from 'zod';
import {
  confirmPasswordFieldSchema,
  emailFieldSchema,
  fullNameFieldSchema,
  passwordFieldSchema,
  validatePasswordsMatch,
} from './authFields.schema';

export const signUpSchema = z
  .object({
    fullName: fullNameFieldSchema,
    email: emailFieldSchema,
    password: passwordFieldSchema,
    confirmPassword: confirmPasswordFieldSchema,
  })
  .superRefine(validatePasswordsMatch);

export type SignUpFormValues = z.infer<typeof signUpSchema>;
