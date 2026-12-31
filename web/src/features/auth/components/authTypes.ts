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
      'Receive a secure reset link in your email to recover your PatterSync account',
    formTitle: 'Forgot Password',
    formSubtitle:
      'Enter your registered email to receive a reset link (valid for 15 minutes)',
  },
  'verify-email': {
    welcomeTitle: 'Check Inbox',
    welcomeSubtitle:
      'Open the verification link in your email to activate your PatterSync account',
    formTitle: 'Verify Email',
    formSubtitle:
      'Confirm your email address using the link sent to your inbox',
  },
  'reset-password': {
    welcomeTitle: 'Almost Done',
    welcomeSubtitle:
      'Choose a strong new password and sign right back into PatterSync',
    formTitle: 'New Password',
    formSubtitle: 'Set and confirm your replacement password',
  },
};
