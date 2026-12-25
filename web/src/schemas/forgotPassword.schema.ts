// [schemas] Zod field-wise validation schema for the Forgot Password request step

import { z } from 'zod';
import { emailFieldSchema } from './authFields.schema';

export const forgotPasswordSchema = z.object({
  email: emailFieldSchema,
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
