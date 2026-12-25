// [auth] Login form with React Hook Form + Zod field-wise validation and TanStack mutation

import { useAuthForm, useSignInMutation } from '../../hooks';
import { signInSchema, type SignInFormValues } from '../../schemas';
import { ActionButton, FormField } from '../ui';
import { AuthFormHeader } from './AuthFormHeader';
import { FormAlert } from './FormAlert';

interface SignInViewProps {
  email: string;
  onEmailChange: (next: string) => void;
  notice?: string | null;
  onForgotPassword: () => void;
  onSwitchToSignUp: () => void;
  onSuccess: (email: string) => void;
}

/**
 * Glassmorphism Login view with independent per-field Zod validation and mutation state.
 */
export function SignInView({
  email,
  onEmailChange,
  notice,
  onForgotPassword,
  onSwitchToSignUp,
  onSuccess,
}: SignInViewProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useAuthForm<SignInFormValues>(signInSchema, {
    email,
    password: '',
    rememberMe: true,
  });

  const signInMutation = useSignInMutation();

  function onSubmit(values: SignInFormValues) {
    signInMutation.mutate(values, {
      onSuccess: (res) => onSuccess(res.email),
    });
  }

  return (
    <form
      className="flex flex-col gap-3.5 sm:gap-4 2xl:gap-5"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <AuthFormHeader title="Login" subtitle="Sign in to your account" />

      {notice && <FormAlert variant="success" message={notice} />}
      {signInMutation.isError && (
        <FormAlert
          variant="error"
          message={signInMutation.error.message || 'Unable to sign in. Please try again.'}
        />
      )}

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

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 pt-0.5">
        <label className="inline-flex items-center gap-2 cursor-pointer select-none whitespace-nowrap">
          <input
            type="checkbox"
            {...register('rememberMe')}
            className="w-4 h-4 rounded border-outline text-primary focus:ring-primary/30 bg-surface/85"
          />
          <span className="font-body font-semibold text-label-sm text-on-surface-variant">
            Remember me
          </span>
        </label>

        <button
          type="button"
          onClick={onForgotPassword}
          className="font-body font-semibold text-label-sm text-on-surface hover:text-primary transition-colors duration-state-change whitespace-nowrap"
        >
          Forgot password?
        </button>
      </div>

      <div className="flex justify-center pt-1">
        <ActionButton
          type="submit"
          variant="glow"
          size="md"
          disabled={signInMutation.isPending}
          className="px-10 2xl:px-12 py-2.5 2xl:py-3.5 uppercase whitespace-nowrap"
        >
          {signInMutation.isPending ? 'Signing In...' : 'Sign In'}
        </ActionButton>
      </div>

      <p className="font-body font-medium text-label-sm text-on-surface-variant text-center pt-1">
        Don&apos;t have an account?{' '}
        <button
          type="button"
          onClick={onSwitchToSignUp}
          className="font-bold text-on-surface hover:text-primary transition-colors duration-state-change"
        >
          Sign Up
        </button>
      </p>
    </form>
  );
}
