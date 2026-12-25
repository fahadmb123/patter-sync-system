// [auth] Account registration view reusing FormField and ActionButton

import { useState, type FormEvent } from 'react';
import { ActionButton, FormField } from '../ui';
import { isValidEmail } from './authTypes';

interface SignUpViewProps {
  email: string;
  onEmailChange: (next: string) => void;
  onSwitchToSignIn: () => void;
  onSuccess: (email: string) => void;
}

/**
 * New user sign-up view with password confirmation validation.
 */
export function SignUpView({
  email,
  onEmailChange,
  onSwitchToSignIn,
  onSuccess,
}: SignUpViewProps) {
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setError(null);
    onSuccess(email.trim());
  }

  return (
    <form className="flex flex-col gap-3.5" onSubmit={handleSubmit} noValidate>
      <FormField
        label="Full Name"
        icon="person"
        value={fullName}
        onChange={(next) => {
          setFullName(next);
          if (error) setError(null);
        }}
        placeholder="Fahad MB"
        autoComplete="name"
      />

      <FormField
        label="Email"
        type="email"
        icon="mail"
        value={email}
        onChange={(next) => {
          onEmailChange(next);
          if (error) setError(null);
        }}
        placeholder="you@example.com"
        autoComplete="email"
      />

      <FormField
        label="Password"
        type="password"
        icon="lock"
        value={password}
        onChange={(next) => {
          setPassword(next);
          if (error) setError(null);
        }}
        placeholder="Minimum 6 characters"
        autoComplete="new-password"
      />

      <FormField
        label="Confirm Password"
        type="password"
        icon="verified_user"
        value={confirmPassword}
        onChange={(next) => {
          setConfirmPassword(next);
          if (error) setError(null);
        }}
        placeholder="Re-enter password"
        autoComplete="new-password"
        error={error}
      />

      <ActionButton type="submit" variant="primary" size="lg" className="w-full mt-1">
        Create Account
      </ActionButton>

      <p className="font-body font-medium text-label-sm text-on-surface-variant text-center pt-1">
        Already have an account?{' '}
        <button
          type="button"
          onClick={onSwitchToSignIn}
          className="font-bold text-primary hover:underline"
        >
          Sign in
        </button>
      </p>
    </form>
  );
}
