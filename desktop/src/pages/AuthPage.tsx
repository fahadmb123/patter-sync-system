// [pages] Minimal locked browser-redirect authentication gate

import { m } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { BlurredWorkspaceBackdrop } from '../components/layout';
import {
  ActionButton,
  BrandLogo,
  GlassCard,
  MaterialIcon,
} from '../components/ui';
import { bridge } from '../lib/bridge';

interface AuthPageProps {
  errorMessage?: string | null;
  isCompletingAuth?: boolean;
  canRetrySession?: boolean;
  canTryAgain?: boolean;
  onRetrySession?: () => Promise<unknown> | void;
  onTryAgain?: () => Promise<unknown> | void;
  onOpenBrowserLogin?: () => Promise<boolean | unknown> | void;
  onCancelBrowserLogin?: () => void;
}

/**
 * Minimal locked desktop gate initiating browser sign-in and displaying waiting/retry controls.
 */
export function AuthPage({
  errorMessage,
  isCompletingAuth = false,
  canRetrySession = false,
  canTryAgain = false,
  onRetrySession,
  onTryAgain,
  onOpenBrowserLogin,
  onCancelBrowserLogin,
}: AuthPageProps) {
  const [waitingForBrowser, setWaitingForBrowser] = useState(false);

  useEffect(() => {
    if (errorMessage) {
      setWaitingForBrowser(false);
    }
  }, [errorMessage]);

  const launchBrowserLogin = useCallback(() => {
    setWaitingForBrowser(true);
    if (onOpenBrowserLogin) {
      void Promise.resolve(onOpenBrowserLogin())
        .then((opened) => {
          if (opened === false) {
            setWaitingForBrowser(false);
          }
        })
        .catch(() => {
          setWaitingForBrowser(false);
        });
      return;
    }
    void bridge.openBrowserLogin().catch(() => {
      setWaitingForBrowser(false);
    });
  }, [onOpenBrowserLogin]);

  const handleCancel = useCallback(() => {
    setWaitingForBrowser(false);
    onCancelBrowserLogin?.();
  }, [onCancelBrowserLogin]);

  const showWaiting = waitingForBrowser || isCompletingAuth;

  return (
    <>
      <BlurredWorkspaceBackdrop />

      <main className="relative z-10 flex-1 min-h-0 w-full overflow-y-auto desktop-scroll flex flex-col items-center pt-16 sm:pt-20 2xl:pt-[88px] pb-6 sm:pb-gutter-xl px-4 sm:px-gutter-lg">
        <m.div
          initial={{ opacity: 0, scale: 0.97, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
          className="my-auto w-full max-w-[400px] sm:max-w-[424px] 2xl:max-w-[468px]"
        >
          <GlassCard
            as="section"
            variant="tier-2"
            aria-label="PatterSync browser sign-in"
            className="relative overflow-hidden w-full rounded-[28px] 2xl:rounded-[34px] bg-gradient-to-b from-surface/[0.86] via-surface/[0.76] to-surface/[0.68] backdrop-blur-2xl border border-surface/95 shadow-[inset_0_1px_2px_rgba(255,255,255,0.98),0_28px_80px_rgba(15,23,42,0.18)] flex flex-col text-center"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 inset-x-10 h-32 rounded-full bg-bloom-blue/40 blur-2xl"
            />

            <div className="relative z-10 px-7 pt-9 pb-7 sm:px-9 sm:pt-10 sm:pb-8 flex flex-col items-center gap-3.5">
              <BrandLogo size="lg" />
              <p className="font-body text-body-md sm:text-[15px] text-on-surface-variant text-balance max-w-[28ch] leading-relaxed">
                Sign in to sync your phone and desktop
              </p>

              {errorMessage && (
                <div
                  role="alert"
                  className="w-full mt-1 rounded-xl bg-error-container text-on-error-container px-4 py-2.5 font-body text-label-sm font-medium leading-relaxed break-words flex flex-col items-center gap-2"
                >
                  <span>{errorMessage}</span>
                  {canTryAgain && onTryAgain && (
                    <button
                      type="button"
                      onClick={() => void onTryAgain()}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-on-error-container/10 hover:bg-on-error-container/20 font-body text-label-sm font-semibold text-on-error-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-error-container/40"
                    >
                      <MaterialIcon name="refresh" className="text-[15px]" />
                      <span>Try Again</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="relative z-10 px-7 py-6 sm:px-9 sm:py-7 bg-surface/[0.42] border-t border-surface/85 flex flex-col items-center gap-3.5">
              {!showWaiting ? (
                <>
                  {canRetrySession && onRetrySession && (
                    <ActionButton
                      variant="glass"
                      size="md"
                      className="w-full"
                      icon={<MaterialIcon name="refresh" className="text-[18px]" />}
                      onClick={() => void onRetrySession()}
                    >
                      Retry Saved Session
                    </ActionButton>
                  )}
                  <ActionButton
                    variant="primary"
                    size="lg"
                    className="w-full shadow-[0_14px_34px_rgba(29,78,216,0.34)]"
                    icon={<MaterialIcon name="open_in_new" className="text-[18px]" />}
                    onClick={launchBrowserLogin}
                  >
                    Sign in with Browser
                  </ActionButton>
                  <p className="font-body text-[12px] text-on-surface-variant/85 leading-relaxed max-w-[34ch]">
                    Opens PatterSync in your default browser and returns here automatically.
                  </p>
                </>
              ) : (
                <>
                  <ActionButton
                    variant="primary"
                    size="lg"
                    disabled
                    className="w-full disabled:opacity-95 shadow-[0_14px_34px_rgba(29,78,216,0.28)]"
                    icon={
                      <span
                        className="w-4 h-4 rounded-full border-2 border-on-primary/35 border-t-on-primary animate-spin shrink-0"
                        aria-hidden="true"
                      />
                    }
                  >
                    {isCompletingAuth ? 'Completing sign-in…' : 'Waiting for browser sign-in…'}
                  </ActionButton>

                  {!isCompletingAuth && (
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-0.5">
                      <ActionButton variant="glass" size="xs" onClick={handleCancel}>
                        Cancel
                      </ActionButton>

                      <button
                        type="button"
                        onClick={launchBrowserLogin}
                        className="font-body text-label-sm font-semibold text-primary hover:text-primary-hover underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm transition-colors duration-state-change"
                      >
                        Retry opening browser
                      </button>
                    </div>
                  )}

                  <p className="font-body text-[12px] text-on-surface-variant/85 leading-relaxed max-w-[34ch]">
                    {isCompletingAuth
                      ? 'Verifying browser authorization code with PatterSync server.'
                      : 'Finish signing in within your browser window to unlock PatterSync Desktop.'}
                  </p>
                </>
              )}
            </div>
          </GlassCard>
        </m.div>
      </main>
    </>
  );
}
