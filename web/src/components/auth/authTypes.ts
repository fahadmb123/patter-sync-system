// [auth] Shared auth modal view types, validation helpers, and contextual copy

export type AuthView =
  | 'signin'
  | 'signup'
  | 'forgot-password'
  | 'verify-email'
  | 'reset-password';

export const AUTH_VIEW_COPY: Record<
  AuthView,
  { welcomeTitle: string; welcomeSubtitle: string }
> = {
  signin: {
    welcomeTitle: 'Welcome Back!',
    welcomeSubtitle:
      'To keep connected with PatterSync, please login with your personal account.',
  },
  signup: {
    welcomeTitle: 'Hello, Friend!',
    welcomeSubtitle:
      'Create your PatterSync account to sync Malayalam speech across Android and Windows.',
  },
  'forgot-password': {
    welcomeTitle: 'Recover Access',
    welcomeSubtitle:
      'Verify your email address so we can help you set a fresh password safely.',
  },
  'verify-email': {
    welcomeTitle: 'Check Inbox',
    welcomeSubtitle:
      'Enter the 6-digit verification code sent to confirm your password recovery request.',
  },
  'reset-password': {
    welcomeTitle: 'Almost Done',
    welcomeSubtitle:
      'Set a strong new password and return to PatterSync with your paired devices intact.',
  },
};

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function maskEmail(value: string): string {
  const trimmed = value.trim();
  const atIndex = trimmed.indexOf('@');
  if (atIndex <= 1) return trimmed || 'your email';
  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex);
  return `${local.slice(0, 2)}${'*'.repeat(Math.max(2, local.length - 2))}${domain}`;
}
