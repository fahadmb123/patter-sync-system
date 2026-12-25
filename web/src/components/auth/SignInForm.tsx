// [auth] Login form fields and RHF + Zod + TanStack mutation logic rendered inside AuthLayout

import { useAuthForm, useSignInMutation } from '../../hooks';
import { signInSchema, type SignInFormValues } from '../../schemas';
import { FormField } from '../ui';
import { AuthFormShell } from './AuthFormShell';

interface SignInFormProps {
  email: string;
  onEmailChange: (next: string) => void;
  notice?: string | null;
  onForgotPassword: () => void;
  onSwitchToSignUp: () => void;
  onSuccess: (email: string) => void;
}

/**
 * Login form handling per-field Zod validation and credential submission inside AuthLayout.
 */
export function SignInForm({
  email,
  onEmailChange,
  notice,
  onForgotPassword,
  onSwitchToSignUp,
  onSuccess,
}: SignInFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useAuthForm<SignInFormValues>(signInSchema, {
    email,
    password: '',
  });

  const signInMutation = useSignInMutation();

  function onSubmit(values: SignInFormValues) {
    signInMutation.mutate(values, {
      onSuccess: (res) => onSuccess(res.email),
    });
  }

  return (
    <AuthFormShell
      onSubmit={handleSubmit(onSubmit)}
      notice={notice}
      errorMessage={
        signInMutation.isError
          ? signInMutation.error.message || 'Unable to sign in. Please try again.'
          : null
      }
      submitLabel="Sign In"
      pendingLabel="Signing In..."
      isPending={signInMutation.isPending}
      footerAction={{
        prompt: "Don't have an account?",
        actionLabel: 'Sign Up',
        onClick: onSwitchToSignUp,
      }}
    >
      <FormField
        label="Username / Email"
        hideLabel
        type="email"
        icon="person"
        iconSide="right"
        placeholder="Username / Email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email', {
          onChange: (e) => onEmailChange(e.target.value),
        })}
      />

      <FormField
        label="Password"
        hideLabel
        type="password"
        placeholder="Password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />

      <div className="flex justify-end px-1 pt-0.5">
        <button
          type="button"
          onClick={onForgotPassword}
          className="font-body font-semibold text-label-sm text-on-surface hover:text-primary transition-colors duration-state-change whitespace-nowrap"
        >
          Forgot password?
        </button>
      </div>
    </AuthFormShell>
  );
}
