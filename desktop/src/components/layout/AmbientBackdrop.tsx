// [layout] Responsive ambient Fluent Bloom gradient orbs across laptop and ultra-wide monitors

import { memo } from 'react';

const DESKTOP_ORBS = [
  '-top-32 -left-24 w-[520px] h-[520px] xl:w-[660px] xl:h-[660px] 2xl:w-[820px] 2xl:h-[820px] 3xl:w-[980px] 3xl:h-[980px] bg-bloom-blue/[0.55]',
  'top-1/4 right-[-120px] w-[500px] h-[500px] xl:w-[620px] xl:h-[620px] 2xl:w-[780px] 2xl:h-[780px] 3xl:w-[940px] 3xl:h-[940px] bg-bloom-iris/50',
  '-bottom-32 left-1/4 w-[480px] h-[480px] xl:w-[580px] xl:h-[580px] 2xl:w-[740px] 2xl:h-[740px] 3xl:w-[900px] 3xl:h-[900px] bg-bloom-lavender/[0.45]',
  '-bottom-24 right-1/4 w-[440px] h-[440px] xl:w-[520px] xl:h-[520px] 2xl:w-[680px] 2xl:h-[680px] 3xl:w-[840px] 3xl:h-[840px] bg-bloom-cyan/40',
] as const;

/**
 * Fixed non-interactive ambient backdrop scaling smoothly from laptop viewports to 4K monitors.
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
