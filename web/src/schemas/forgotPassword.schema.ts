import { z } from 'zod';
import { emailFieldSchema } from './authFields.schema';

export const forgotPasswordSchema = z.object({
  email: emailFieldSchema,
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
