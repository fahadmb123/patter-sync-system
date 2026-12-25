// [auth] Sign-in form view reusing FormField and ActionButton

import { useState, type FormEvent } from 'react';
import { ActionButton, FormField, MaterialIcon } from '../ui';
import { isValidEmail } from './authTypes';

interface SignInViewProps {
  email: string;
  onEmailChange: (next: string) => void;
  notice?: string | null;
  onForgotPassword: () => void;
  onSwitchToSignUp: () => void;
  onSuccess: (email: string) => void;
}

/**
 * Credential login view with forgot-password navigation and inline validation.
 */
export function SignInView({
  email,
  onEmailChange,
  notice,
  onForgotPassword,
  onSwitchToSignUp,
  onSuccess,
}: SignInViewProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError(null);
    onSuccess(email.trim());
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-container text-on-emerald-container font-body font-bold text-label-sm"
        >
          <MaterialIcon name="check_circle" className="text-[16px] shrink-0" />
          <span>{notice}</span>
        </div>
      )}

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
        placeholder="••••••••"
        autoComplete="current-password"
        labelAction={
          <button
            type="button"
            onClick={onForgotPassword}
            className="font-body font-bold text-label-sm text-primary hover:text-primary-hover transition-colors duration-state-change"
          >
            Forgot password?
          </button>
        }
        error={error}
      />

      <ActionButton type="submit" variant="primary" size="lg" className="w-full mt-1">
        Sign In
      </ActionButton>

      <p className="font-body font-medium text-label-sm text-on-surface-variant text-center pt-1">
        New to PatterSync?{' '}
        <button
          type="button"
          onClick={onSwitchToSignUp}
          className="font-bold text-primary hover:underline"
        >
          Create an account
        </button>
      </p>
    </form>
  );
}
