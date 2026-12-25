// [schemas] Zod field-wise validation schema for Forgot Password email OTP verification

import { z } from 'zod';
import { otpCodeFieldSchema } from './authFields.schema';

export const verifyEmailSchema = z.object({
  otp: otpCodeFieldSchema,
});

export type VerifyEmailFormValues = z.infer<typeof verifyEmailSchema>;
