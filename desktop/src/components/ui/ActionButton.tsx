// [ui] Standardized tactile pill CTA button using GPU-composited tap feedback

import { m } from 'framer-motion';
import { memo, type ReactNode } from 'react';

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
  glass: 'glass-tier-3 text-on-surface hover:text-primary',
  'danger-hover':
    'glass-tier-3 text-on-surface-variant hover:bg-error-container hover:text-on-error-container',
  subtle: 'bg-surface/85 text-primary hover:bg-surface',
};

const SIZE_CLASSES: Record<ActionSize, string> = {
  xs: 'px-3 py-1.5 text-label-sm gap-1.5',
  sm: 'px-3.5 py-2 text-label-sm gap-1.5',
  md: 'px-5 py-2.5 text-label-lg gap-2',
  lg: 'px-gutter-lg py-3 text-label-lg gap-2',
};

/**
 * Tactile pill CTA button across desktop toolbars, cards, settings, and forms.
 */
export const ActionButton = memo(function ActionButton({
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
    <m.button
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onClick}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      className={`inline-flex items-center justify-center rounded-full font-body font-semibold whitespace-nowrap disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change will-change-transform ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim()}
    >
      {icon}
      <span>{children}</span>
    </m.button>
  );
});
