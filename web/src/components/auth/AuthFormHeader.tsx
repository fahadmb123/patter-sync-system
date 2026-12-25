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
    <div className="flex flex-col items-center text-center gap-1 pb-1 2xl:pb-2">
      <h2 className="font-headline font-black text-2xl sm:text-headline-lg 2xl:text-[38px] 2xl:leading-[44px] tracking-[-0.025em] text-on-surface">
        {title}
      </h2>
      <p className="font-body font-medium text-label-sm 2xl:text-body-md text-on-surface-variant text-pretty max-w-xs 2xl:max-w-sm">
        {subtitle}
      </p>
    </div>
  );
}
