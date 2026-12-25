// [auth] Centered frosted-pill Sign Up view matching Login card geometry

import { useState, type FormEvent } from 'react';
import { ActionButton, FormField } from '../ui';
import { AuthFormHeader } from './AuthFormHeader';
import { isValidEmail } from './authTypes';

interface SignUpViewProps {
  email: string;
  onEmailChange: (next: string) => void;
  onSwitchToSignIn: () => void;
  onSuccess: (email: string) => void;
}

/**
 * Glassmorphism Sign Up view matching the centered rounded-pill Login layout.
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
      <AuthFormHeader title="Sign Up" subtitle="Create your PatterSync account" />

      <FormField
        label="Full Name"
        hideLabel
        icon="person"
        iconSide="right"
        value={fullName}
        onChange={(next) => {
          setFullName(next);
          if (error) setError(null);
        }}
        placeholder="Full Name"
        autoComplete="name"
      />

      <FormField
        label="Email Address"
        hideLabel
        type="email"
        icon="mail"
        iconSide="right"
        value={email}
        onChange={(next) => {
          onEmailChange(next);
          if (error) setError(null);
        }}
        placeholder="Email Address"
        autoComplete="email"
      />

      <FormField
        label="Password"
        hideLabel
        type="password"
        value={password}
        onChange={(next) => {
          setPassword(next);
          if (error) setError(null);
        }}
        placeholder="Password (min. 6 characters)"
        autoComplete="new-password"
      />

      <FormField
        label="Confirm Password"
        hideLabel
        type="password"
        value={confirmPassword}
        onChange={(next) => {
          setConfirmPassword(next);
          if (error) setError(null);
        }}
        placeholder="Confirm Password"
        autoComplete="new-password"
        error={error}
      />

      <div className="flex justify-center pt-1">
        <ActionButton type="submit" variant="glow" size="md" className="px-10 py-3 uppercase">
          Sign Up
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
