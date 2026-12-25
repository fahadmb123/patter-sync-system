// [ui] Reusable liquid-glass surface container aligned with Fluent Bloom tiers

import type { AriaAttributes, ReactNode } from 'react';

export type GlassVariant = 'tier-1' | 'tier-2' | 'tier-3';

export const GLASS_VARIANT_CLASSES: Record<GlassVariant, string> = {
  'tier-1': 'glass-tier-1',
  'tier-2': 'glass-tier-2',
  'tier-3': 'glass-tier-3',
};

interface GlassCardProps extends AriaAttributes {
  variant?: GlassVariant;
  as?: 'div' | 'section' | 'article' | 'aside';
  className?: string;
  children: ReactNode;
}

/**
 * Frosted glass card primitive shared across workspace panes, cards, and settings panels.
 */
export function GlassCard({
  variant = 'tier-2',
  as: Tag = 'div',
  className = '',
  children,
  ...ariaProps
}: GlassCardProps) {
  return (
    <Tag {...ariaProps} className={`${GLASS_VARIANT_CLASSES[variant]} ${className}`.trim()}>
      {children}
    </Tag>
  );
}
