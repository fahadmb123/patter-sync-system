// [layout] Ambient Fluent Bloom mesh gradient orbs and grain overlay

import { memo } from 'react';

const BLOOM_ORBS = [
  '-top-24 -left-20 w-[340px] h-[340px] bg-bloom-blue/[0.55]',
  'top-1/4 -right-24 w-[320px] h-[320px] bg-bloom-iris/50',
  'bottom-12 -left-20 w-[300px] h-[300px] bg-bloom-lavender/[0.45]',
  '-bottom-16 -right-16 w-[280px] h-[280px] bg-bloom-cyan/40',
] as const;

/**
 * Decorative fixed ambient gradient backdrop rendered once behind mobile surfaces.
 */
export const AmbientBackdrop = memo(function AmbientBackdrop() {
  return (
    <>
      {BLOOM_ORBS.map((orbClass, idx) => (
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
