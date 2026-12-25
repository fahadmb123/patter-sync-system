// [layout] Reusable 12-column responsive two-pane feature layout

import type { ReactNode } from 'react';
import { Section, type SectionSurface } from './Section';

interface SplitSectionProps {
  id: string;
  ariaLabelledBy: string;
  surface: SectionSurface;
  primary: ReactNode;
  secondary: ReactNode;
  reverseOnDesktop?: boolean;
}

/**
 * Two-column showcase layout that stacks on mobile and aligns side-by-side on desktop.
 */
export function SplitSection({
  id,
  ariaLabelledBy,
  surface,
  primary,
  secondary,
  reverseOnDesktop = false,
}: SplitSectionProps) {
  return (
    <Section id={id} ariaLabelledBy={ariaLabelledBy} surface={surface}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl 2xl:gap-16 items-center">
        <div
          className={
            reverseOnDesktop
              ? 'lg:col-span-6 order-1 lg:order-2'
              : 'lg:col-span-7'
          }
        >
          {primary}
        </div>
        <div
          className={
            reverseOnDesktop
              ? 'lg:col-span-6 order-2 lg:order-1'
              : 'lg:col-span-5'
          }
        >
          {secondary}
        </div>
      </div>
    </Section>
  );
}
