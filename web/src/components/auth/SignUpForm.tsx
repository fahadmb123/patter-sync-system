// [auth] Sign Up form fields with RHF + Zod validation and live server API integration

import { useState } from 'react';
import { useAuthForm, useSignUpMutation } from '../../hooks';
import { ApiRequestError } from '../../lib/apiClient';
import { signUpSchema, type SignUpFormValues } from '../../schemas';
import { FormField } from '../ui';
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

function isSignUpField(key: string): key is keyof SignUpFormValues {
  return SIGN_UP_FIELDS.has(key as keyof SignUpFormValues);
}

/**
 * Registration form validating fields client-side and submitting to POST /api/auth/signup.
 */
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

  function applyServerError(error: unknown) {
    if (!(error instanceof ApiRequestError)) {
      setBannerError(error instanceof Error ? error.message : 'Unable to create account.');
      return;
    }

    let mappedToField = false;

    if (error.fieldErrors) {
      for (const [field, messages] of Object.entries(error.fieldErrors)) {
        if (isSignUpField(field) && messages.length > 0) {
          setError(field, { type: 'server', message: messages[0] });
          mappedToField = true;
        }
      }
    }

    const detailField = error.details?.field;
    if (typeof detailField === 'string' && isSignUpField(detailField)) {
      setError(detailField, { type: 'server', message: error.message });
      mappedToField = true;
    }

    setBannerError(mappedToField ? null : error.message);
  }

  function onSubmit(values: SignUpFormValues) {
    setBannerError(null);
    signUpMutation.mutate(values, {
      onSuccess: (res) => onSuccess(res.email),
      onError: applyServerError,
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
