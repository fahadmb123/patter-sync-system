import { useState } from 'react';
import { ActionButton, FormField, MaterialIcon } from '../../../shared/components/ui';
import { resolveApiFormError } from '../../../shared/lib';
import { useAuthForm, useForgotPasswordMutation, useResendCooldown } from '../hooks';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '../schemas';
import { AuthFormShell } from './AuthFormShell';
import { FormAlert } from './FormAlert';

interface ForgotPasswordFormProps {
  email: string;
  onEmailChange: (next: string) => void;
  onBackToSignIn: () => void;
}

const FORGOT_FIELDS: ReadonlySet<keyof ForgotPasswordFormValues> = new Set(['email']);

export function ForgotPasswordForm({
  email,
  onEmailChange,
  onBackToSignIn,
}: ForgotPasswordFormProps) {
  const [sentEmail, setSentEmail] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const { secondsLeft, canResend, restart } = useResendCooldown(30);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useAuthForm<ForgotPasswordFormValues>(forgotPasswordSchema, {
    email,
  });

  const forgotPasswordMutation = useForgotPasswordMutation();

  function submitEmailRequest(targetEmail: string) {
    setBannerError(null);
    forgotPasswordMutation.mutate(
      { email: targetEmail },
      {
        onSuccess: (res) => {
          onEmailChange(res.email);
          setSentEmail(res.email);
          restart();
        },
        onError: (err) => {
          setBannerError(
            resolveApiFormError(
              err,
              FORGOT_FIELDS,
              setError,
              'Could not send password reset email. Please try again.',
            ),
          );
        },
      },
    );
  }

  function onSubmit(values: ForgotPasswordFormValues) {
    submitEmailRequest(values.email);
  }

  if (sentEmail) {
    return (
      <div className="flex flex-col gap-4">
        <FormAlert
          variant="success"
          message={`Reset link sent to ${sentEmail}. Open the email within 15 minutes to reset your password.`}
        />

        {bannerError && <FormAlert variant="error" message={bannerError} />}

        <div className="rounded-2xl glass-tier-3 px-4 py-3.5 flex items-start gap-3">
          <MaterialIcon name="mark_email_read" className="text-[20px] text-primary shrink-0 mt-0.5" />
          <p className="font-body font-medium text-label-sm text-on-surface-variant leading-relaxed">
            If you do not see the email within a minute, check your spam folder or request another link below.
          </p>
        </div>

        <div className="flex justify-center pt-1">
          <ActionButton
            type="button"
            variant="glow"
            size="md"
            onClick={onBackToSignIn}
            className="px-10 py-2.5 uppercase whitespace-nowrap"
          >
            Back to Login
          </ActionButton>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 font-body text-label-sm pt-1">
          <button
            type="button"
            disabled={!canResend || forgotPasswordMutation.isPending}
            onClick={() => submitEmailRequest(sentEmail)}
            className="font-bold text-on-surface hover:text-primary disabled:text-on-surface-variant/60 tabular-nums transition-colors duration-state-change"
          >
            {forgotPasswordMutation.isPending
              ? 'Sending...'
              : !canResend
                ? `Resend in ${secondsLeft}s`
                : 'Resend Link'}
          </button>
          <span className="text-on-surface-variant/60" aria-hidden="true">
            &bull;
          </span>
          <button
            type="button"
            onClick={() => {
              setBannerError(null);
              setSentEmail(null);
            }}
            className="font-bold text-on-surface-variant hover:text-primary transition-colors duration-state-change"
          >
            Try Another Email
          </button>
        </div>
      </div>
    );
  }

  return (
    <AuthFormShell
      onSubmit={handleSubmit(onSubmit)}
      gapClassName="gap-5"
      errorMessage={bannerError}
      submitLabel="Send Reset Link"
      pendingLabel="Sending Link..."
      isPending={forgotPasswordMutation.isPending}
      footerAction={{
        prompt: 'Remember your password?',
        actionLabel: 'Back to Login',
        onClick: onBackToSignIn,
      }}
    >
      <FormField
        label="Account Email"
        hideLabel
        type="email"
        icon="mail"
        iconSide="right"
        placeholder="Registered Email Address"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email', {
          onChange: (e) => onEmailChange(e.target.value),
        })}
      />
    </AuthFormShell>
  );
}
