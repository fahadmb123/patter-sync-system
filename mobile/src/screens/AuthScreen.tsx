// [screens] Minimal locked mobile browser-redirect authentication gate

import { m } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { BlurredMobileBackdrop } from '../components/layout';
import { ActionButton, BrandLogo, GlassCard, MaterialIcon } from '../components/ui';
import { authBridge } from '../lib/bridge';

interface AuthScreenProps {
  errorMessage?: string | null;
  isCompletingAuth?: boolean;
  loginUrl?: string | null;
  canTryAgain?: boolean;
  onTryAgain?: () => Promise<unknown> | void;
  onOpenBrowserLogin?: () => Promise<boolean | unknown> | void;
  onCancelBrowserLogin?: () => void;
}

/**
 * Minimal locked mobile gate initiating browser sign-in and displaying waiting/retry controls.
 */
export function AuthScreen({
  errorMessage,
  isCompletingAuth = false,
  loginUrl = null,
  canTryAgain = false,
  onTryAgain,
  onOpenBrowserLogin,
  onCancelBrowserLogin,
}: AuthScreenProps) {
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
    void authBridge.openBrowserLogin().catch(() => {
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
      <BlurredMobileBackdrop />

      <main className="relative z-10 min-h-[100dvh] w-full overflow-y-auto flex flex-col items-center pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] px-4">
        <m.div
          initial={{ opacity: 0, scale: 0.97, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
          className="my-auto w-full max-w-[380px]"
        >
          <GlassCard
            as="section"
            variant="tier-2"
            aria-label="PatterSync mobile browser sign-in"
            className="relative overflow-hidden w-full rounded-[28px] bg-gradient-to-b from-surface/[0.88] via-surface/[0.78] to-surface/[0.70] backdrop-blur-2xl border border-surface/95 shadow-[inset_0_1px_2px_rgba(255,255,255,0.98),0_24px_64px_rgba(15,23,42,0.16)] flex flex-col text-center"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 inset-x-8 h-28 rounded-full bg-bloom-blue/40 blur-2xl"
            />

            <div className="relative z-10 px-6 pt-8 pb-6 flex flex-col items-center gap-3">
              <BrandLogo />
              <p className="font-body text-body-md text-on-surface-variant text-balance max-w-[26ch] leading-relaxed">
                Sign in to sync your phone and desktop
              </p>

              {errorMessage && (
                <div
                  role="alert"
                  className="w-full mt-1 rounded-xl bg-error-container text-on-error-container px-3.5 py-2.5 font-body text-label-sm font-semibold leading-relaxed break-words flex flex-col items-center gap-2"
                >
                  <span>{errorMessage}</span>
                  {canTryAgain && onTryAgain && (
                    <button
                      type="button"
                      onClick={() => void onTryAgain()}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-on-error-container/10 hover:bg-on-error-container/20 font-body text-label-sm font-bold text-on-error-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-error-container/40"
                    >
                      <MaterialIcon name="refresh" className="text-[15px]" />
                      <span>Try Again</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="relative z-10 px-6 py-5 bg-surface/[0.44] border-t border-surface/85 flex flex-col items-center gap-3">
              {!showWaiting ? (
                <>
                  <ActionButton
                    variant="primary"
                    size="lg"
                    className="w-full shadow-[0_14px_34px_rgba(29,78,216,0.34)]"
                    icon={<MaterialIcon name="open_in_new" className="text-[18px]" />}
                    onClick={launchBrowserLogin}
                  >
                    Sign in with Browser
                  </ActionButton>
                  <p className="font-body text-[12px] text-on-surface-variant/85 leading-relaxed max-w-[32ch]">
                    Opens PatterSync in your browser and returns automatically.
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
                        className="font-body text-label-sm font-bold text-primary hover:text-primary-hover underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm transition-colors duration-state-change"
                      >
                        Retry opening browser
                      </button>

                      {loginUrl && (
                        <button
                          type="button"
                          onClick={() => void authBridge.openExternalUrl(loginUrl)}
                          className="font-body text-label-sm font-bold text-on-surface hover:text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm transition-colors duration-state-change"
                        >
                          Open in Chrome
                        </button>
                      )}
                    </div>
                  )}

                  <p className="font-body text-[12px] text-on-surface-variant/85 leading-relaxed max-w-[32ch]">
                    Complete sign-in in Chrome to unlock PatterSync Mobile.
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
