import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import type {
  ForgotPasswordFormValues,
  ResetPasswordFormValues,
  SignInFormValues,
  SignUpFormValues,
  VerifyEmailFormValues,
} from '../schemas';
import {
  getCurrentUser,
  resendVerificationEmail,
  resetUserPassword,
  sendPasswordResetLink,
  signInUser,
  signOutUser,
  signUpUser,
  verifyEmailToken,
  verifyResetPasswordToken,
} from '../services';
import { useAuthStore } from '../stores';

export const AUTH_SESSION_QUERY_KEY = ['auth', 'me'] as const;

export function useAuthSessionQuery() {
  return useQuery({
    queryKey: AUTH_SESSION_QUERY_KEY,
    queryFn: getCurrentUser,
  });
}

export function useAuthSessionSync() {
  const sessionQuery = useAuthSessionQuery();

  useEffect(() => {
    if (sessionQuery.isPending) return;

    const store = useAuthStore.getState();
    if (sessionQuery.data) {
      store.setUser(sessionQuery.data);
      return;
    }

    if (sessionQuery.isError) {
      store.markSessionVerified();
      return;
    }

    store.clearAuth();
  }, [sessionQuery.data, sessionQuery.isError, sessionQuery.isPending]);

  return sessionQuery;
}

export function useSignInMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['auth', 'signin'],
    mutationFn: (payload: SignInFormValues) => signInUser(payload),
    onSuccess: async (res) => {
      await queryClient.cancelQueries({ queryKey: AUTH_SESSION_QUERY_KEY });
      queryClient.setQueryData(AUTH_SESSION_QUERY_KEY, res.user);
      useAuthStore.getState().setUser(res.user);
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
      useAuthStore.getState().clearAuth();
    },
    onSettled: () => {
      queryClient.setQueryData(AUTH_SESSION_QUERY_KEY, null);
      useAuthStore.getState().clearAuth();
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
    mutationFn: (payload: ForgotPasswordFormValues) => sendPasswordResetLink(payload),
  });
}

export function useVerifyResetTokenQuery(token: string) {
  const cleanToken = token.trim();

  return useQuery({
    queryKey: ['auth', 'verify-reset-token', cleanToken],
    queryFn: () => verifyResetPasswordToken(cleanToken),
    enabled: cleanToken.length > 0,
    retry: false,
    staleTime: 0,
    gcTime: 0,
  });
}

export function useVerifyEmailTokenMutation() {
  return useMutation({
    mutationKey: ['auth', 'verify-email'],
    mutationFn: (token: string) => verifyEmailToken(token),
  });
}

export function useResendVerificationMutation() {
  return useMutation({
    mutationKey: ['auth', 'resend-verification'],
    mutationFn: (payload: VerifyEmailFormValues) => resendVerificationEmail(payload),
  });
}

export function useResetPasswordMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['auth', 'reset-password'],
    mutationFn: (payload: ResetPasswordFormValues & { token: string }) =>
      resetUserPassword(payload),
    onSuccess: (res) => {
      if (!res.updated) return;
      queryClient.setQueryData(AUTH_SESSION_QUERY_KEY, null);
      useAuthStore.getState().clearAuth();
    },
  });
}
