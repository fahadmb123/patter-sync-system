import logoFull from '../../../assets/logo-full.png';
import logoMark from '../../../assets/logo-mark.png';

interface BrandLogoProps {
  size?: 'sm' | 'md';
  rounded?: 'full' | 'lg';
  markOnly?: boolean;
  className?: string;
}

export function BrandLogo({
  size = 'md',
  markOnly = false,
  className = '',
}: BrandLogoProps) {
  if (markOnly) {
    const markSize = size === 'sm' ? 'w-6 h-6' : 'w-8 h-8';
    return (
      <img
        src={logoMark}
        alt="PatterSync"
        className={`${markSize} object-contain shrink-0 ${className}`.trim()}
      />
    );
  }

  const heightClass = size === 'sm' ? 'h-5 sm:h-6' : 'h-7';

  return (
    <span className={`inline-flex items-center shrink-0 ${className}`.trim()}>
      <img
        src={logoFull}
        alt="PatterSync"
        className={`${heightClass} w-auto object-contain shrink-0`}
      />
    </span>
  );
}
