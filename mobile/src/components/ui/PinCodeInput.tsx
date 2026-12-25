// [ui] Accessible 6-digit OTP pairing PIN grid with clipboard paste and backspace nav

import { memo, useRef, type ClipboardEvent, type KeyboardEvent } from 'react';
import { normalizePairingCode } from '../../lib/bridge';

interface PinCodeInputProps {
  digits: readonly string[];
  onChange: (next: string[]) => void;
}

/**
 * Six-cell numeric OTP input supporting auto-advance, backspace traversal, and multi-digit paste.
 */
export const PinCodeInput = memo(function PinCodeInput({
  digits,
  onChange,
}: PinCodeInputProps) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  function updateDigit(index: number, raw: string) {
    const clean = normalizePairingCode(raw);
    if (!clean) {
      onChange(digits.map((d, i) => (i === index ? '' : d)));
      return;
    }

    const next = [...digits];
    clean
      .slice(0, 6 - index)
      .split('')
      .forEach((char, offset) => {
        next[index + offset] = char;
      });
    onChange(next);

    const nextFocus = Math.min(5, index + clean.length);
    inputRefs.current[nextFocus]?.focus();
  }

  function handleKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
    const pasted = normalizePairingCode(e.clipboardData.getData('text'));
    if (!pasted) return;
    e.preventDefault();
    const next = pasted.padEnd(6, '').split('').slice(0, 6);
    onChange(next);
    inputRefs.current[Math.min(5, pasted.length - 1)]?.focus();
  }

  return (
    <div
      role="group"
      aria-label="6-digit pairing PIN"
      className="grid grid-cols-6 gap-1.5 sm:gap-2"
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
          aria-label={`PIN digit ${index + 1}`}
          className="w-full h-11 sm:h-12 px-0 rounded-xl glass-tier-3 font-mono font-bold text-base sm:text-headline-md text-center text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none transition-colors duration-state-change"
        />
      ))}
    </div>
  );
});
