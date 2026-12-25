// [auth] Email OTP verification form rendered inside AuthLayout

import { useState } from 'react';
import { Controller } from 'react-hook-form';
import {
  useAuthForm,
  useForgotPasswordMutation,
  useResendCooldown,
  useVerifyEmailOtpMutation,
} from '../../hooks';
import { verifyEmailSchema, type VerifyEmailFormValues } from '../../schemas';
import { MaterialIcon, OtpCodeInput } from '../ui';
import { AuthFormShell } from './AuthFormShell';

interface VerifyEmailFormProps {
  email: string;
  onChangeEmail: () => void;
  onVerified: () => void;
}

/**
 * 6-digit OTP verification form with resend cooldown and RHF Controller binding.
 */
export function VerifyEmailForm({
  email,
  onChangeEmail,
  onVerified,
}: VerifyEmailFormProps) {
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

  const errorMessage = verifyOtpMutation.isError
    ? verifyOtpMutation.error.message || 'Verification failed. Check your code.'
    : resendMutation.isError
      ? resendMutation.error.message || 'Could not resend verification code.'
      : null;

  return (
    <AuthFormShell
      onSubmit={handleSubmit(onSubmit)}
      gapClassName="gap-4"
      errorMessage={errorMessage}
      submitLabel="Verify Email"
      pendingLabel="Verifying..."
      isPending={verifyOtpMutation.isPending}
      footer={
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
      }
    >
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
    </AuthFormShell>
  );
}
