// [services] Authentication async transport layer ready to wire to PatterSync backend endpoints

import type {
  ForgotPasswordFormValues,
  ResetPasswordFormValues,
  SignInFormValues,
  SignUpFormValues,
  VerifyEmailFormValues,
} from '../schemas';

function simulateLatency(ms = 280): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export async function signInUser(
  payload: SignInFormValues,
): Promise<{ email: string }> {
  await simulateLatency();
  return { email: payload.email.trim() };
}

export async function signUpUser(
  payload: SignUpFormValues,
): Promise<{ email: string; fullName: string }> {
  await simulateLatency();
  return {
    email: payload.email.trim(),
    fullName: payload.fullName.trim(),
  };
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
