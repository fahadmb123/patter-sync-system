// [layout] Minimal startup Auth Gate splash screen shown while checking persisted session

import { m } from 'framer-motion';
import { memo } from 'react';
import { BrandLogo, GlassCard } from '../ui';

/**
 * Displays a compact frosted-glass loading indicator while mobile session credentials initialize.
 */
export const AuthSplash = memo(function AuthSplash() {
  return (
    <main className="relative z-10 min-h-[100dvh] w-full flex flex-col items-center justify-center pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] px-4">
      <m.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
      >
        <GlassCard
          as="section"
          variant="tier-2"
          aria-live="polite"
          aria-label="Restoring PatterSync session"
          className="rounded-[26px] px-8 py-7 flex flex-col items-center gap-4 min-w-[250px] text-center"
        >
          <BrandLogo />
          <div className="inline-flex items-center gap-2.5 text-label-sm text-on-surface-variant font-body font-semibold">
            <span
              className="w-4 h-4 rounded-full border-2 border-primary/30 border-t-primary animate-spin shrink-0"
              aria-hidden="true"
            />
            <span>Checking session...</span>
          </div>
        </GlassCard>
      </m.div>
    </main>
  );
});
