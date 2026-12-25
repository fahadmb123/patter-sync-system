// [auth] Forgot-password email OTP verification step with resend cooldown

import { useEffect, useState, type FormEvent } from 'react';
import { ActionButton, GlassCard, MaterialIcon, OtpCodeInput } from '../ui';
import { AuthStepHeader } from './AuthStepHeader';
import { maskEmail } from './authTypes';

interface VerifyEmailViewProps {
  email: string;
  onChangeEmail: () => void;
  onVerified: () => void;
}

const RESEND_COOLDOWN_SECONDS = 30;

/**
 * Step 2 of password recovery: verifies the 6-digit OTP code sent to the user's inbox.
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
    <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
      <AuthStepHeader
        step={2}
        title="Verify Your Email"
        subtitle={`Enter the 6-digit code sent to ${maskEmail(email)} to reset your password.`}
        backLabel="Change email"
        onBack={onChangeEmail}
      />

      <GlassCard
        variant="tier-3"
        className="rounded-xl px-4 py-3 flex items-center gap-3"
      >
        <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary-container text-primary shrink-0">
          <MaterialIcon name="mark_email_read" className="text-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-body font-bold text-label-sm text-on-surface truncate">
            {email || 'you@example.com'}
          </p>
          <p className="font-body font-medium text-label-sm text-on-surface-variant">
            {resentNote ? 'A new verification code was sent.' : 'Verification code valid for 10 min'}
          </p>
        </div>
      </GlassCard>

      <div className="flex flex-col gap-2">
        <OtpCodeInput digits={digits} onChange={handleDigitsChange} />
        {error && (
          <p role="alert" className="font-body font-semibold text-label-sm text-error">
            {error}
          </p>
        )}
      </div>

      <ActionButton
        type="submit"
        variant="primary"
        size="lg"
        disabled={!isCodeComplete}
        className="w-full"
      >
        Verify Email
      </ActionButton>

      <div className="flex items-center justify-between gap-2 pt-1 font-body text-label-sm">
        <span className="text-on-surface-variant font-medium">Didn&apos;t receive the code?</span>
        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0}
          className="font-bold text-primary hover:underline disabled:text-on-surface-variant/60 disabled:no-underline tabular-nums"
        >
          {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
        </button>
      </div>
    </form>
  );
}
