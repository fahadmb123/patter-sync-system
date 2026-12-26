// [pages] Minimal locked browser-redirect authentication gate

import { m } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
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
  onOpenBrowserLogin?: () => Promise<unknown> | void;
  onCancelBrowserLogin?: () => void;
}

/**
 * Minimal locked desktop gate initiating browser sign-in and displaying waiting/retry controls.
 */
export function AuthPage({
  errorMessage,
  isCompletingAuth = false,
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
      void onOpenBrowserLogin();
      return;
    }
    void bridge.openBrowserLogin();
  }, [onOpenBrowserLogin]);

  const handleCancel = useCallback(() => {
    setWaitingForBrowser(false);
    onCancelBrowserLogin?.();
  }, [onCancelBrowserLogin]);

  const showWaiting = waitingForBrowser || isCompletingAuth;

  return (
    <main className="relative z-10 min-h-screen w-full flex items-center justify-center pt-20 2xl:pt-[88px] pb-gutter-xl px-4 sm:px-gutter-lg">
      <m.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        className="w-full max-w-[440px] sm:max-w-[460px] 2xl:max-w-[500px]"
      >
        <GlassCard
          as="section"
          variant="tier-2"
          aria-label="PatterSync browser sign-in"
          className="w-full rounded-2xl 2xl:rounded-[34px] p-8 sm:p-10 2xl:p-12 flex flex-col items-center text-center gap-6"
        >
          <div className="flex flex-col items-center gap-3">
            <BrandLogo size="lg" />
            <p className="font-body text-body-md sm:text-body-lg text-on-surface-variant text-balance">
              Sign in to sync your phone and desktop
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="w-full rounded-xl bg-error-container text-on-error-container px-4 py-2.5 font-body text-label-sm font-medium"
            >
              {errorMessage}
            </div>
          )}

          <div className="w-full flex flex-col items-center gap-3">
            {!showWaiting ? (
              <>
                <ActionButton
                  variant="primary"
                  size="lg"
                  className="w-full"
                  icon={<MaterialIcon name="open_in_new" className="text-[18px]" />}
                  onClick={launchBrowserLogin}
                >
                  Sign in with Browser
                </ActionButton>
                <p className="font-body text-label-sm text-on-surface-variant/85 leading-relaxed">
                  Opens PatterSync in your default browser and returns here automatically.
                </p>
              </>
            ) : (
              <>
                <ActionButton
                  variant="primary"
                  size="lg"
                  disabled
                  className="w-full disabled:opacity-90"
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
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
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

                <p className="font-body text-label-sm text-on-surface-variant/85 leading-relaxed">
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
  );
}
