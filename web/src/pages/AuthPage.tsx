// [pages] Dedicated full-screen overlapping dual-glass authentication pages

import { MotionConfig, motion } from 'framer-motion';
import { AmbientBackdrop } from '../components/layout';
import {
  AUTH_VIEW_COPY,
  ForgotPasswordView,
  ResetPasswordView,
  SignInView,
  SignUpView,
  VerifyEmailView,
  type AuthView,
} from '../components/auth';
import { BrandMarkIcon, MaterialIcon } from '../components/ui';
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
  onAuthenticated: (email: string) => void;
  onSignOut: () => void;
}

/**
 * Full-page Fluent Bloom glassmorphism screen serving Login (/login), Sign Up (/signup),
 * Forgot Password (/forgot-password), Email Verification (/verify-email), and Reset Password (/reset-password).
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
  onAuthenticated,
  onSignOut,
}: AuthPageProps) {
  const copy = AUTH_VIEW_COPY[view];

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-[100dvh] w-full overflow-x-clip flex flex-col auth-page-backdrop">
        <AmbientBackdrop />

        {/* Top Bar with PatterSync brand mark matching reference layout */}
        <header className="relative z-20 w-full max-w-[1280px] mx-auto px-5 sm:px-8 pt-6 pb-2 flex items-center justify-between gap-3">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex items-center gap-2.5 text-on-surface hover:opacity-90 transition-opacity"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl btn-sapphire bg-primary text-on-primary">
              <BrandMarkIcon className="w-4 h-4" />
            </span>
            <span className="font-headline font-black text-title-md tracking-[-0.02em] text-on-surface">
              PatterSync
            </span>
          </a>

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full glass-tier-3 font-body font-bold text-label-sm text-on-surface hover:text-primary transition-colors duration-state-change"
          >
            <MaterialIcon name="arrow_back" className="text-[16px]" />
            <span>Back to Home</span>
          </a>
        </header>

        {/* Centered Overlapping Dual-Glass Auth Card */}
        <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            className="w-full max-w-[860px] grid grid-cols-1 md:grid-cols-12 items-stretch"
          >
            {/* Recessed Shorter Fluent Bloom Gradient Welcome Card */}
            <div className="auth-bloom-panel md:col-span-6 md:row-start-1 md:my-9 rounded-[28px] pt-8 pb-12 px-6 md:py-14 md:pl-8 md:pr-24 flex flex-col justify-center items-center text-center gap-3 text-on-primary">
              <h1 className="font-headline font-black text-3xl sm:text-[34px] sm:leading-[40px] tracking-[-0.025em] text-on-primary drop-shadow-sm text-balance">
                {copy.welcomeTitle}
              </h1>
              <p className="font-body font-medium text-body-md text-on-primary/90 text-pretty max-w-[260px]">
                {copy.welcomeSubtitle}
              </p>
            </div>

            {/* Elevated Taller Overlapping Frosted-Glass Auth Card */}
            <section
              aria-label="Account authentication form"
              className="auth-glass-card md:col-span-7 md:col-start-6 md:row-start-1 -mt-6 md:mt-0 md:min-h-[450px] relative z-10 rounded-[28px] p-6 sm:p-9 lg:px-12 lg:py-10 flex flex-col justify-center"
            >
              {signedInEmail && view === 'signin' && (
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
              )}

              {view === 'signin' && (
                <SignInView
                  email={email}
                  onEmailChange={onEmailChange}
                  notice={notice}
                  onForgotPassword={() => {
                    onClearNotice();
                    onNavigate('/forgot-password');
                  }}
                  onSwitchToSignUp={() => {
                    onClearNotice();
                    onNavigate('/signup');
                  }}
                  onSuccess={onAuthenticated}
                />
              )}

              {view === 'signup' && (
                <SignUpView
                  email={email}
                  onEmailChange={onEmailChange}
                  onSwitchToSignIn={() => {
                    onClearNotice();
                    onNavigate('/login');
                  }}
                  onSuccess={onAuthenticated}
                />
              )}

              {view === 'forgot-password' && (
                <ForgotPasswordView
                  email={email}
                  onEmailChange={onEmailChange}
                  onBackToSignIn={() => onNavigate('/login')}
                  onCodeSent={() => onNavigate('/verify-email')}
                />
              )}

              {view === 'verify-email' && (
                <VerifyEmailView
                  email={email}
                  onChangeEmail={() => onNavigate('/forgot-password')}
                  onVerified={() => onNavigate('/reset-password')}
                />
              )}

              {view === 'reset-password' && (
                <ResetPasswordView
                  onBackToVerify={() => onNavigate('/verify-email')}
                  onPasswordUpdated={onPasswordUpdated}
                />
              )}
            </section>
          </motion.div>
        </main>

        <footer className="relative z-10 w-full py-4 px-4 text-center">
          <p className="font-body font-semibold text-label-sm text-on-surface-variant/85">
            PatterSync &bull; Open Source Malayalam Speech-to-Text Relay
          </p>
        </footer>
      </div>
    </MotionConfig>
  );
}

export default AuthPage;
