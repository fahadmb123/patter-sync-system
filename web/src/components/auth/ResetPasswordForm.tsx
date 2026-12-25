// [auth] Replacement password form rendered inside AuthLayout

import { useAuthForm, useResetPasswordMutation } from '../../hooks';
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from '../../schemas';
import { FormField } from '../ui';
import { AuthFormShell } from './AuthFormShell';

interface ResetPasswordFormProps {
  email: string;
  onBackToVerify: () => void;
  onPasswordUpdated: () => void;
}

/**
 * Password replacement form validating new password and matching confirmation per field.
 */
export function ResetPasswordForm({
  email,
  onBackToVerify,
  onPasswordUpdated,
}: ResetPasswordFormProps) {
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
    <AuthFormShell
      onSubmit={handleSubmit(onSubmit)}
      gapClassName="gap-4"
      errorMessage={
        resetMutation.isError
          ? resetMutation.error.message || 'Unable to update password.'
          : null
      }
      submitLabel="Reset Password"
      pendingLabel="Updating..."
      isPending={resetMutation.isPending}
      footerAction={{
        prompt: 'Need another code?',
        actionLabel: 'Back to Verify',
        onClick: onBackToVerify,
      }}
    >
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
