// [auth] Shared authentication view identifiers and contextual welcome panel copy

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
      'To keep connected with us please login with your personal information',
  },
  signup: {
    welcomeTitle: 'Hello, Friend!',
    welcomeSubtitle:
      'Enter your details and start syncing Malayalam speech across devices',
  },
  'forgot-password': {
    welcomeTitle: 'Recover Access',
    welcomeSubtitle:
      'Verify your email address so we can help you reset your password safely',
  },
  'verify-email': {
    welcomeTitle: 'Check Inbox',
    welcomeSubtitle:
      'Confirm the 6-digit verification code we sent for your password recovery',
  },
  'reset-password': {
    welcomeTitle: 'Almost Done',
    welcomeSubtitle:
      'Choose a strong new password and sign right back into PatterSync',
  },
};
