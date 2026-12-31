import { ApiRequestError, apiGet, apiPost, setWebAccessToken } from '../../../shared/lib';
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

export async function sendPasswordResetLink(
  payload: ForgotPasswordFormValues,
): Promise<{ email: string; sent: boolean; message: string }> {
  const response = await apiPost<{ email: string; sent: boolean }>(
    '/api/auth/forgot-password',
    { email: payload.email.trim() },
  );

  return {
    ...response.data,
    message: response.message,
  };
}

export async function verifyResetPasswordToken(
  token: string,
): Promise<{ valid: boolean }> {
  const cleanToken = token.trim();
  if (!cleanToken) {
    return { valid: false };
  }

  const response = await apiGet<{ valid: boolean }>(
    `/api/auth/reset-password?token=${encodeURIComponent(cleanToken)}`,
  );

  return response.data;
}

export async function resetUserPassword(
  payload: ResetPasswordFormValues & { token: string },
): Promise<{ updated: boolean; message: string }> {
  const response = await apiPost<{ updated: boolean }>(
    '/api/auth/reset-password',
    {
      token: payload.token.trim(),
      password: payload.password,
      confirmPassword: payload.confirmPassword,
    },
  );

  return {
    ...response.data,
    message: response.message,
  };
}

export async function verifyEmailToken(
  token: string,
): Promise<{ email: string; verified: boolean; message: string }> {
  const response = await apiPost<{ email: string; verified: boolean }>(
    '/api/auth/verify-email',
    { token: token.trim() },
  );

  return {
    ...response.data,
    message: response.message,
  };
}

export async function resendVerificationEmail(
  payload: VerifyEmailFormValues,
): Promise<{ email: string; sent: boolean; message: string }> {
  const response = await apiPost<{ email: string; sent: boolean }>(
    '/api/auth/resend-verification',
    { email: payload.email.trim() },
  );

  return {
    ...response.data,
    message: response.message,
  };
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
  const response = await apiPost<{ user: AuthUserDTO; accessToken?: string }>('/api/auth/signin', {
    email: payload.email.trim(),
    password: payload.password,
  });

  setWebAccessToken(response.data.accessToken ?? null);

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
  try {
    await apiPost<null>('/api/auth/logout');
  } finally {
    setWebAccessToken(null);
  }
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
