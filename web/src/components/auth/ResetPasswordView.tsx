// [auth] Password reset form with React Hook Form + Zod field-wise validation and TanStack mutation

import { useAuthForm, useResetPasswordMutation } from '../../hooks';
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from '../../schemas';
import { ActionButton, FormField } from '../ui';
import { AuthFormHeader } from './AuthFormHeader';
import { FormAlert } from './FormAlert';

interface ResetPasswordViewProps {
  email: string;
  onBackToVerify: () => void;
  onPasswordUpdated: () => void;
}

/**
 * Replacement password form validating new password and matching confirmation per field.
 */
export function ResetPasswordView({
  email,
  onBackToVerify,
  onPasswordUpdated,
}: ResetPasswordViewProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useAuthForm<ResetPasswordFormValues>(resetPasswordSchema, {
    password: '',
    confirmPassword: '',
  });

  const resetMutation = useResetPasswordMutation();

  function onSubmit(values: ResetPasswordFormValues) {
    resetMutation.mutate(
      { ...values, email: email || 'you@example.com' },
      {
        onSuccess: (res) => {
          if (res.updated) onPasswordUpdated();
        },
      },
    );
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
      <AuthFormHeader
        title="New Password"
        subtitle="Set and confirm your replacement password"
      />

      {resetMutation.isError && (
        <FormAlert
          variant="error"
          message={resetMutation.error.message || 'Unable to update password.'}
        />
      )}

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

      <div className="flex justify-center pt-1">
        <ActionButton
          type="submit"
          variant="glow"
          size="md"
          disabled={resetMutation.isPending}
          className="px-9 2xl:px-11 py-2.5 2xl:py-3.5 uppercase whitespace-nowrap"
        >
          {resetMutation.isPending ? 'Updating...' : 'Reset Password'}
        </ActionButton>
      </div>

      <p className="font-body font-medium text-label-sm text-on-surface-variant text-center pt-1">
        Need another code?{' '}
        <button
          type="button"
          onClick={onBackToVerify}
          className="font-bold text-on-surface hover:text-primary transition-colors duration-state-change"
        >
          Back to Verify
        </button>
      </p>
    </form>
  );
}
