// [pages] Dedicated full-screen overlapping dual-glass authentication pages

import { MotionConfig, motion } from 'framer-motion';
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
 * Full-screen Fluent Bloom glassmorphism screen serving Login (/login), Sign Up (/signup),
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
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 film-grain opacity-70"
        />

        {/* Minimal Top Brand Lockup matching reference image top-left corner */}
        <header className="relative z-20 w-full max-w-[1360px] 2xl:max-w-[1640px] min-[1920px]:max-w-[1800px] mx-auto px-4 sm:px-8 2xl:px-12 pt-4 sm:pt-6 2xl:pt-8 flex items-center justify-between gap-2">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex items-center gap-2 sm:gap-2.5 text-on-primary hover:opacity-90 transition-opacity shrink-0"
          >
            <span className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 2xl:w-10 2xl:h-10 rounded-xl bg-surface/25 border border-surface/55 text-on-primary backdrop-blur-md shadow-sm">
              <BrandMarkIcon className="w-4 h-4 2xl:w-5 2xl:h-5" />
            </span>
            <span className="font-headline font-black text-sm sm:text-title-md 2xl:text-headline-md tracking-[-0.02em] text-on-primary drop-shadow-sm">
              PatterSync
            </span>
          </a>

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 2xl:px-5 py-1.5 2xl:py-2 rounded-full glass-tier-3 font-body font-bold text-[11px] sm:text-label-sm 2xl:text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            <MaterialIcon name="arrow_back" className="text-[14px] sm:text-[15px]" />
            <span>Back to Home</span>
          </a>
        </header>

        {/* Centered Overlapping Dual-Glass Stage: Left Shorter Gradient Panel -> Right Taller Frosted Card */}
        <main className="relative z-10 flex-1 flex items-center justify-center px-3.5 sm:px-6 lg:px-10 py-5 sm:py-10 2xl:py-14">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="w-full max-w-[440px] md:max-w-[840px] lg:max-w-[920px] xl:max-w-[1000px] 2xl:max-w-[1140px] min-[1920px]:max-w-[1260px] flex flex-col md:flex-row items-center justify-center"
          >
            {/* Left Recessed Gradient Card (shorter vertically, overlaps smoothly behind right card) */}
            <div className="auth-bloom-panel w-full md:w-[53%] md:min-h-[365px] lg:min-h-[395px] xl:min-h-[435px] 2xl:min-h-[500px] min-[1920px]:min-h-[550px] rounded-[22px] sm:rounded-[26px] 2xl:rounded-[32px] pt-6 pb-10 px-5 sm:pt-8 sm:pb-12 md:py-12 md:pl-8 md:pr-20 xl:pr-24 2xl:pr-28 flex flex-col justify-center items-center text-center gap-2.5 sm:gap-3.5 text-on-primary">
              <h1 className="font-headline font-black text-2xl sm:text-[34px] sm:leading-[40px] 2xl:text-[42px] 2xl:leading-[48px] min-[1920px]:text-[48px] min-[1920px]:leading-[54px] tracking-[-0.025em] text-on-primary drop-shadow-sm text-balance">
                {copy.welcomeTitle}
              </h1>
              <p className="font-body font-medium text-xs sm:text-body-md 2xl:text-[17px] text-on-primary/90 text-pretty max-w-[240px] sm:max-w-[260px] 2xl:max-w-[320px] leading-relaxed">
                {copy.welcomeSubtitle}
              </p>
            </div>

            {/* Right Elevated Translucent Frosted-Glass Form Card */}
            <section
              aria-label="Account authentication form"
              className="auth-glass-card w-full md:w-[53%] md:min-h-[435px] lg:min-h-[465px] xl:min-h-[515px] 2xl:min-h-[590px] min-[1920px]:min-h-[640px] -mt-5 sm:-mt-6 md:mt-0 md:-ml-14 xl:-ml-16 2xl:-ml-20 relative z-10 rounded-[22px] sm:rounded-[26px] 2xl:rounded-[32px] p-5 sm:p-9 lg:px-11 lg:py-9 xl:px-14 xl:py-11 2xl:px-16 2xl:py-14 flex flex-col justify-center"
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
                  email={email}
                  onBackToVerify={() => onNavigate('/verify-email')}
                  onPasswordUpdated={onPasswordUpdated}
                />
              )}
            </section>
          </motion.div>
        </main>
      </div>
    </MotionConfig>
  );
}

export default AuthPage;
