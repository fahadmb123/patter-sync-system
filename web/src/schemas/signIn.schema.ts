// [schemas] Zod field-wise validation schema for the Login form

import { z } from 'zod';
import { emailFieldSchema, passwordFieldSchema } from './authFields.schema';

export const signInSchema = z.object({
  email: emailFieldSchema,
  password: passwordFieldSchema,
  rememberMe: z.boolean(),
});

export type SignInFormValues = z.infer<typeof signInSchema>;
