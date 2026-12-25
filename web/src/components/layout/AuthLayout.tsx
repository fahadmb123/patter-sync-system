// [layout] Persistent dual-glass authentication layout keeping chrome mounted while only forms swap

import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { BrandMarkIcon, MaterialIcon } from '../ui';

interface AuthLayoutProps {
  /** Key identifying the active auth step so only inner copy and form animate on change. */
  viewKey: string;
  welcomeTitle: string;
  welcomeSubtitle: string;
  formTitle: string;
  formSubtitle: string;
  onBackHome: () => void;
  topBanner?: ReactNode;
  children: ReactNode;
}

/**
 * Full-screen Fluent Bloom dual-glass shell shared across every authentication route.
 * Keeps the backdrop, header bar, welcome card, and frosted-glass card mounted continuously.
 */
export function AuthLayout({
  viewKey,
  welcomeTitle,
  welcomeSubtitle,
  formTitle,
  formSubtitle,
  onBackHome,
  topBanner,
  children,
}: AuthLayoutProps) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-[100dvh] w-full overflow-x-clip flex flex-col auth-page-backdrop">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 film-grain opacity-70"
        />

        {/* Persistent Top Brand Header & Home Return */}
        <header className="relative z-20 w-full max-w-[1360px] 2xl:max-w-[1640px] min-[1920px]:max-w-[1800px] mx-auto px-4 sm:px-8 2xl:px-12 pt-4 sm:pt-6 2xl:pt-8 flex items-center justify-between gap-2">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onBackHome();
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
              onBackHome();
            }}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 lg:px-5 2xl:px-7 py-1.5 2xl:py-2 rounded-full glass-tier-3 font-body font-bold text-[11px] sm:text-label-sm 2xl:text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            <MaterialIcon name="arrow_back" className="text-[14px] sm:text-[15px]" />
            <span>Back to Home</span>
          </a>
        </header>

        {/* Persistent Overlapping Dual-Glass Stage */}
        <main className="relative z-10 flex-1 flex items-center justify-center px-3.5 sm:px-6 lg:px-10 py-5 sm:py-10 2xl:py-14">
          <div className="w-full max-w-[440px] md:max-w-[840px] lg:max-w-[920px] xl:max-w-[1000px] 2xl:max-w-[1140px] min-[1920px]:max-w-[1260px] flex flex-col md:flex-row items-center justify-center">
            {/* Persistent Left Bloom Gradient Panel — only copy cross-fades */}
            <div className="auth-bloom-panel w-full md:w-[53%] md:min-h-[365px] lg:min-h-[395px] xl:min-h-[435px] 2xl:min-h-[500px] min-[1920px]:min-h-[550px] rounded-[22px] sm:rounded-[26px] 2xl:rounded-[32px] pt-6 pb-10 px-5 sm:pt-8 sm:pb-12 md:py-12 md:pl-8 md:pr-20 xl:pr-24 2xl:pr-28 flex flex-col justify-center items-center text-center text-on-primary">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={viewKey}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  className="flex flex-col items-center gap-2.5 sm:gap-3.5"
                >
                  <h1 className="font-headline font-black text-2xl sm:text-[34px] sm:leading-[40px] 2xl:text-[42px] 2xl:leading-[48px] min-[1920px]:text-[48px] min-[1920px]:leading-[54px] tracking-[-0.025em] text-on-primary drop-shadow-sm text-balance">
                    {welcomeTitle}
                  </h1>
                  <p className="font-body font-medium text-xs sm:text-body-md 2xl:text-[17px] text-on-primary/90 text-pretty max-w-[240px] sm:max-w-[260px] 2xl:max-w-[320px] leading-relaxed">
                    {welcomeSubtitle}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Persistent Right Frosted-Glass Card — only header + active form swap */}
            <section
              aria-label="Account authentication form"
              className="auth-glass-card w-full md:w-[53%] md:min-h-[435px] lg:min-h-[465px] xl:min-h-[515px] 2xl:min-h-[590px] min-[1920px]:min-h-[640px] -mt-5 sm:-mt-6 md:mt-0 md:-ml-14 xl:-ml-16 2xl:-ml-20 relative z-10 rounded-[22px] sm:rounded-[26px] 2xl:rounded-[32px] p-5 sm:p-9 lg:px-11 lg:py-9 xl:px-14 xl:py-11 2xl:px-16 2xl:py-14 flex flex-col justify-center"
            >
              {topBanner}

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={viewKey}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  className="flex flex-col gap-3.5 sm:gap-4 2xl:gap-5"
                >
                  <div className="flex flex-col items-center text-center gap-1 pb-1 2xl:pb-2">
                    <h2 className="font-headline font-black text-2xl sm:text-headline-lg 2xl:text-[38px] 2xl:leading-[44px] tracking-[-0.025em] text-on-surface">
                      {formTitle}
                    </h2>
                    <p className="font-body font-medium text-label-sm 2xl:text-body-md text-on-surface-variant text-pretty max-w-xs 2xl:max-w-sm">
                      {formSubtitle}
                    </p>
                  </div>

                  {children}
                </motion.div>
              </AnimatePresence>
            </section>
          </div>
        </main>
      </div>
    </MotionConfig>
  );
}
