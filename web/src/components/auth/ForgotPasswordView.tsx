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
        subtitle="Enter your registered email to receive a 6-digit verification code."
        backLabel="Back to Login"
        onBack={onBackToSignIn}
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
        <ActionButton type="submit" variant="glow" size="md" className="px-8 py-3 uppercase">
          Send Verification Code
        </ActionButton>
      </div>
    </form>
  );
}
