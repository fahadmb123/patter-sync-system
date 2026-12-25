// [hooks] TanStack Query mutation hooks coordinating auth requests cleanly

import { useMutation } from '@tanstack/react-query';
import type {
  ForgotPasswordFormValues,
  ResetPasswordFormValues,
  SignInFormValues,
  SignUpFormValues,
  VerifyEmailFormValues,
} from '../schemas';
import {
  resetUserPassword,
  sendPasswordResetOtp,
  signInUser,
  signUpUser,
  verifyPasswordResetOtp,
} from '../services';

/** TanStack mutation for signing in an existing user. */
export function useSignInMutation() {
  return useMutation({
    mutationKey: ['auth', 'signin'],
    mutationFn: (payload: SignInFormValues) => signInUser(payload),
  });
}

/** TanStack mutation for creating a new PatterSync account. */
export function useSignUpMutation() {
  return useMutation({
    mutationKey: ['auth', 'signup'],
    mutationFn: (payload: SignUpFormValues) => signUpUser(payload),
  });
}

/** TanStack mutation for dispatching a forgot-password email OTP code. */
export function useForgotPasswordMutation() {
  return useMutation({
    mutationKey: ['auth', 'forgot-password'],
    mutationFn: (payload: ForgotPasswordFormValues) => sendPasswordResetOtp(payload),
  });
}

/** TanStack mutation for verifying a forgot-password 6-digit email OTP code. */
export function useVerifyEmailOtpMutation() {
  return useMutation({
    mutationKey: ['auth', 'verify-email-otp'],
    mutationFn: (payload: VerifyEmailFormValues & { email: string }) =>
      verifyPasswordResetOtp(payload),
  });
}

/** TanStack mutation for updating password after OTP verification. */
export function useResetPasswordMutation() {
  return useMutation({
    mutationKey: ['auth', 'reset-password'],
    mutationFn: (payload: ResetPasswordFormValues & { email: string }) =>
      resetUserPassword(payload),
  });
}
