// [layout] Reusable section band supporting gradients and architectural square grids

import type { ReactNode } from 'react';
import { Container } from './Container';

export type SectionSurface =
  | 'transparent'
  | 'bloom'
  | 'iris'
  | 'grid-top'
  | 'grid-bottom';

export type SectionSpacing = 'default' | 'hero' | 'compact';

interface SectionProps {
  id?: string;
  ariaLabelledBy?: string;
  surface?: SectionSurface;
  spacing?: SectionSpacing;
  className?: string;
  containerClassName?: string;
  children: ReactNode;
}

const SURFACE_CLASSES: Record<SectionSurface, string> = {
  transparent: '',
  bloom: 'bg-section-bloom border-y border-surface/60',
  iris: 'bg-section-iris',
  'grid-top': 'relative overflow-hidden',
  'grid-bottom': 'relative overflow-hidden',
};

const SPACING_CLASSES: Record<SectionSpacing, string> = {
  default: 'py-16 sm:py-20 lg:py-28',
  hero: 'pt-10 sm:pt-16 pb-16 sm:pb-24',
  compact: 'pt-gutter-md pb-0',
};

/**
 * Reusable full-bleed section wrapper providing consistent vertical rhythm, backdrops, and container alignment.
 */
export function Section({
  id,
  ariaLabelledBy,
  surface = 'transparent',
  spacing = 'default',
  className = '',
  containerClassName = '',
  children,
}: SectionProps) {
  const gridMask =
    surface === 'grid-top'
      ? 'mask-grid-top'
      : surface === 'grid-bottom'
        ? 'mask-grid-bottom'
        : null;

  return (
    <section
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={`w-full ${SURFACE_CLASSES[surface]} ${SPACING_CLASSES[spacing]} ${className}`.trim()}
    >
      {gridMask && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-grid-pattern ${gridMask}`}
        />
      )}

      <Container className={`relative z-10 ${containerClassName}`.trim()}>
        {children}
      </Container>
    </section>
  );
}
