// [auth] Forgot-password email OTP verification page sharing the exact glass Login layout

import { useEffect, useState, type FormEvent } from 'react';
import { ActionButton, MaterialIcon, OtpCodeInput } from '../ui';
import { AuthFormHeader } from './AuthFormHeader';
import { maskEmail } from './authTypes';

interface VerifyEmailViewProps {
  email: string;
  onChangeEmail: () => void;
  onVerified: () => void;
}

const RESEND_COOLDOWN_SECONDS = 30;

/**
 * Email verification view for forgot password sharing the frosted-pill layout and centered glow CTA.
 */
export function VerifyEmailView({
  email,
  onChangeEmail,
  onVerified,
}: VerifyEmailViewProps) {
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);
  const [resentNote, setResentNote] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const code = digits.join('');
  const isCodeComplete = /^\d{6}$/.test(code);

  function handleDigitsChange(next: string[]) {
    setDigits(next);
    if (error) setError(null);
  }

  function handleResend() {
    if (cooldown > 0) return;
    setDigits(['', '', '', '', '', '']);
    setError(null);
    setResentNote(true);
    setCooldown(RESEND_COOLDOWN_SECONDS);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isCodeComplete) {
      setError('Please enter the complete 6-digit verification code.');
      return;
    }
    setError(null);
    onVerified();
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
      <AuthFormHeader
        title="Verify Email"
        subtitle={`Enter the 6-digit code sent to ${maskEmail(email)}`}
      />

      <div className="auth-pill-input rounded-full px-4 py-2 flex items-center gap-3">
        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary-container text-primary shrink-0">
          <MaterialIcon name="mark_email_read" className="text-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-body font-bold text-label-sm text-on-surface truncate">
            {email || 'you@example.com'}
          </p>
          <p className="font-body font-medium text-label-sm text-on-surface-variant">
            {resentNote ? 'New verification code sent' : 'Code valid for 10 minutes'}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <OtpCodeInput digits={digits} onChange={handleDigitsChange} />
        {error && (
          <p role="alert" className="font-body font-semibold text-label-sm text-error text-center">
            {error}
          </p>
        )}
      </div>

      <div className="flex justify-center pt-1">
        <ActionButton
          type="submit"
          variant="glow"
          size="md"
          disabled={!isCodeComplete}
          className="px-10 py-3 uppercase"
        >
          Verify Email
        </ActionButton>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 font-body text-label-sm pt-1">
        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0}
          className="font-bold text-on-surface hover:text-primary disabled:text-on-surface-variant/60 tabular-nums transition-colors duration-state-change"
        >
          {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend Code'}
        </button>
        <span className="text-on-surface-variant/60" aria-hidden="true">
          &bull;
        </span>
        <button
          type="button"
          onClick={onChangeEmail}
          className="font-bold text-on-surface-variant hover:text-primary transition-colors duration-state-change"
        >
          Change Email
        </button>
      </div>
    </form>
  );
}
