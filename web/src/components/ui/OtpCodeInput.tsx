// [ui] Accessible 6-digit OTP verification input compatible with RHF Controller and field errors

import { memo, useRef, type ClipboardEvent, type KeyboardEvent } from 'react';

interface OtpCodeInputProps {
  value: string;
  onChange: (nextCode: string) => void;
  onBlur?: () => void;
  error?: string | null;
  ariaLabel?: string;
}

function normalizeDigits(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 6);
}

/**
 * Six-cell numeric OTP grid controlled via a single 6-char string for Zod + React Hook Form.
 */
export const OtpCodeInput = memo(function OtpCodeInput({
  value,
  onChange,
  onBlur,
  error,
  ariaLabel = '6-digit email verification code',
}: OtpCodeInputProps) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] ?? '');

  function updateDigit(index: number, raw: string) {
    const clean = normalizeDigits(raw);
    const chars = [...digits];

    if (!clean) {
      chars[index] = '';
      onChange(chars.join(''));
      return;
    }

    clean
      .slice(0, 6 - index)
      .split('')
      .forEach((char, offset) => {
        chars[index + offset] = char;
      });
    onChange(chars.join(''));

    const nextFocus = Math.min(5, index + clean.length);
    inputRefs.current[nextFocus]?.focus();
  }

  function handleKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
    const pasted = normalizeDigits(e.clipboardData.getData('text'));
    if (!pasted) return;
    e.preventDefault();
    onChange(pasted);
    inputRefs.current[Math.min(5, pasted.length - 1)]?.focus();
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div
        role="group"
        aria-label={ariaLabel}
        className="grid grid-cols-6 gap-1.5 sm:gap-2.5 2xl:gap-3"
      >
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => updateDigit(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            onBlur={index === 5 ? onBlur : undefined}
            aria-invalid={error ? 'true' : undefined}
            aria-label={`Verification digit ${index + 1}`}
            className={`w-full h-11 sm:h-12 2xl:h-14 px-0 rounded-xl auth-pill-input font-mono font-bold text-base sm:text-headline-md 2xl:text-2xl text-center text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none transition-colors duration-state-change ${
              error ? 'border-error/80 focus:border-error focus:ring-error/20' : ''
            }`.trim()}
          />
        ))}
      </div>

      {error && (
        <p role="alert" className="font-body font-semibold text-[12px] text-error text-center">
          {error}
        </p>
      )}
    </div>
  );
});
