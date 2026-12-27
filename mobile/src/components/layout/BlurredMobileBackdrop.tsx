// [layout] Non-interactive blurred mobile silhouette behind the locked sign-in gate

import { memo } from 'react';

const PREVIEW_LEVEL_BARS = [
  0.35, 0.55, 0.85, 0.65, 1, 0.72, 0.48, 0.9, 0.6, 0.4,
] as const;

/**
 * Decorative blurred workspace preview providing frosted depth behind the mobile auth gate
 * without mounting authenticated screens, controls, or local transcript data.
 */
export const BlurredMobileBackdrop = memo(function BlurredMobileBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden"
    >
      <div className="w-full h-full max-w-[430px] mx-auto flex flex-col justify-between gap-4 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] blur-[6px] scale-[1.02] opacity-90">
        <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-primary/80" />
            <span className="h-3.5 w-24 rounded-full bg-on-surface/20" />
          </div>
          <div className="flex items-center gap-2">
            <span className="h-8 w-24 rounded-full glass-tier-3" />
            <span className="w-9 h-9 rounded-full glass-tier-3" />
          </div>
        </div>

        <div className="flex flex-col items-center gap-5 my-auto">
          <div className="w-full rounded-[28px] glass-tier-2 p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="h-3 w-24 rounded-full bg-on-surface/15" />
              <span className="h-5 w-16 rounded-full glass-tier-3" />
            </div>
            <div className="flex flex-col gap-2.5 py-2">
              <span className="h-4 w-4/5 rounded-full bg-on-surface/20" />
              <span className="h-4 w-3/5 rounded-full bg-on-surface/15" />
            </div>
          </div>

          <div className="relative w-28 h-28 rounded-full flex items-center justify-center">
            <span className="absolute inset-0 rounded-full bg-bloom-blue/55 blur-xl" />
            <span className="w-20 h-20 rounded-full btn-sapphire" />
          </div>

          <div className="h-8 rounded-full glass-tier-3 px-4 flex items-center gap-1.5">
            {PREVIEW_LEVEL_BARS.map((heightRatio, idx) => (
              <span
                key={idx}
                style={{ transform: `scaleY(${heightRatio})` }}
                className="w-1 h-5 rounded-full bg-primary/65"
              />
            ))}
          </div>
        </div>

        <div className="h-14 rounded-full glass-tier-1-dock px-4 flex items-center justify-around">
          <span className="h-8 w-20 rounded-full bg-primary/70" />
          <span className="h-8 w-20 rounded-full bg-surface/50" />
          <span className="h-8 w-20 rounded-full bg-surface/50" />
        </div>
      </div>

      <div className="absolute inset-0 bg-background/20 backdrop-blur-[2px]" />
    </div>
  );
});
