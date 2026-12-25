// [ui] Reusable liquid-glass surface container across Fluent Bloom tiers

import type { AriaAttributes, ReactNode } from 'react';

export type GlassVariant = 'tier-1' | 'tier-2' | 'tier-3' | 'windows' | 'android';

interface GlassCardProps extends AriaAttributes {
  variant?: GlassVariant;
  as?: 'div' | 'article' | 'section';
  className?: string;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<GlassVariant, string> = {
  'tier-1': 'glass-tier-1',
  'tier-2': 'glass-tier-2',
  'tier-3': 'glass-tier-3',
  windows: 'card-square-windows',
  android: 'card-square-android',
};

/**
 * Reusable liquid-glass surface container mapped to Fluent Bloom tiers.
 */
export function GlassCard({
  variant = 'tier-2',
  as: Tag = 'div',
  className = '',
  children,
  ...ariaProps
}: GlassCardProps) {
  return (
    <Tag {...ariaProps} className={`${VARIANT_CLASSES[variant]} ${className}`.trim()}>
      {children}
    </Tag>
  );
}
