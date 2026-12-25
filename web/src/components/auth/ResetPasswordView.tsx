// [auth] Centered frosted-pill Reset Password view after forgot-password email verification

import { useState, type FormEvent } from 'react';
import { ActionButton, FormField } from '../ui';
import { AuthFormHeader } from './AuthFormHeader';

interface ResetPasswordViewProps {
  onBackToVerify: () => void;
  onPasswordUpdated: () => void;
}

/**
 * Replacement password form sharing the centered rounded-pill Login layout.
 */
export function ResetPasswordView({
  onBackToVerify,
  onPasswordUpdated,
}: ResetPasswordViewProps) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setError(null);
    onPasswordUpdated();
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
      <AuthFormHeader
        title="New Password"
        subtitle="Set and confirm your replacement password"
      />

      <FormField
        label="New Password"
        hideLabel
        type="password"
        value={newPassword}
        onChange={(next) => {
          setNewPassword(next);
          if (error) setError(null);
        }}
        placeholder="New Password"
        autoComplete="new-password"
      />

      <FormField
        label="Confirm New Password"
        hideLabel
        type="password"
        value={confirmPassword}
        onChange={(next) => {
          setConfirmPassword(next);
          if (error) setError(null);
        }}
        placeholder="Confirm New Password"
        autoComplete="new-password"
        error={error}
      />

      <div className="flex justify-center pt-1">
        <ActionButton type="submit" variant="glow" size="md" className="px-9 py-3 uppercase">
          Reset Password
        </ActionButton>
      </div>

      <p className="font-body font-medium text-label-sm text-on-surface-variant text-center pt-1">
        Need another code?{' '}
        <button
          type="button"
          onClick={onBackToVerify}
          className="font-bold text-on-surface hover:text-primary transition-colors duration-state-change"
        >
          Back to Verify
        </button>
      </p>
    </form>
  );
}
