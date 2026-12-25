// [auth] Forgot-password email request step transitioning into email verification

import { useState, type FormEvent } from 'react';
import { ActionButton, FormField } from '../ui';
import { AuthStepHeader } from './AuthStepHeader';
import { isValidEmail } from './authTypes';

interface ForgotPasswordViewProps {
  email: string;
  onEmailChange: (next: string) => void;
  onBackToSignIn: () => void;
  onCodeSent: () => void;
}

/**
 * Step 1 of password recovery: collects the account email and dispatches a verification OTP.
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
      <AuthStepHeader
        step={1}
        title="Forgot Password"
        subtitle="Enter your registered email address to receive a 6-digit verification code."
        backLabel="Back to Sign In"
        onBack={onBackToSignIn}
      />

      <FormField
        label="Account Email"
        type="email"
        icon="mail"
        value={email}
        onChange={(next) => {
          onEmailChange(next);
          if (error) setError(null);
        }}
        placeholder="you@example.com"
        autoComplete="email"
        error={error}
      />

      <ActionButton type="submit" variant="primary" size="lg" className="w-full">
        Send Verification Code
      </ActionButton>
    </form>
  );
}
