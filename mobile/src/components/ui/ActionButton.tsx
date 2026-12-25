// [ui] Unified mobile pill CTA button across primary sapphire, glass, and danger-hover states

import type { ReactNode } from 'react';

export type ActionVariant = 'primary' | 'glass' | 'danger-hover' | 'subtle';
export type ActionSize = 'xs' | 'sm' | 'md' | 'lg';

interface ActionButtonProps {
  variant?: ActionVariant;
  size?: ActionSize;
  type?: 'button' | 'submit';
  disabled?: boolean;
  icon?: ReactNode;
  ariaLabel?: string;
  className?: string;
  onClick?: () => void;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ActionVariant, string> = {
  primary: 'btn-sapphire bg-primary text-on-primary',
  glass: 'glass-tier-3 text-on-surface',
  'danger-hover':
    'glass-tier-3 text-on-surface-variant hover:bg-error-container hover:text-on-error-container',
  subtle: 'bg-surface/85 text-primary',
};

const SIZE_CLASSES: Record<ActionSize, string> = {
  xs: 'px-3 py-1.5 text-label-sm gap-1.5',
  sm: 'min-h-[36px] px-3.5 py-1.5 text-label-sm gap-1.5',
  md: 'min-h-[40px] px-3.5 py-2 text-label-sm gap-1.5',
  lg: 'min-h-[44px] sm:min-h-[46px] px-5 py-2.5 sm:py-3 text-label-lg gap-2',
};

/**
 * Shared rounded pill action button with consistent touch targets and focus styling.
 */
export function ActionButton({
  variant = 'primary',
  size = 'sm',
  type = 'button',
  disabled = false,
  icon,
  ariaLabel,
  className = '',
  onClick,
  children,
}: ActionButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      className={`inline-flex items-center justify-center rounded-full font-body font-bold disabled:opacity-50 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim()}
    >
      {icon}
      <span>{children}</span>
    </button>
  );
}
