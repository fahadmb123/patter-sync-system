// [auth] Shared auth modal view types, validation helpers, and contextual copy

import type { TabOption } from '../ui';

export type AuthView =
  | 'signin'
  | 'signup'
  | 'forgot-password'
  | 'verify-email'
  | 'reset-password';

export type PrimaryAuthTab = 'signin' | 'signup';

export const AUTH_TABS: TabOption<PrimaryAuthTab>[] = [
  { id: 'signin', label: 'Sign In' },
  { id: 'signup', label: 'Create Account' },
];

export const AUTH_VIEW_COPY: Record<
  AuthView,
  { badge: string; title: string; subtitle: string }
> = {
  signin: {
    badge: 'PatterSync Account',
    title: 'Welcome back.',
    subtitle:
      'Sign in to manage paired Android-to-Windows devices and sync preferences.',
  },
  signup: {
    badge: 'Get Started Free',
    title: 'Voice to Script.',
    subtitle:
      'Create your PatterSync account for seamless Malayalam Unicode and Karthika workflows.',
  },
  'forgot-password': {
    badge: 'Account Recovery',
    title: 'Recover access.',
    subtitle:
      'Request a 6-digit verification code to confirm ownership of your email address.',
  },
  'verify-email': {
    badge: 'Email Verification',
    title: 'Verify your inbox.',
    subtitle:
      'Enter the 6-digit verification code sent for your password reset request.',
  },
  'reset-password': {
    badge: 'Set New Password',
    title: 'Create a new key.',
    subtitle:
      'Your email is verified. Choose a strong password to finish recovering your account.',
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
