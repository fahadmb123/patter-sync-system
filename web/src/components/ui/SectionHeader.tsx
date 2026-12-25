// [ui] Reusable section header with glass pill badge, headline, and subtitle

import { MaterialIcon } from './Icons';

interface SectionHeaderProps {
  id: string;
  badgeLabel: string;
  badgeIcon?: string;
  title: string;
  subtitle: string;
  align?: 'left' | 'center';
}

/**
 * Reusable section header with glass pill badge, bold Inter display headline, and subtitle.
 */
export function SectionHeader({
  id,
  badgeLabel,
  badgeIcon,
  title,
  subtitle,
  align = 'center',
}: SectionHeaderProps) {
  const alignment =
    align === 'center'
      ? 'items-center text-center max-w-4xl mx-auto'
      : 'items-start text-left max-w-2xl';

  return (
    <div className={`flex flex-col gap-gutter-md ${alignment}`}>
      <span className="inline-flex items-center gap-gutter-sm px-4 py-1.5 rounded-full glass-tier-3">
        {badgeIcon && (
          <MaterialIcon name={badgeIcon} className="text-[16px] text-primary" />
        )}
        <span className="font-body font-bold text-label-sm text-on-surface">
          {badgeLabel}
        </span>
      </span>

      <h2
        id={id}
        className="font-headline font-black text-3xl sm:text-display-lg-mobile md:text-display-lg 2xl:text-[52px] 2xl:leading-[1.12] text-on-surface tracking-[-0.025em] text-balance"
      >
        {title}
      </h2>

      <p className="font-body font-semibold text-base sm:text-body-lg 2xl:text-xl text-on-surface-variant text-pretty">
        {subtitle}
      </p>
    </div>
  );
}
