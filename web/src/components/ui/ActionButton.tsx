// [ui] Reusable primary sapphire and frosted glass CTA button/link

import type { ReactNode } from 'react';

export type ActionVariant = 'primary' | 'glow' | 'glass' | 'surface' | 'banner-outline';
export type ActionSize = 'sm' | 'md' | 'lg';

interface ActionButtonProps {
  variant?: ActionVariant;
  size?: ActionSize;
  fullWidthOnMobile?: boolean;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
  ariaLabel?: string;
}

const VARIANT_CLASSES: Record<ActionVariant, string> = {
  primary: 'btn-sapphire bg-primary text-on-primary',
  glow: 'auth-btn-glow bg-primary text-on-primary tracking-[0.04em]',
  glass: 'glass-tier-3 text-on-surface',
  surface: 'bg-surface text-primary shadow-lg hover:bg-primary-container',
  'banner-outline':
    'bg-surface/15 border border-surface/30 text-on-primary hover:bg-surface/25',
};

const SIZE_CLASSES: Record<ActionSize, string> = {
  sm: 'px-3.5 py-1.5 text-label-sm gap-1.5',
  md: 'px-gutter-lg py-2.5 text-label-lg gap-gutter-xs',
  lg: 'px-gutter-xl lg:px-10 2xl:px-12 py-3.5 sm:py-4 text-label-lg gap-gutter-sm',
};

/**
 * Unified button/link CTA component with consistent glass and sapphire variants.
 */
export function ActionButton({
  variant = 'primary',
  size = 'md',
  fullWidthOnMobile = false,
  icon,
  children,
  className = '',
  onClick,
  href,
  target,
  rel,
  type = 'button',
  disabled = false,
  ariaLabel,
}: ActionButtonProps) {
  const widthClass = fullWidthOnMobile ? 'w-full sm:w-auto' : '';
  const sharedClass =
    `${widthClass} inline-flex items-center justify-center rounded-full font-body font-bold disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim();

  if (href) {
    return (
      <a href={href} target={target} rel={rel} aria-label={ariaLabel} className={sharedClass}>
        {icon}
        <span>{children}</span>
      </a>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onClick}
      className={sharedClass}
    >
      {icon}
      <span>{children}</span>
    </button>
  );
}
