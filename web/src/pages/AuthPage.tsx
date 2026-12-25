// [pages] Renders persistent AuthLayout and swaps only the active React form component per route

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
import type { AppRoute } from '../hooks';

interface AuthPageProps {
  view: AuthView;
  email: string;
  notice: string | null;
  signedInEmail: string | null;
  onEmailChange: (next: string) => void;
  onNavigate: (route: AppRoute) => void;
  onClearNotice: () => void;
  onPasswordUpdated: () => void;
  onRegistered: (email: string) => void;
  onAuthenticated: (email: string) => void;
  onSignOut: () => void;
}

/**
 * Coordinates active auth route transitions inside a single persistent AuthLayout shell.
 * Only the form slot inside the right frosted-glass card changes across auth flows.
 */
export function AuthPage({
  view,
  email,
  notice,
  signedInEmail,
  onEmailChange,
  onNavigate,
  onClearNotice,
  onPasswordUpdated,
  onRegistered,
  onAuthenticated,
  onSignOut,
}: AuthPageProps) {
  const meta = AUTH_VIEW_META[view];

  function openRoute(route: AppRoute, clearNotice = false) {
    if (clearNotice) onClearNotice();
    onNavigate(route);
  }

  function renderActiveForm() {
    switch (view) {
      case 'signin':
        return (
          <SignInForm
            email={email}
            onEmailChange={onEmailChange}
            notice={notice}
            onForgotPassword={() => openRoute('/forgot-password', true)}
            onSwitchToSignUp={() => openRoute('/signup', true)}
            onSuccess={onAuthenticated}
          />
        );
      case 'signup':
        return (
          <SignUpForm
            email={email}
            onEmailChange={onEmailChange}
            onSwitchToSignIn={() => openRoute('/login', true)}
            onSuccess={onRegistered}
          />
        );
      case 'forgot-password':
        return (
          <ForgotPasswordForm
            email={email}
            onEmailChange={onEmailChange}
            onBackToSignIn={() => openRoute('/login')}
            onCodeSent={() => openRoute('/verify-email')}
          />
        );
      case 'verify-email':
        return (
          <VerifyEmailForm
            email={email}
            onChangeEmail={() => openRoute('/forgot-password')}
            onVerified={() => openRoute('/reset-password')}
          />
        );
      case 'reset-password':
        return (
          <ResetPasswordForm
            email={email}
            onBackToVerify={() => openRoute('/verify-email')}
            onPasswordUpdated={onPasswordUpdated}
          />
        );
    }
  }

  const sessionBanner =
    signedInEmail && view === 'signin' ? (
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-emerald-container text-on-emerald-container font-body font-bold text-label-sm">
        <span className="truncate">Active: {signedInEmail}</span>
        <button
          type="button"
          onClick={onSignOut}
          className="underline hover:opacity-80 shrink-0"
        >
          Sign out
        </button>
      </div>
    ) : null;

  return (
    <AuthLayout
      viewKey={view}
      welcomeTitle={meta.welcomeTitle}
      welcomeSubtitle={meta.welcomeSubtitle}
      formTitle={meta.formTitle}
      formSubtitle={meta.formSubtitle}
      onBackHome={() => openRoute('/')}
      topBanner={sessionBanner}
    >
      {renderActiveForm()}
    </AuthLayout>
  );
}

export default AuthPage;
