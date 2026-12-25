// [layout] Ambient Fluent Bloom gradient orbs and fine grain overlay for desktop

import { memo } from 'react';

const DESKTOP_ORBS = [
  '-top-32 -left-24 w-[660px] h-[660px] bg-bloom-blue/[0.55]',
  'top-1/4 right-[-120px] w-[620px] h-[620px] bg-bloom-iris/50',
  '-bottom-32 left-1/4 w-[580px] h-[580px] bg-bloom-lavender/[0.45]',
  '-bottom-24 right-1/4 w-[520px] h-[520px] bg-bloom-cyan/40',
] as const;

/**
 * Fixed non-interactive ambient backdrop rendered behind desktop liquid-glass panes.
 */
export const AmbientBackdrop = memo(function AmbientBackdrop() {
  return (
    <>
      {DESKTOP_ORBS.map((orbClass, idx) => (
        <div
          key={idx}
          aria-hidden="true"
          className={`pointer-events-none fixed rounded-full blur-3xl ${orbClass}`}
        />
      ))}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 film-grain opacity-75"
      />
    </>
  );
});
