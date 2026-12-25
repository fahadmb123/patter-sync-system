// [ui] Reusable accessible segmented tab and pill group switcher

export interface TabOption<T extends string> {
  id: T;
  label: string;
}

interface SegmentedTabsProps<T extends string> {
  options: TabOption<T>[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
  variant?: 'pill-group' | 'contained';
  fullWidth?: boolean;
}

/**
 * Reusable accessible segmented tab/pill switcher.
 */
export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  variant = 'contained',
  fullWidth = false,
}: SegmentedTabsProps<T>) {
  if (variant === 'pill-group') {
    return (
      <div role="tablist" aria-label={ariaLabel} className="inline-flex flex-wrap items-center gap-1.5">
        {options.map((option) => {
          const active = value === option.id;
          return (
            <button
              key={option.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => onChange(option.id)}
              className={`px-3 py-1.5 rounded-full font-body font-bold text-label-sm transition-colors duration-state-change ${
                active
                  ? 'bg-surface text-primary shadow-sm'
                  : 'glass-tier-3 text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`${
        fullWidth ? 'flex w-full' : 'inline-flex'
      } items-center p-1 rounded-full glass-tier-3 gap-1`}
    >
      {options.map((option) => {
        const active = value === option.id;
        return (
          <button
            key={option.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(option.id)}
            className={`${
              fullWidth ? 'flex-1 py-2' : 'px-3 py-1'
            } px-3 rounded-full font-body font-bold text-label-sm transition-colors duration-state-change ${
              active
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
