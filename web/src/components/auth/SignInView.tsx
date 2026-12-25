// [auth] Centered frosted-pill Login view reusing AuthFormHeader

import { useState, type FormEvent } from 'react';
import { ActionButton, FormField, MaterialIcon } from '../ui';
import { AuthFormHeader } from './AuthFormHeader';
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
 * Glassmorphism Login view with Remember me checkbox and Forgot password trigger.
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
  const [rememberMe, setRememberMe] = useState(true);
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
    <form className="flex flex-col gap-3.5 sm:gap-4 2xl:gap-5" onSubmit={handleSubmit} noValidate>
      <AuthFormHeader title="Login" subtitle="Sign in to your account" />

      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-emerald-container text-on-emerald-container font-body font-bold text-label-sm"
        >
          <MaterialIcon name="check_circle" className="text-[16px] shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <FormField
        label="Username / Email"
        hideLabel
        type="email"
        icon="person"
        iconSide="right"
        value={email}
        onChange={(next) => {
          onEmailChange(next);
          if (error) setError(null);
        }}
        placeholder="Username / Email"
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
        placeholder="Password"
        autoComplete="current-password"
        error={error}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 pt-0.5">
        <label className="inline-flex items-center gap-2 cursor-pointer select-none whitespace-nowrap">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="w-4 h-4 rounded border-outline text-primary focus:ring-primary/30 bg-surface/85"
          />
          <span className="font-body font-semibold text-label-sm text-on-surface-variant">
            Remember me
          </span>
        </label>

        <button
          type="button"
          onClick={onForgotPassword}
          className="font-body font-semibold text-label-sm text-on-surface hover:text-primary transition-colors duration-state-change whitespace-nowrap"
        >
          Forgot password?
        </button>
      </div>

      <div className="flex justify-center pt-1">
        <ActionButton
          type="submit"
          variant="glow"
          size="md"
          className="px-10 2xl:px-12 py-2.5 2xl:py-3.5 uppercase whitespace-nowrap"
        >
          Sign In
        </ActionButton>
      </div>

      <p className="font-body font-medium text-label-sm text-on-surface-variant text-center pt-1">
        Don&apos;t have an account?{' '}
        <button
          type="button"
          onClick={onSwitchToSignUp}
          className="font-bold text-on-surface hover:text-primary transition-colors duration-state-change"
        >
          Sign Up
        </button>
      </p>
    </form>
  );
}
