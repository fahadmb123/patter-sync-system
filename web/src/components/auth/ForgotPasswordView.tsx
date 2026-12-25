// [auth] Centered frosted-pill Forgot Password view matching Login card geometry

import { useState, type FormEvent } from 'react';
import { ActionButton, FormField } from '../ui';
import { AuthFormHeader } from './AuthFormHeader';
import { isValidEmail } from './authTypes';

interface ForgotPasswordViewProps {
  email: string;
  onEmailChange: (next: string) => void;
  onBackToSignIn: () => void;
  onCodeSent: () => void;
}

/**
 * Password recovery request view sharing the exact centered pill layout as Login.
 */
export function ForgotPasswordView({
  email,
  onEmailChange,
  onBackToSignIn,
  onCodeSent,
}: ForgotPasswordViewProps) {
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Enter the email address associated with your account.');
      return;
    }
    setError(null);
    onCodeSent();
  }

  return (
    <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
      <AuthFormHeader
        title="Forgot Password"
        subtitle="Enter your registered email to receive a 6-digit verification code"
      />

      <FormField
        label="Account Email"
        hideLabel
        type="email"
        icon="mail"
        iconSide="right"
        value={email}
        onChange={(next) => {
          onEmailChange(next);
          if (error) setError(null);
        }}
        placeholder="Registered Email Address"
        autoComplete="email"
        error={error}
      />

      <div className="flex justify-center pt-1">
        <ActionButton type="submit" variant="glow" size="md" className="px-9 py-3 uppercase">
          Send Code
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
