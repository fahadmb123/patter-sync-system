import { useCallback } from 'react';
import {
  AUTH_VIEW_META,
  ForgotPasswordForm,
  ResetPasswordForm,
  SignInForm,
  SignUpForm,
  VerifyEmailForm,
  type AuthView,
} from '../components/auth';
import { AuthLayout } from '../components/layout';
import type { AppRoute, NavigateOptions } from '../routes';

interface AuthPageProps {
  view: AuthView;
  email: string;
  notice: string | null;
  onEmailChange: (next: string) => void;
  onNavigate: (route: AppRoute, options?: NavigateOptions) => void;
  onClearNotice: () => void;
  onCodeSent: () => void;
  onOtpVerified: () => void;
  onPasswordUpdated: () => void;
  onRegistered: (email: string) => void;
  onAuthenticated: (email: string) => void;
}

export function AuthPage({
  view,
  email,
  notice,
  onEmailChange,
  onNavigate,
  onClearNotice,
  onCodeSent,
  onOtpVerified,
  onPasswordUpdated,
  onRegistered,
  onAuthenticated,
}: AuthPageProps) {
  const meta = AUTH_VIEW_META[view];

  const openRoute = useCallback(
    (route: AppRoute, clearNotice = false) => {
      if (clearNotice) onClearNotice();
      onNavigate(route);
    },
    [onClearNotice, onNavigate],
  );

  const formByView: Record<AuthView, () => JSX.Element> = {
    signin: () => (
      <SignInForm
        email={email}
        onEmailChange={onEmailChange}
        notice={notice}
        onForgotPassword={() => openRoute('/forgot-password', true)}
        onSwitchToSignUp={() => openRoute('/signup', true)}
        onSuccess={onAuthenticated}
      />
    ),
    signup: () => (
      <SignUpForm
        email={email}
        onEmailChange={onEmailChange}
        onSwitchToSignIn={() => openRoute('/login', true)}
        onSuccess={onRegistered}
      />
    ),
    'forgot-password': () => (
      <ForgotPasswordForm
        email={email}
        onEmailChange={onEmailChange}
        onBackToSignIn={() => openRoute('/login')}
        onCodeSent={onCodeSent}
      />
    ),
    'verify-email': () => (
      <VerifyEmailForm
        email={email}
        onChangeEmail={() => openRoute('/forgot-password')}
        onVerified={onOtpVerified}
      />
    ),
    'reset-password': () => (
      <ResetPasswordForm
        email={email}
        onBackToVerify={() => openRoute('/verify-email')}
        onPasswordUpdated={onPasswordUpdated}
      />
    ),
  };

  return (
    <AuthLayout
      viewKey={view}
      welcomeTitle={meta.welcomeTitle}
      welcomeSubtitle={meta.welcomeSubtitle}
      formTitle={meta.formTitle}
      formSubtitle={meta.formSubtitle}
      onBackHome={() => openRoute('/')}
    >
      {formByView[view]()}
    </AuthLayout>
  );
}

export default AuthPage;
