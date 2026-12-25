// [auth] Unified authentication view identifiers and layout copy metadata

export type AuthView =
  | 'signin'
  | 'signup'
  | 'forgot-password'
  | 'verify-email'
  | 'reset-password';

export interface AuthViewMeta {
  welcomeTitle: string;
  welcomeSubtitle: string;
  formTitle: string;
  formSubtitle: string;
}

export const AUTH_VIEW_META: Record<AuthView, AuthViewMeta> = {
  signin: {
    welcomeTitle: 'Welcome Back!',
    welcomeSubtitle:
      'To keep connected with us please login with your personal information',
    formTitle: 'Login',
    formSubtitle: 'Sign in to your account',
  },
  signup: {
    welcomeTitle: 'Hello, Friend!',
    welcomeSubtitle:
      'Enter your details and start syncing Malayalam speech across devices',
    formTitle: 'Sign Up',
    formSubtitle: 'Create your PatterSync account',
  },
  'forgot-password': {
    welcomeTitle: 'Recover Access',
    welcomeSubtitle:
      'Verify your email address so we can help you reset your password safely',
    formTitle: 'Forgot Password',
    formSubtitle:
      'Enter your registered email to receive a 6-digit verification code',
  },
  'verify-email': {
    welcomeTitle: 'Check Inbox',
    welcomeSubtitle:
      'Confirm the 6-digit verification code we sent for your password recovery',
    formTitle: 'Verify Email',
    formSubtitle: 'Enter the 6-digit verification code sent to your email',
  },
  'reset-password': {
    welcomeTitle: 'Almost Done',
    welcomeSubtitle:
      'Choose a strong new password and sign right back into PatterSync',
    formTitle: 'New Password',
    formSubtitle: 'Set and confirm your replacement password',
  },
};
