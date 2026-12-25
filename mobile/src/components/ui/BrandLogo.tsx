// [ui] Shared PatterSync mobile logo lockup reused across header and sidebar

import { memo } from 'react';
import { BrandMarkIcon } from './Icons';

interface BrandLogoProps {
  compactBadge?: boolean;
  className?: string;
}

/**
 * Displays the sapphire waveform badge alongside the PatterSync wordmark.
 */
export const BrandLogo = memo(function BrandLogo({
  compactBadge = false,
  className = '',
}: BrandLogoProps) {
  const badgeSize = compactBadge ? 'w-8 h-8' : 'w-8 h-8 sm:w-9 sm:h-9';
  const titleSize = compactBadge ? 'text-title-md' : 'text-sm sm:text-title-md';

  return (
    <div className={`inline-flex items-center gap-2 min-w-0 ${className}`.trim()}>
      <span
        className={`inline-flex items-center justify-center ${badgeSize} rounded-full btn-sapphire bg-primary text-on-primary shrink-0`}
      >
        <BrandMarkIcon className="w-4 h-4" />
      </span>
      <span
        className={`font-headline font-extrabold ${titleSize} text-on-surface tracking-[-0.02em] truncate`}
      >
        PatterSync
      </span>
    </div>
  );
});
