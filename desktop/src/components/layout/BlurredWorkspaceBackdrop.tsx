// [layout] Non-interactive blurred workspace silhouette behind the locked sign-in gate

import { memo } from 'react';

const PREVIEW_WAVE_BARS = [
  0.35, 0.55, 0.85, 0.65, 1, 0.72, 0.48, 0.9, 0.6, 0.4, 0.78, 0.52,
] as const;

/**
 * Purely decorative blurred workspace silhouette giving Epic-style frosted glass depth
 * without mounting real authenticated views, controls, or user data.
 */
export const BlurredWorkspaceBackdrop = memo(function BlurredWorkspaceBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden"
    >
      <div className="w-full h-full pt-16 sm:pt-20 2xl:pt-[88px] px-2.5 sm:px-gutter-md 2xl:px-5 pb-2.5 sm:pb-gutter-md 2xl:pb-5 flex flex-col-reverse sm:flex-row gap-2.5 sm:gap-gutter-md 2xl:gap-5 blur-[5px] sm:blur-[7px] scale-[1.01] opacity-95">
        <div className="hidden sm:flex w-[68px] lg:w-[224px] xl:w-[248px] 2xl:w-[272px] shrink-0 rounded-xl glass-tier-1 p-3 lg:p-4 flex-col justify-between">
          <div className="flex flex-col gap-2.5">
            <div className="h-10 rounded-md bg-surface/85 border border-surface/90 shadow-sm flex items-center px-3 gap-2.5">
              <span className="w-4 h-4 rounded-full bg-primary/45 shrink-0" />
              <span className="hidden lg:block h-2.5 w-20 rounded-full bg-primary/35" />
            </div>
            <div className="h-10 rounded-md bg-surface/35 flex items-center px-3 gap-2.5">
              <span className="w-4 h-4 rounded-full bg-on-surface/20 shrink-0" />
              <span className="hidden lg:block h-2.5 w-16 rounded-full bg-on-surface/15" />
            </div>
            <div className="h-10 rounded-md bg-surface/35 flex items-center px-3 gap-2.5">
              <span className="w-4 h-4 rounded-full bg-on-surface/20 shrink-0" />
              <span className="hidden lg:block h-2.5 w-14 rounded-full bg-on-surface/15" />
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="h-12 rounded-md glass-tier-3 px-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald/75 shrink-0" />
              <span className="hidden lg:block h-2.5 w-24 rounded-full bg-on-surface/15" />
            </div>
            <div className="h-9 px-2 flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-surface/75 shrink-0" />
              <span className="hidden lg:block h-2.5 w-20 rounded-full bg-on-surface/15" />
            </div>
          </div>
        </div>

        <div className="flex-1 min-w-0 flex flex-col gap-4 py-1.5">
          <div className="flex items-center justify-between gap-4 px-1">
            <div className="h-8 w-36 rounded-full bg-on-surface/15" />
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-56 rounded-full glass-tier-3 px-1.5 flex items-center gap-1.5">
                <span className="h-7 w-16 rounded-full bg-primary/80" />
                <span className="h-7 w-16 rounded-full bg-surface/40" />
                <span className="h-7 w-14 rounded-full bg-surface/40" />
              </div>
              <div className="h-8 w-24 rounded-full bg-emerald-container/80" />
            </div>
          </div>

          <div className="relative flex-1 rounded-xl glass-tier-2 overflow-hidden p-6 sm:p-10 flex flex-col items-center justify-between">
            <div className="w-full flex items-center justify-between">
              <div className="h-7 w-32 rounded-full bg-emerald-container/80" />
              <div className="h-7 w-24 rounded-full glass-tier-3" />
            </div>

            <div className="flex flex-col items-center gap-5 my-auto">
              <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full flex items-center justify-center">
                <span className="absolute inset-0 rounded-full bg-bloom-blue/55 blur-xl" />
                <span className="w-24 h-24 rounded-full gemini-live-orb" />
              </div>

              <div className="h-8 rounded-full glass-tier-3 px-4 flex items-center gap-1.5">
                {PREVIEW_WAVE_BARS.map((heightRatio, idx) => (
                  <span
                    key={idx}
                    style={{ transform: `scaleY(${heightRatio})` }}
                    className="w-1 h-5 rounded-full bg-primary/65"
                  />
                ))}
              </div>

              <div className="flex flex-col items-center gap-2.5 pt-1">
                <span className="h-4 w-64 sm:w-96 rounded-full bg-on-surface/20" />
                <span className="h-4 w-48 sm:w-72 rounded-full bg-on-surface/15" />
              </div>
            </div>

            <div className="h-10 w-72 rounded-full glass-tier-3" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-52 gemini-bottom-aura" />
          </div>
        </div>
      </div>

      <div className="absolute inset-0 bg-background/15 backdrop-blur-[2px]" />
    </div>
  );
});
