import { useState } from 'react';
import { FormField } from '../../../shared/components/ui';
import { ApiRequestError, resolveApiFormError } from '../../../shared/lib';
import { useAuthForm, useResendVerificationMutation, useSignInMutation } from '../hooks';
import { signInSchema, type SignInFormValues } from '../schemas';
import { AuthFormShell } from './AuthFormShell';

interface SignInFormProps {
  email: string;
  onEmailChange: (next: string) => void;
  notice?: string | null;
  onForgotPassword: () => void;
  onSwitchToSignUp: () => void;
  onNeedsVerification: (email: string) => void;
  onSuccess: (email: string) => void;
}

const SIGN_IN_FIELDS: ReadonlySet<keyof SignInFormValues> = new Set(['email', 'password']);

export function SignInForm({
  email,
  onEmailChange,
  notice,
  onForgotPassword,
  onSwitchToSignUp,
  onNeedsVerification,
  onSuccess,
}: SignInFormProps) {
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [needsVerificationEmail, setNeedsVerificationEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useAuthForm<SignInFormValues>(signInSchema, {
    email,
    password: '',
  });

  const signInMutation = useSignInMutation();
  const resendMutation = useResendVerificationMutation();

  function onSubmit(values: SignInFormValues) {
    setBannerError(null);
    setNeedsVerificationEmail(null);
    signInMutation.mutate(values, {
      onSuccess: (res) => onSuccess(res.email),
      onError: (err) => {
        if (err instanceof ApiRequestError && err.code === 'AUTH_EMAIL_NOT_VERIFIED') {
          setNeedsVerificationEmail(values.email.trim());
        }
        setBannerError(
          resolveApiFormError(
            err,
            SIGN_IN_FIELDS,
            setError,
            'Unable to sign in. Please try again.',
          ),
        );
      },
    });
  }

  function handleResendForUnverified() {
    const targetEmail = needsVerificationEmail?.trim();
    if (!targetEmail || resendMutation.isPending) return;
    resendMutation.mutate(
      { email: targetEmail },
      {
        onSuccess: (res) => {
          onNeedsVerification(res.email);
        },
        onError: (err) => {
          setBannerError(
            err instanceof Error
              ? err.message
              : 'Could not send verification email right now.',
          );
        },
      },
    );
  }

  return (
    <AuthFormShell
      onSubmit={handleSubmit(onSubmit)}
      notice={notice}
      errorMessage={bannerError}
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
          onChange: (e) => {
            setNeedsVerificationEmail(null);
            onEmailChange(e.target.value);
          },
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

      <div className="flex items-center justify-between gap-2 px-1 pt-0.5">
        {needsVerificationEmail ? (
          <button
            type="button"
            disabled={resendMutation.isPending}
            onClick={handleResendForUnverified}
            className="font-body font-bold text-label-sm text-primary hover:underline disabled:opacity-60 transition-colors duration-state-change whitespace-nowrap"
          >
            {resendMutation.isPending ? 'Sending link...' : 'Resend verification email'}
          </button>
        ) : (
          <span />
        )}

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
