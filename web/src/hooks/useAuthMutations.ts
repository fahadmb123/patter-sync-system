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

export function useAuthSessionQuery() {
  return useQuery({
    queryKey: AUTH_SESSION_QUERY_KEY,
    queryFn: getCurrentUser,
  });
}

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

export function useSignOutMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['auth', 'logout'],
    mutationFn: signOutUser,
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: AUTH_SESSION_QUERY_KEY });
    },
    onSuccess: () => {
      queryClient.setQueryData(AUTH_SESSION_QUERY_KEY, null);
    },
  });
}

export function useSignUpMutation() {
  return useMutation({
    mutationKey: ['auth', 'signup'],
    mutationFn: (payload: SignUpFormValues) => signUpUser(payload),
  });
}

export function useForgotPasswordMutation() {
  return useMutation({
    mutationKey: ['auth', 'forgot-password'],
    mutationFn: (payload: ForgotPasswordFormValues) => sendPasswordResetOtp(payload),
  });
}

export function useVerifyEmailOtpMutation() {
  return useMutation({
    mutationKey: ['auth', 'verify-email-otp'],
    mutationFn: (payload: VerifyEmailFormValues & { email: string }) =>
      verifyPasswordResetOtp(payload),
  });
}

export function useResetPasswordMutation() {
  return useMutation({
    mutationKey: ['auth', 'reset-password'],
    mutationFn: (payload: ResetPasswordFormValues & { email: string }) =>
      resetUserPassword(payload),
  });
}
