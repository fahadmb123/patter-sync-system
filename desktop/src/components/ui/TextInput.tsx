// [ui] Reusable rounded-pill frosted text/password input shared across Settings and AuthPage

import { memo, useId, useState } from 'react';
import { MaterialIcon } from './Icons';

interface TextInputProps {
  label: string;
  hideLabel?: boolean;
  type?: 'text' | 'email' | 'password';
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  autoComplete?: string;
  mono?: boolean;
}

/**
 * Unified frosted pill input supporting optional password visibility toggle.
 */
export const TextInput = memo(function TextInput({
  label,
  hideLabel = false,
  type = 'text',
  value,
  onChange,
  placeholder,
  autoComplete,
  mono = false,
}: TextInputProps) {
  const inputId = useId();
  const [revealed, setRevealed] = useState(false);

  const isPassword = type === 'password';
  const resolvedType = isPassword && revealed ? 'text' : type;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label
        htmlFor={inputId}
        className={
          hideLabel
            ? 'sr-only'
            : 'font-body font-semibold text-label-lg text-on-surface'
        }
      >
        {label}
      </label>

      <div className="relative flex items-center w-full">
        <input
          id={inputId}
          type={resolvedType}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={`w-full pl-4 ${isPassword ? 'pr-10' : 'pr-4'} py-2.5 rounded-full glass-tier-3 ${
            mono ? 'font-mono text-mono-sm' : 'font-body text-body-md'
          } text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-state-change`}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((prev) => !prev)}
            aria-label={revealed ? `Hide ${label}` : `Show ${label}`}
            className="absolute right-2.5 inline-flex items-center justify-center w-7 h-7 rounded-full text-on-surface-variant hover:text-primary transition-colors duration-state-change"
          >
            <MaterialIcon
              name={revealed ? 'visibility_off' : 'visibility'}
              className="text-[16px]"
            />
          </button>
        )}
      </div>
    </div>
  );
});
