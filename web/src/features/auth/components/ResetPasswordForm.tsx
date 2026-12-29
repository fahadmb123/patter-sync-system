import { useState } from 'react';
import { ActionButton, FormField, MaterialIcon } from '../../../shared/components/ui';
import { resolveApiFormError } from '../../../shared/lib';
import {
  useAuthForm,
  useResetPasswordMutation,
  useVerifyResetTokenQuery,
} from '../hooks';
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from '../schemas';
import { AuthFormShell } from './AuthFormShell';
import { FormAlert } from './FormAlert';

interface ResetPasswordFormProps {
  token: string;
  onRequestNewLink: () => void;
  onBackToLogin: () => void;
  onPasswordUpdated: () => void;
}

const RESET_FIELDS: ReadonlySet<keyof ResetPasswordFormValues> = new Set([
  'password',
  'confirmPassword',
]);

export function ResetPasswordForm({
  token,
  onRequestNewLink,
  onBackToLogin,
  onPasswordUpdated,
}: ResetPasswordFormProps) {
  const [bannerError, setBannerError] = useState<string | null>(null);
  const cleanToken = token.trim();
  const verifyQuery = useVerifyResetTokenQuery(cleanToken);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useAuthForm<ResetPasswordFormValues>(resetPasswordSchema, {
    password: '',
    confirmPassword: '',
  });

  const resetMutation = useResetPasswordMutation();

  function onSubmit(values: ResetPasswordFormValues) {
    if (!cleanToken) return;
    setBannerError(null);
    resetMutation.mutate(
      { ...values, token: cleanToken },
      {
        onSuccess: (res) => {
          if (res.updated) onPasswordUpdated();
        },
        onError: (err) => {
          setBannerError(
            resolveApiFormError(
              err,
              RESET_FIELDS,
              setError,
              'Unable to update password. Please request a new reset link.',
            ),
          );
        },
      },
    );
  }

  if (!cleanToken || verifyQuery.isError || (verifyQuery.isSuccess && !verifyQuery.data.valid)) {
    const expiredMessage =
      verifyQuery.error instanceof Error
        ? verifyQuery.error.message
        : 'This password reset link is invalid or has expired. Reset links remain valid for 15 minutes.';

    return (
      <div className="flex flex-col gap-4">
        <FormAlert variant="error" message={expiredMessage} />

        <div className="flex justify-center pt-1">
          <ActionButton
            type="button"
            variant="glow"
            size="md"
            onClick={onRequestNewLink}
            className="px-8 py-2.5 uppercase whitespace-nowrap"
          >
            Request New Link
          </ActionButton>
        </div>

        <p className="font-body font-medium text-label-sm text-on-surface-variant text-center pt-1">
          Remember your password?{' '}
          <button
            type="button"
            onClick={onBackToLogin}
            className="font-bold text-on-surface hover:text-primary transition-colors duration-state-change"
          >
            Back to Login
          </button>
        </p>
      </div>
    );
  }

  if (verifyQuery.isPending) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-8">
        <span className="w-6 h-6 rounded-full border-2 border-primary/25 border-t-primary animate-spin" />
        <p className="font-body font-semibold text-label-sm text-on-surface-variant">
          Verifying your password reset link...
        </p>
      </div>
    );
  }

  return (
    <AuthFormShell
      onSubmit={handleSubmit(onSubmit)}
      gapClassName="gap-4"
      errorMessage={bannerError}
      submitLabel="Reset Password"
      pendingLabel="Updating..."
      isPending={resetMutation.isPending}
      footer={
        <div className="flex items-center justify-center gap-3 font-body text-label-sm pt-1">
          <button
            type="button"
            onClick={onRequestNewLink}
            className="font-bold text-on-surface-variant hover:text-primary transition-colors duration-state-change"
          >
            Request New Link
          </button>
          <span className="text-on-surface-variant/60" aria-hidden="true">
            &bull;
          </span>
          <button
            type="button"
            onClick={onBackToLogin}
            className="font-bold text-on-surface hover:text-primary transition-colors duration-state-change"
          >
            Back to Login
          </button>
        </div>
      }
    >
      <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-emerald-container text-on-emerald-container font-body font-bold text-label-sm">
        <MaterialIcon name="verified_user" className="text-[16px] shrink-0" />
        <span>Reset link verified &bull; Valid for 15 minutes</span>
      </div>

      <FormField
        label="New Password"
        hideLabel
        type="password"
        placeholder="New Password"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register('password')}
      />

      <FormField
        label="Confirm New Password"
        hideLabel
        type="password"
        placeholder="Confirm New Password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />
    </AuthFormShell>
  );
}
