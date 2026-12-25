// [auth] Centered frosted-pill registration view matching overlapping glassmorphism style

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
 * Clean glassmorphism Sign Up form matching the overlapping rounded-pill login design.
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
      <div className="flex flex-col items-center text-center gap-1 pb-1">
        <h3 className="font-headline font-black text-headline-lg text-on-surface tracking-[-0.025em]">
          Sign Up
        </h3>
        <p className="font-body font-medium text-label-sm text-on-surface-variant">
          Create your PatterSync account
        </p>
      </div>

      <FormField
        label="Full Name"
        hideLabel
        icon="badge"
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
          Create Account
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
