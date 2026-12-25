// [hooks] TanStack Query auth session query and mutation hooks

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  ForgotPasswordFormValues,
  ResetPasswordFormValues,
  SignInFormValues,
  SignUpFormValues,
  VerifyEmailFormValues,
} from '../schemas';
import {
  getCurrentUser,
  resetUserPassword,
  sendPasswordResetOtp,
  signInUser,
  signOutUser,
  signUpUser,
  verifyPasswordResetOtp,
} from '../services';

export const AUTH_SESSION_QUERY_KEY = ['auth', 'me'] as const;

/** Hydrates active user session from HTTP-only auth cookie via GET /api/auth/me. */
export function useAuthSessionQuery() {
  return useQuery({
    queryKey: AUTH_SESSION_QUERY_KEY,
    queryFn: getCurrentUser,
  });
}

/** TanStack mutation for signing in an existing user via HTTP-only cookie. */
export function useSignInMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['auth', 'signin'],
    mutationFn: (payload: SignInFormValues) => signInUser(payload),
    onSuccess: (res) => {
      queryClient.setQueryData(AUTH_SESSION_QUERY_KEY, res.user);
    },
  });
}

/** TanStack mutation for signing out and clearing the server HTTP-only session cookie. */
export function useSignOutMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['auth', 'logout'],
    mutationFn: signOutUser,
    onSuccess: () => {
      queryClient.setQueryData(AUTH_SESSION_QUERY_KEY, null);
    },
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
