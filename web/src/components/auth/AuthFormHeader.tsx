// [auth] Unified centered heading + subtitle shared across all auth views

interface AuthFormHeaderProps {
  title: string;
  subtitle: string;
}

/**
 * Centered bold heading and muted subtitle matching the frosted-glass Login card layout.
 */
export function AuthFormHeader({ title, subtitle }: AuthFormHeaderProps) {
  return (
    <div className="flex flex-col items-center text-center gap-1 pb-1">
      <h2 className="font-headline font-black text-headline-lg text-on-surface tracking-[-0.025em]">
        {title}
      </h2>
      <p className="font-body font-medium text-label-sm text-on-surface-variant text-pretty max-w-xs">
        {subtitle}
      </p>
    </div>
  );
}
