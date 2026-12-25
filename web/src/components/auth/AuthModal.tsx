// [auth] Overlapping dual-glass authentication modal hosting Login, Sign Up, Forgot Password, and Email Verification

import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useOverlayBehavior } from '../../hooks';
import { BrandMarkIcon, MaterialIcon } from '../ui';
import { AUTH_VIEW_COPY, type AuthView } from './authTypes';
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
 * Overlapping Fluent Bloom glassmorphism modal featuring a recessed gradient welcome card
 * tucked behind an elevated translucent frosted-glass auth card.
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
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-secondary/30 backdrop-blur-md overflow-y-auto"
          >
            {/* Atmospheric Ambient Bloom Backdrop Orbs */}
            <div
              aria-hidden="true"
              className="pointer-events-none fixed -top-24 -left-24 w-96 h-96 rounded-full bg-bloom-blue/45 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none fixed -bottom-24 -right-24 w-96 h-96 rounded-full bg-bloom-cyan/40 blur-3xl"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[840px] max-h-[92dvh] overflow-y-auto my-auto grid grid-cols-1 md:grid-cols-12 items-stretch p-1"
            >
              {/* Recessed Left/Top Gradient Welcome Card */}
              <div className="auth-bloom-panel md:col-span-6 md:row-start-1 md:my-7 rounded-[28px] pt-6 pb-11 px-6 md:py-9 md:pl-8 md:pr-14 flex flex-col justify-between gap-6 text-on-primary">
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-surface/20 border border-surface/35 text-on-primary backdrop-blur-sm">
                      <BrandMarkIcon className="w-4 h-4" />
                    </span>
                    <span className="font-headline font-extrabold text-title-md tracking-[-0.02em] text-on-primary">
                      PatterSync
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close authentication modal"
                    className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface/20 border border-surface/35 text-on-primary hover:bg-surface/30 transition-colors duration-state-change"
                  >
                    <MaterialIcon name="close" className="text-[18px]" />
                  </button>
                </div>

                <div className="flex flex-col items-center md:items-start text-center md:text-left gap-2.5 my-auto py-2 md:py-4">
                  <h2 className="font-headline font-black text-3xl sm:text-[34px] sm:leading-[40px] tracking-[-0.025em] text-on-primary drop-shadow-sm text-balance">
                    {copy.welcomeTitle}
                  </h2>
                  <p className="font-body font-medium text-body-md text-on-primary/90 text-pretty max-w-xs">
                    {copy.welcomeSubtitle}
                  </p>
                </div>

                <div aria-hidden="true" className="hidden md:block text-xs font-mono text-on-primary/70">
                  Android &bull; Windows &bull; Local-First
                </div>
              </div>

              {/* Elevated Right/Bottom Overlapping Frosted Glass Form Card */}
              <section className="auth-glass-card md:col-span-7 md:col-start-6 md:row-start-1 -mt-6 md:mt-0 relative z-10 rounded-[28px] p-6 sm:p-8 lg:px-10 lg:py-9 flex flex-col justify-center">
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close authentication modal"
                  className="hidden md:inline-flex items-center justify-center w-9 h-9 rounded-full auth-pill-input text-on-surface hover:text-primary transition-colors duration-state-change absolute top-5 right-5"
                >
                  <MaterialIcon name="close" className="text-[18px]" />
                </button>

                {signedInEmail && onSignOut && view === 'signin' && (
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-emerald-container text-on-emerald-container font-body font-bold text-label-sm md:mr-8">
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
              </section>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

export default AuthModal;
