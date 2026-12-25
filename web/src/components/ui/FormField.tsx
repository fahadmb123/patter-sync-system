// [ui] Reusable liquid-glass labeled input field with password visibility support

import { useId, useState, type ReactNode } from 'react';
import { MaterialIcon } from './Icons';

interface FormFieldProps {
  label: string;
  type?: 'text' | 'email' | 'password';
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  icon?: string;
  labelAction?: ReactNode;
  error?: string | null;
}

/**
 * Shared accessible rounded-pill frosted-glass form input reused across auth views.
 */
export function FormField({
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  autoComplete,
  required = true,
  icon,
  labelAction,
  error,
}: FormFieldProps) {
  const inputId = useId();
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const resolvedType = isPassword && showPassword ? 'text' : type;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="font-body font-bold text-label-lg text-on-surface"
        >
          {label}
        </label>
        {labelAction}
      </div>

      <div className="relative flex items-center w-full">
        {icon && (
          <span className="absolute left-4 pointer-events-none text-on-surface-variant">
            <MaterialIcon name={icon} className="text-[18px]" />
          </span>
        )}

        <input
          id={inputId}
          type={resolvedType}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          aria-invalid={error ? 'true' : undefined}
          className={`w-full min-h-[46px] ${icon ? 'pl-11' : 'pl-4'} ${
            isPassword ? 'pr-11' : 'pr-4'
          } py-2.5 rounded-full glass-tier-3 font-body font-medium text-body-md text-on-surface placeholder:text-on-surface-variant/75 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-state-change ${
            error ? 'border-error/70 focus:border-error focus:ring-error/20' : ''
          }`.trim()}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? `Hide ${label}` : `Show ${label}`}
            className="absolute right-2.5 inline-flex items-center justify-center w-8 h-8 rounded-full text-on-surface-variant hover:text-primary hover:bg-surface/70 transition-colors duration-state-change"
          >
            <MaterialIcon
              name={showPassword ? 'visibility_off' : 'visibility'}
              className="text-[18px]"
            />
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="font-body font-semibold text-label-sm text-error pl-2">
          {error}
        </p>
      )}
    </div>
  );
}
