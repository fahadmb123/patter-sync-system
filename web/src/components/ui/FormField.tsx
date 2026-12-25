// [ui] Reusable React Hook Form compatible liquid-glass pill input field

import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { MaterialIcon } from './Icons';

interface FormFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  hideLabel?: boolean;
  type?: 'text' | 'email' | 'password';
  icon?: string;
  iconSide?: 'left' | 'right';
  labelAction?: ReactNode;
  error?: string | null;
}

/**
 * Shared frosted-pill input forwarding `ref` and HTML props cleanly for `react-hook-form`.
 */
export const FormField = forwardRef<HTMLInputElement, FormFieldProps>(function FormField(
  {
    label,
    hideLabel = false,
    type = 'text',
    icon,
    iconSide = 'right',
    labelAction,
    error,
    placeholder,
    className = '',
    ...inputProps
  },
  ref,
) {
  const inputId = useId();
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const resolvedType = isPassword && showPassword ? 'text' : type;
  const hasLeftIcon = Boolean(icon) && iconSide === 'left';
  const hasRightControl = isPassword || (Boolean(icon) && iconSide === 'right');

  return (
    <div className="flex flex-col gap-1 w-full">
      {!hideLabel ? (
        <div className="flex items-center justify-between gap-2 px-1">
          <label
            htmlFor={inputId}
            className="font-body font-bold text-label-sm text-on-surface"
          >
            {label}
          </label>
          {labelAction}
        </div>
      ) : (
        <label htmlFor={inputId} className="sr-only">
          {label}
        </label>
      )}

      <div className="relative flex items-center w-full">
        {hasLeftIcon && icon && (
          <span className="absolute left-4 pointer-events-none text-on-surface-variant/80">
            <MaterialIcon name={icon} className="text-[18px]" />
          </span>
        )}

        <input
          ref={ref}
          id={inputId}
          type={resolvedType}
          placeholder={placeholder ?? label}
          aria-invalid={error ? 'true' : undefined}
          className={`w-full min-h-[44px] sm:min-h-[46px] 2xl:min-h-[54px] ${
            hasLeftIcon ? 'pl-11' : 'pl-4 sm:pl-5 2xl:pl-6'
          } ${
            hasRightControl ? 'pr-11 2xl:pr-12' : 'pr-4 sm:pr-5 2xl:pr-6'
          } py-2.5 2xl:py-3 rounded-full auth-pill-input font-body font-medium text-sm sm:text-body-md 2xl:text-base text-on-surface placeholder:text-on-surface-variant/75 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-state-change ${
            error ? 'border-error/80 focus:border-error focus:ring-error/20' : ''
          } ${className}`.trim()}
          {...inputProps}
        />

        {isPassword ? (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? `Hide ${label}` : `Show ${label}`}
            className="absolute right-2.5 inline-flex items-center justify-center w-8 h-8 rounded-full text-on-surface-variant/80 hover:text-primary hover:bg-surface/80 transition-colors duration-state-change"
          >
            <MaterialIcon
              name={showPassword ? 'visibility_off' : 'lock_open'}
              className="text-[18px]"
            />
          </button>
        ) : (
          icon &&
          iconSide === 'right' && (
            <span className="absolute right-4 pointer-events-none text-on-surface-variant/75">
              <MaterialIcon name={icon} className="text-[18px]" />
            </span>
          )
        )}
      </div>

      {error && (
        <p role="alert" className="font-body font-semibold text-[12px] text-error pl-3">
          {error}
        </p>
      )}
    </div>
  );
});
