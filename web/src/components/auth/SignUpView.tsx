// [auth] Sign Up form with React Hook Form + Zod field-wise validation and TanStack mutation

import { useAuthForm, useSignUpMutation } from '../../hooks';
import { signUpSchema, type SignUpFormValues } from '../../schemas';
import { ActionButton, FormField } from '../ui';
import { AuthFormHeader } from './AuthFormHeader';
import { FormAlert } from './FormAlert';

interface SignUpViewProps {
  email: string;
  onEmailChange: (next: string) => void;
  onSwitchToSignIn: () => void;
  onSuccess: (email: string) => void;
}

/**
 * Glassmorphism Sign Up view validating fullName, email, password, and confirmPassword per field.
 */
export function SignUpView({
  email,
  onEmailChange,
  onSwitchToSignIn,
  onSuccess,
}: SignUpViewProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useAuthForm<SignUpFormValues>(signUpSchema, {
    fullName: '',
    email,
    password: '',
    confirmPassword: '',
  });

  const signUpMutation = useSignUpMutation();

  function onSubmit(values: SignUpFormValues) {
    signUpMutation.mutate(values, {
      onSuccess: (res) => onSuccess(res.email),
    });
  }

  return (
    <form
      className="flex flex-col gap-3 sm:gap-3.5 2xl:gap-4"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <AuthFormHeader title="Sign Up" subtitle="Create your PatterSync account" />

      {signUpMutation.isError && (
        <FormAlert
          variant="error"
          message={signUpMutation.error.message || 'Unable to create account.'}
        />
      )}

      <FormField
        label="Full Name"
        hideLabel
        icon="person"
        iconSide="right"
        placeholder="Full Name"
        autoComplete="name"
        error={errors.fullName?.message}
        {...register('fullName')}
      />

      <FormField
        label="Email Address"
        hideLabel
        type="email"
        icon="mail"
        iconSide="right"
        placeholder="Email Address"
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
        placeholder="Password (min. 6 characters)"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register('password')}
      />

      <FormField
        label="Confirm Password"
        hideLabel
        type="password"
        placeholder="Confirm Password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />

      <div className="flex justify-center pt-1">
        <ActionButton
          type="submit"
          variant="glow"
          size="md"
          disabled={signUpMutation.isPending}
          className="px-10 2xl:px-12 py-2.5 2xl:py-3.5 uppercase whitespace-nowrap"
        >
          {signUpMutation.isPending ? 'Creating...' : 'Sign Up'}
        </ActionButton>
      </div>

      <p className="font-body font-medium text-label-sm text-on-surface-variant text-center pt-1">
        Already have an account?{' '}
        <button
          type="button"
          onClick={onSwitchToSignIn}
          className="font-bold text-on-surface hover:text-primary transition-colors duration-state-change"
        >
          Login
        </button>
      </p>
    </form>
  );
}
