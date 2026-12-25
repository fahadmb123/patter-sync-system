// [auth] Email verification form with RHF Controller, Zod OTP schema, cooldown hook, and TanStack mutation

import { useState } from 'react';
import { Controller } from 'react-hook-form';
import {
  useAuthForm,
  useForgotPasswordMutation,
  useResendCooldown,
  useVerifyEmailOtpMutation,
} from '../../hooks';
import { verifyEmailSchema, type VerifyEmailFormValues } from '../../schemas';
import { ActionButton, MaterialIcon, OtpCodeInput } from '../ui';
import { AuthFormHeader } from './AuthFormHeader';
import { FormAlert } from './FormAlert';

interface VerifyEmailViewProps {
  email: string;
  onChangeEmail: () => void;
  onVerified: () => void;
}

/**
 * Forgot-password email OTP verification view powered by RHF Controller, Zod, and TanStack Query.
 */
export function VerifyEmailView({
  email,
  onChangeEmail,
  onVerified,
}: VerifyEmailViewProps) {
  const [resentNote, setResentNote] = useState(false);
  const { secondsLeft, canResend, restart } = useResendCooldown(30);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useAuthForm<VerifyEmailFormValues>(verifyEmailSchema, {
    otp: '',
  });

  const verifyOtpMutation = useVerifyEmailOtpMutation();
  const resendMutation = useForgotPasswordMutation();

  function onSubmit(values: VerifyEmailFormValues) {
    verifyOtpMutation.mutate(
      { ...values, email: email || 'you@example.com' },
      {
        onSuccess: (res) => {
          if (res.verified) onVerified();
        },
      },
    );
  }

  function handleResend() {
    if (!canResend || resendMutation.isPending) return;
    const targetEmail = email.trim() || 'you@example.com';
    resendMutation.mutate(
      { email: targetEmail },
      {
        onSuccess: () => {
          reset({ otp: '' });
          setResentNote(true);
          restart();
        },
      },
    );
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
      <AuthFormHeader
        title="Verify Email"
        subtitle="Enter the 6-digit verification code sent to your email"
      />

      {verifyOtpMutation.isError && (
        <FormAlert
          variant="error"
          message={verifyOtpMutation.error.message || 'Verification failed. Check your code.'}
        />
      )}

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

      <Controller
        name="otp"
        control={control}
        render={({ field }) => (
          <OtpCodeInput
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            error={errors.otp?.message}
          />
        )}
      />

      <div className="flex justify-center pt-1">
        <ActionButton
          type="submit"
          variant="glow"
          size="md"
          disabled={verifyOtpMutation.isPending}
          className="px-10 2xl:px-12 py-2.5 2xl:py-3.5 uppercase whitespace-nowrap"
        >
          {verifyOtpMutation.isPending ? 'Verifying...' : 'Verify Email'}
        </ActionButton>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 font-body text-label-sm pt-1">
        <button
          type="button"
          onClick={handleResend}
          disabled={!canResend || resendMutation.isPending}
          className="font-bold text-on-surface hover:text-primary disabled:text-on-surface-variant/60 tabular-nums transition-colors duration-state-change"
        >
          {!canResend ? `Resend in ${secondsLeft}s` : 'Resend Code'}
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
