// [ui] Reusable rounded-pill frosted search input with optional clear action

import { memo } from 'react';
import { MaterialIcon } from './Icons';

interface SearchInputProps {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

/**
 * Accessible liquid-glass search bar with clear button when non-empty.
 */
export const SearchInput = memo(function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  ariaLabel = 'Search transcripts',
  className = '',
}: SearchInputProps) {
  return (
    <label className={`relative flex items-center ${className}`.trim()}>
      <span className="sr-only">{ariaLabel}</span>
      <span className="absolute left-3.5 pointer-events-none text-on-surface-variant">
        <MaterialIcon name="search" className="text-[18px]" />
      </span>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-9 py-2.5 rounded-full glass-tier-3 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-state-change"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 inline-flex items-center justify-center w-6 h-6 rounded-full text-on-surface-variant hover:text-primary"
        >
          <MaterialIcon name="close" className="text-[15px]" />
        </button>
      )}
    </label>
  );
});
