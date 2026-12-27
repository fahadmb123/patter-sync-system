import { ApiRequestError, apiGet, apiPost } from '../../../shared/lib';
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

export interface AuthResult {
  user: AuthUserDTO;
  email: string;
  fullName: string;
  message: string;
}

function toAuthResult(user: AuthUserDTO, message: string): AuthResult {
  return {
    user,
    email: user.email,
    fullName: user.fullName,
    message,
  };
}

function simulateLatency(ms = 280): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export async function signUpUser(payload: SignUpFormValues): Promise<AuthResult> {
  const response = await apiPost<{ user: AuthUserDTO }>('/api/auth/signup', {
    fullName: payload.fullName.trim(),
    email: payload.email.trim(),
    password: payload.password,
    confirmPassword: payload.confirmPassword,
  });

  return toAuthResult(response.data.user, response.message);
}

export async function signInUser(payload: SignInFormValues): Promise<AuthResult> {
  const response = await apiPost<{ user: AuthUserDTO }>('/api/auth/signin', {
    email: payload.email.trim(),
    password: payload.password,
  });

  return toAuthResult(response.data.user, response.message);
}

export async function getCurrentUser(): Promise<AuthUserDTO | null> {
  try {
    const response = await apiGet<{ user: AuthUserDTO }>('/api/auth/me');
    return response.data.user;
  } catch (error) {
    if (error instanceof ApiRequestError && error.statusCode === 401) {
      return null;
    }
    throw error;
  }
}

export async function signOutUser(): Promise<void> {
  await apiPost<null>('/api/auth/logout');
}

export interface DesktopHandoffPayload {
  state?: string;
  codeChallenge?: string;
}

export async function createDesktopHandoffCode(
  payload?: DesktopHandoffPayload,
): Promise<string> {
  const response = await apiPost<{ code: string }>('/api/auth/desktop-code', payload ?? {});
  return response.data.code;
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
