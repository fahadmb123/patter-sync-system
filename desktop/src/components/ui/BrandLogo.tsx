import { memo } from 'react';
import logoFull from '../../assets/logo-full.png';
import logoMark from '../../assets/logo-mark.png';
import logoText from '../../assets/logo-text.png';

interface BrandLogoProps {
  collapsed?: boolean;
  size?: 'md' | 'lg';
  subtitle?: string;
  className?: string;
}

export const BrandLogo = memo(function BrandLogo({
  collapsed = false,
  size = 'md',
  subtitle,
  className = '',
}: BrandLogoProps) {
  const isLarge = size === 'lg';

  if (collapsed) {
    return (
      <img
        src={logoMark}
        alt="PatterSync"
        className={`w-8 h-8 object-contain shrink-0 ${className}`.trim()}
      />
    );
  }

  if (subtitle) {
    return (
      <div
        className={`inline-flex items-center min-w-0 ${
          isLarge ? 'gap-2.5 sm:gap-3 2xl:gap-3.5 py-0.5' : 'gap-gutter-sm'
        } ${className}`.trim()}
      >
        <img
          src={logoMark}
          alt=""
          className={`${isLarge ? 'w-8 h-8 sm:w-9 sm:h-9' : 'w-7 h-7'} object-contain shrink-0`}
        />
        <div className="flex flex-col min-w-0 leading-tight gap-0.5">
          <img
            src={logoText}
            alt="PatterSync"
            className={`${isLarge ? 'h-5 sm:h-6' : 'h-4 sm:h-5'} w-auto object-contain object-left`}
          />
          <span className="font-body text-[11px] font-medium text-on-surface-variant truncate">
            {subtitle}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center min-w-0 ${isLarge ? 'py-0.5' : ''} ${className}`.trim()}>
      <img
        src={logoFull}
        alt="PatterSync"
        className={`${
          isLarge ? 'h-7 sm:h-8 2xl:h-9' : 'h-6 sm:h-7'
        } w-auto object-contain shrink-0`}
      />
    </div>
  );
});
