// [auth] Forgot Password form with React Hook Form + Zod validation and TanStack mutation

import { useAuthForm, useForgotPasswordMutation } from '../../hooks';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '../../schemas';
import { ActionButton, FormField } from '../ui';
import { AuthFormHeader } from './AuthFormHeader';
import { FormAlert } from './FormAlert';

interface ForgotPasswordViewProps {
  email: string;
  onEmailChange: (next: string) => void;
  onBackToSignIn: () => void;
  onCodeSent: () => void;
}

/**
 * Password recovery request view sending a verification code to a validated email address.
 */
export function ForgotPasswordView({
  email,
  onEmailChange,
  onBackToSignIn,
  onCodeSent,
}: ForgotPasswordViewProps) {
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
    <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
      <AuthFormHeader
        title="Forgot Password"
        subtitle="Enter your registered email to receive a 6-digit verification code"
      />

      {forgotPasswordMutation.isError && (
        <FormAlert
          variant="error"
          message={forgotPasswordMutation.error.message || 'Could not send verification code.'}
        />
      )}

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

      <div className="flex justify-center pt-1">
        <ActionButton
          type="submit"
          variant="glow"
          size="md"
          disabled={forgotPasswordMutation.isPending}
          className="px-9 2xl:px-11 py-2.5 2xl:py-3.5 uppercase whitespace-nowrap"
        >
          {forgotPasswordMutation.isPending ? 'Sending Code...' : 'Send Code'}
        </ActionButton>
      </div>

      <p className="font-body font-medium text-label-sm text-on-surface-variant text-center pt-1">
        Remember your password?{' '}
        <button
          type="button"
          onClick={onBackToSignIn}
          className="font-bold text-on-surface hover:text-primary transition-colors duration-state-change"
        >
          Back to Login
        </button>
      </p>
    </form>
  );
}
