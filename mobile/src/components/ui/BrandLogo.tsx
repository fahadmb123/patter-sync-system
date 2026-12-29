import { memo } from 'react';
import logoFull from '../../assets/logo-full.png';

interface BrandLogoProps {
  compactBadge?: boolean;
  className?: string;
}

export const BrandLogo = memo(function BrandLogo({
  compactBadge = false,
  className = '',
}: BrandLogoProps) {
  return (
    <div className={`inline-flex items-center min-w-0 shrink-0 ${className}`.trim()}>
      <img
        src={logoFull}
        alt="PatterSync"
        className={`${
          compactBadge
            ? 'h-6 max-w-[164px]'
            : 'h-[22px] sm:h-6 max-w-[136px] sm:max-w-[164px]'
        } w-auto object-contain object-left shrink-0`}
      />
    </div>
  );
});
