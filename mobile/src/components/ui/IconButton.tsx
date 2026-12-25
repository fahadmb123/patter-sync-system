// [ui] Shared circular icon button for header menu, sidebar close, and card delete actions

import { MaterialIcon } from './Icons';

export type IconButtonVariant = 'glass' | 'ghost-danger';
export type IconButtonSize = 'sm' | 'md';

interface IconButtonProps {
  icon: string;
  ariaLabel: string;
  onClick: () => void;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  className?: string;
}

const VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  glass: 'glass-tier-3 text-on-surface hover:text-primary',
  'ghost-danger':
    'text-on-surface-variant hover:bg-error-container hover:text-on-error-container',
};

const SIZE_CLASSES: Record<IconButtonSize, string> = {
  sm: 'w-9 h-9',
  md: 'w-9 h-9 sm:w-10 sm:h-10',
};

/**
 * Circular touch-friendly icon button with standardized hover and focus ring treatment.
 */
export function IconButton({
  icon,
  ariaLabel,
  onClick,
  variant = 'glass',
  size = 'sm',
  className = '',
}: IconButtonProps) {
  const iconSize = size === 'sm' ? 'text-[18px]' : 'text-[20px]';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`inline-flex items-center justify-center rounded-full shrink-0 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim()}
    >
      <MaterialIcon name={icon} className={iconSize} />
    </button>
  );
}
