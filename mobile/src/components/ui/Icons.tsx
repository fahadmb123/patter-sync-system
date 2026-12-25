// [ui] Reusable SVG brand mark and accessible Material Symbols icon wrapper

interface IconProps {
  className?: string;
}

interface MaterialIconProps {
  name: string;
  className?: string;
}

/** PatterSync waveform mark used across header and sidebar lockups. */
export function BrandMarkIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12h3l2.5-6 4 12 3.5-8 2.5 2H22" />
    </svg>
  );
}

/** Accessible Material Symbols icon span with layout-safe sizing. */
export function MaterialIcon({ name, className = 'text-[18px]' }: MaterialIconProps) {
  return (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
      {name}
    </span>
  );
}
