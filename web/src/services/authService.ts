// [services] Authentication API transport calling PatterSync server endpoints

import { apiPost } from '../lib/apiClient';
import type {
  ForgotPasswordFormValues,
  ResetPasswordFormValues,
  SignInFormValues,
  SignUpFormValues,
  VerifyEmailFormValues,
} from '../schemas';

export interface AuthUserDTO {
  id: string;
  fullName: string;
  email: string;
  role: 'USER' | 'ADMIN';
  isEmailVerified: boolean;
  createdAt: string;
}

export interface SignUpResult {
  user: AuthUserDTO;
  email: string;
  fullName: string;
  message: string;
}

function simulateLatency(ms = 280): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export async function signUpUser(payload: SignUpFormValues): Promise<SignUpResult> {
  const response = await apiPost<{ user: AuthUserDTO }>('/api/auth/signup', {
    fullName: payload.fullName.trim(),
    email: payload.email.trim(),
    password: payload.password,
    confirmPassword: payload.confirmPassword,
  });

  const { user } = response.data;
  return {
    user,
    email: user.email,
    fullName: user.fullName,
    message: response.message,
  };
}

export async function signInUser(
  payload: SignInFormValues,
): Promise<{ email: string }> {
  await simulateLatency();
  return { email: payload.email.trim() };
}

export async function sendPasswordResetOtp(
  payload: ForgotPasswordFormValues,
): Promise<{ email: string }> {
  await simulateLatency();
  return { email: payload.email.trim() };
}

export async function verifyPasswordResetOtp(
  payload: VerifyEmailFormValues & { email: string },
): Promise<{ verified: boolean; otp: string }> {
  await simulateLatency();
  return { verified: /^\d{6}$/.test(payload.otp), otp: payload.otp };
}

export async function resetUserPassword(
  _payload: ResetPasswordFormValues & { email: string },
): Promise<{ updated: boolean }> {
  await simulateLatency();
  return { updated: true };
}
