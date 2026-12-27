import { useState } from 'react';
import { FormField } from '../../../shared/components/ui';
import { resolveApiFormError } from '../../../shared/lib';
import { useAuthForm, useSignUpMutation } from '../hooks';
import { signUpSchema, type SignUpFormValues } from '../schemas';
import { AuthFormShell } from './AuthFormShell';

interface SignUpFormProps {
  email: string;
  onEmailChange: (next: string) => void;
  onSwitchToSignIn: () => void;
  onSuccess: (email: string) => void;
}

const SIGN_UP_FIELDS: ReadonlySet<keyof SignUpFormValues> = new Set([
  'fullName',
  'email',
  'password',
  'confirmPassword',
]);

export function SignUpForm({
  email,
  onEmailChange,
  onSwitchToSignIn,
  onSuccess,
}: SignUpFormProps) {
  const [bannerError, setBannerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useAuthForm<SignUpFormValues>(signUpSchema, {
    fullName: '',
    email,
    password: '',
    confirmPassword: '',
  });

  const signUpMutation = useSignUpMutation();

  function onSubmit(values: SignUpFormValues) {
    setBannerError(null);
    signUpMutation.mutate(values, {
      onSuccess: (res) => onSuccess(res.email),
      onError: (err) => {
        setBannerError(
          resolveApiFormError(err, SIGN_UP_FIELDS, setError, 'Unable to create account.'),
        );
      },
    });
  }

  return (
    <AuthFormShell
      onSubmit={handleSubmit(onSubmit)}
      gapClassName="gap-3 sm:gap-3.5 2xl:gap-4"
      errorMessage={bannerError}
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
