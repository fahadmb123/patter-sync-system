// [ui] Reusable brand mark SVG and Material Symbols icon span for desktop

interface IconProps {
  className?: string;
}

interface MaterialIconProps {
  name: string;
  className?: string;
}

/** Waveform brand vector shared across desktop titlebar, sidebar, and sign-in panel. */
export function BrandMarkIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12h3l2.5-6 4 12 3.5-8 2.5 2H22" />
    </svg>
  );
}

/** Accessible Material Symbols icon helper. */
export function MaterialIcon({ name, className = 'text-[18px]' }: MaterialIconProps) {
  return (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
      {name}
    </span>
  );
}
