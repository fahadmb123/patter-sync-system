import { useCallback } from 'react';
import type { AppRoute, NavigateOptions } from '../../../app/router';
import {
  AUTH_VIEW_META,
  AuthLayout,
  ForgotPasswordForm,
  ResetPasswordForm,
  SignInForm,
  SignUpForm,
  VerifyEmailForm,
  type AuthView,
} from '../components';

interface AuthPageProps {
  view: AuthView;
  email: string;
  actionToken: string;
  notice: string | null;
  onEmailChange: (next: string) => void;
  onNavigate: (route: AppRoute, options?: NavigateOptions) => void;
  onClearNotice: () => void;
  onEmailVerified: (verifiedEmail: string) => void;
  onNeedsVerification: (targetEmail: string) => void;
  onPasswordUpdated: () => void;
  onRegistered: (email: string) => void;
  onAuthenticated: (email: string) => void;
}

export function AuthPage({
  view,
  email,
  actionToken,
  notice,
  onEmailChange,
  onNavigate,
  onClearNotice,
  onEmailVerified,
  onNeedsVerification,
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
        onNeedsVerification={onNeedsVerification}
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
      />
    ),
    'verify-email': () => (
      <VerifyEmailForm
        email={email}
        token={actionToken}
        onEmailChange={onEmailChange}
        onBackToLogin={() => openRoute('/login')}
        onVerified={onEmailVerified}
      />
    ),
    'reset-password': () => (
      <ResetPasswordForm
        token={actionToken}
        onRequestNewLink={() => onNavigate('/forgot-password')}
        onBackToLogin={() => onNavigate('/login')}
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
