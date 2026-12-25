// [ui] Reusable PatterSync logo lockup across navbar and previews

import { BrandMarkIcon } from './Icons';

interface BrandLogoProps {
  size?: 'sm' | 'md';
  rounded?: 'full' | 'lg';
  className?: string;
}

/**
 * Renders the PatterSync waveform badge paired with its bold wordmark.
 */
export function BrandLogo({
  size = 'md',
  rounded = 'full',
  className = '',
}: BrandLogoProps) {
  const boxSize = size === 'sm' ? 'w-6 h-6' : 'w-8 h-8';
  const iconSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  const textSize = size === 'sm' ? 'text-label-lg' : 'text-title-md';
  const radiusClass = rounded === 'full' ? 'rounded-full' : 'rounded-lg';

  return (
    <span className={`inline-flex items-center gap-gutter-sm ${className}`.trim()}>
      <span
        className={`inline-flex items-center justify-center ${boxSize} ${radiusClass} btn-sapphire bg-primary text-on-primary`}
      >
        <BrandMarkIcon className={iconSize} />
      </span>
      <span
        className={`font-headline font-extrabold ${textSize} text-on-surface tracking-[-0.02em]`}
      >
        PatterSync
      </span>
    </span>
  );
}
