import { z } from 'zod';
import { emailFieldSchema } from './authFields.schema';

export const verifyEmailSchema = z.object({
  email: emailFieldSchema,
});

export type VerifyEmailFormValues = z.infer<typeof verifyEmailSchema>;
