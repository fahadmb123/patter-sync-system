import { m } from 'framer-motion';
import { memo } from 'react';
import { MaterialIcon } from './Icons';

export type IconButtonVariant = 'glass' | 'active' | 'ghost-danger';
export type IconButtonSize = 'xs' | 'sm' | 'md';

interface IconButtonProps {
  icon: string;
  ariaLabel: string;
  title?: string;
  pressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  className?: string;
}

const VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  glass: 'glass-tier-3 text-on-surface-variant hover:text-on-surface',
  active: 'bg-surface/95 text-primary border border-surface shadow-sm',
  'ghost-danger':
    'text-on-surface-variant hover:bg-error-container hover:text-on-error-container',
};

const SIZE_CLASSES: Record<IconButtonSize, string> = {
  xs: 'w-7 h-7',
  sm: 'w-9 h-9',
  md: 'w-10 h-10',
};

export const IconButton = memo(function IconButton({
  icon,
  ariaLabel,
  title,
  pressed,
  disabled = false,
  onClick,
  variant = 'glass',
  size = 'sm',
  className = '',
}: IconButtonProps) {
  const iconSize = size === 'xs' ? 'text-[15px]' : 'text-[18px]';

  return (
    <m.button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={pressed}
      title={title ?? ariaLabel}
      whileTap={disabled ? undefined : { scale: 0.92 }}
      className={`inline-flex items-center justify-center rounded-full shrink-0 disabled:opacity-45 disabled:pointer-events-none transition-colors duration-state-change will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim()}
    >
      <MaterialIcon name={icon} className={iconSize} />
    </m.button>
  );
});
