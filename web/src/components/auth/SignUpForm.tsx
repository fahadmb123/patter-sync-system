// [auth] Sign Up form fields and RHF + Zod + TanStack mutation logic rendered inside AuthLayout

import { useAuthForm, useSignUpMutation } from '../../hooks';
import { signUpSchema, type SignUpFormValues } from '../../schemas';
import { FormField } from '../ui';
import { AuthFormShell } from './AuthFormShell';

interface SignUpFormProps {
  email: string;
  onEmailChange: (next: string) => void;
  onSwitchToSignIn: () => void;
  onSuccess: (email: string) => void;
}

/**
 * Registration form validating fullName, email, password, and confirmPassword per field.
 */
export function SignUpForm({
  email,
  onEmailChange,
  onSwitchToSignIn,
  onSuccess,
}: SignUpFormProps) {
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
    <AuthFormShell
      onSubmit={handleSubmit(onSubmit)}
      gapClassName="gap-3 sm:gap-3.5 2xl:gap-4"
      errorMessage={
        signUpMutation.isError
          ? signUpMutation.error.message || 'Unable to create account.'
          : null
      }
      submitLabel="Sign Up"
      pendingLabel="Creating..."
      isPending={signUpMutation.isPending}
      footerAction={{
        prompt: 'Already have an account?',
        actionLabel: 'Login',
        onClick: onSwitchToSignIn,
      }}
    >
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
    </AuthFormShell>
  );
}
