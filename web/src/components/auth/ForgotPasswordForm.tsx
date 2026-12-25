// [auth] Forgot Password request form rendered inside AuthLayout

import { useAuthForm, useForgotPasswordMutation } from '../../hooks';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '../../schemas';
import { FormField } from '../ui';
import { AuthFormShell } from './AuthFormShell';

interface ForgotPasswordFormProps {
  email: string;
  onEmailChange: (next: string) => void;
  onBackToSignIn: () => void;
  onCodeSent: () => void;
}

/**
 * Recovery email request form sending a 6-digit verification code via TanStack Query.
 */
export function ForgotPasswordForm({
  email,
  onEmailChange,
  onBackToSignIn,
  onCodeSent,
}: ForgotPasswordFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useAuthForm<ForgotPasswordFormValues>(forgotPasswordSchema, {
    email,
  });

  const forgotPasswordMutation = useForgotPasswordMutation();

  function onSubmit(values: ForgotPasswordFormValues) {
    forgotPasswordMutation.mutate(values, {
      onSuccess: (res) => {
        onEmailChange(res.email);
        onCodeSent();
      },
    });
  }

  return (
    <AuthFormShell
      onSubmit={handleSubmit(onSubmit)}
      gapClassName="gap-5"
      errorMessage={
        forgotPasswordMutation.isError
          ? forgotPasswordMutation.error.message || 'Could not send verification code.'
          : null
      }
      submitLabel="Send Code"
      pendingLabel="Sending Code..."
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
