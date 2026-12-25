// [auth] Liquid-glass authentication modal hosting Sign In, Sign Up, Forgot Password, and Email Verification

import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useOverlayBehavior } from '../../hooks';
import { BrandLogo, MaterialIcon, SegmentedTabs } from '../ui';
import { AUTH_TABS, AUTH_VIEW_COPY, type AuthView } from './authTypes';
import { ForgotPasswordView } from './ForgotPasswordView';
import { ResetPasswordView } from './ResetPasswordView';
import { SignInView } from './SignInView';
import { SignUpView } from './SignUpView';
import { VerifyEmailView } from './VerifyEmailView';

interface AuthModalProps {
  open: boolean;
  initialView?: AuthView;
  signedInEmail?: string | null;
  onClose: () => void;
  onAuthenticated: (email: string) => void;
  onSignOut?: () => void;
}

/**
 * Accessible frosted-glass modal presenting Sign In, Sign Up, Forgot Password,
 * forgot-password Email Verification, and Reset Password views.
 */
export function AuthModal({
  open,
  initialView = 'signin',
  signedInEmail,
  onClose,
  onAuthenticated,
  onSignOut,
}: AuthModalProps) {
  const [view, setView] = useState<AuthView>(initialView);
  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  useOverlayBehavior(open, onClose);

  useEffect(() => {
    if (open) {
      setView(initialView);
      setNotice(null);
    }
  }, [initialView, open]);

  const copy = AUTH_VIEW_COPY[view];
  const isPrimaryTab = view === 'signin' || view === 'signup';

  function handleAuthSuccess(authedEmail: string) {
    onAuthenticated(authedEmail);
    onClose();
  }

  function handlePasswordUpdated() {
    setView('signin');
    setNotice('Email verified and password updated. You can now sign in.');
  }

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="PatterSync account authentication"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-secondary/35 backdrop-blur-md overflow-y-auto"
          >
            <motion.section
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[880px] max-h-[92dvh] overflow-y-auto rounded-2xl glass-tier-2 grid grid-cols-1 md:grid-cols-12 shadow-2xl my-auto"
            >
              {/* Left Fluent Bloom Architectural Showcase Panel */}
              <div className="md:col-span-5 bg-section-bloom border-b md:border-b-0 md:border-r border-surface/80 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="flex items-center justify-between gap-3">
                  <BrandLogo />
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close authentication modal"
                    className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full glass-tier-3 text-on-surface hover:text-primary transition-colors duration-state-change"
                  >
                    <MaterialIcon name="close" className="text-[18px]" />
                  </button>
                </div>

                <div className="flex flex-col gap-2.5 my-auto py-1 md:py-4">
                  <span className="self-start px-3 py-1 rounded-full glass-tier-3 font-body font-bold text-label-sm text-primary">
                    {copy.badge}
                  </span>
                  <h2 className="font-headline font-black text-2xl sm:text-headline-lg text-on-surface tracking-[-0.025em] text-balance">
                    {copy.title}
                  </h2>
                  <p className="font-body font-semibold text-body-md text-on-surface-variant text-pretty">
                    {copy.subtitle}
                  </p>
                </div>

                <div aria-hidden="true" className="hidden md:block w-full pt-2">
                  <svg className="w-full h-20 text-primary" viewBox="0 0 360 88" fill="none">
                    <path
                      d="M0 58C48 20 96 80 144 44C192 8 240 72 288 40C320 18 344 38 360 48V88H0V58Z"
                      fill="currentColor"
                      fillOpacity="0.12"
                    />
                    <path
                      d="M0 50C56 14 112 74 168 38C224 4 280 66 360 32"
                      stroke="currentColor"
                      strokeOpacity="0.45"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M0 66C64 34 120 80 184 52C248 22 300 70 360 52"
                      stroke="currentColor"
                      strokeOpacity="0.22"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </div>

              {/* Right Interactive Auth Flow Panel */}
              <div className="md:col-span-7 relative p-6 sm:p-8 flex flex-col justify-center gap-5 bg-surface/[0.28]">
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close authentication modal"
                  className="hidden md:inline-flex items-center justify-center w-9 h-9 rounded-full glass-tier-3 text-on-surface hover:text-primary transition-colors duration-state-change absolute top-5 right-5"
                >
                  <MaterialIcon name="close" className="text-[18px]" />
                </button>

                {isPrimaryTab && (
                  <div className="md:pr-11 flex flex-col gap-3">
                    {signedInEmail && onSignOut && (
                      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-emerald-container text-on-emerald-container font-body font-bold text-label-sm">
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
                    <SegmentedTabs
                      options={AUTH_TABS}
                      value={view}
                      onChange={(next) => {
                        setNotice(null);
                        setView(next);
                      }}
                      ariaLabel="Authentication mode"
                      fullWidth
                    />
                  </div>
                )}

                {view === 'signin' && (
                  <SignInView
                    email={email}
                    onEmailChange={setEmail}
                    notice={notice}
                    onForgotPassword={() => {
                      setNotice(null);
                      setView('forgot-password');
                    }}
                    onSwitchToSignUp={() => {
                      setNotice(null);
                      setView('signup');
                    }}
                    onSuccess={handleAuthSuccess}
                  />
                )}

                {view === 'signup' && (
                  <SignUpView
                    email={email}
                    onEmailChange={setEmail}
                    onSwitchToSignIn={() => {
                      setNotice(null);
                      setView('signin');
                    }}
                    onSuccess={handleAuthSuccess}
                  />
                )}

                {view === 'forgot-password' && (
                  <ForgotPasswordView
                    email={email}
                    onEmailChange={setEmail}
                    onBackToSignIn={() => setView('signin')}
                    onCodeSent={() => setView('verify-email')}
                  />
                )}

                {view === 'verify-email' && (
                  <VerifyEmailView
                    email={email}
                    onChangeEmail={() => setView('forgot-password')}
                    onVerified={() => setView('reset-password')}
                  />
                )}

                {view === 'reset-password' && (
                  <ResetPasswordView
                    onBackToVerify={() => setView('verify-email')}
                    onPasswordUpdated={handlePasswordUpdated}
                  />
                )}
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

export default AuthModal;
