// [auth] Final password reset step after successful forgot-password email verification

import { useState, type FormEvent } from 'react';
import { ActionButton, FormField } from '../ui';
import { AuthStepHeader } from './AuthStepHeader';

interface ResetPasswordViewProps {
  onBackToVerify: () => void;
  onPasswordUpdated: () => void;
}

/**
 * Step 3 of password recovery: sets and confirms the replacement password.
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
      <AuthStepHeader
        step={3}
        title="Set New Password"
        subtitle="Your email is verified. Enter and confirm your new PatterSync password."
        backLabel="Back to verification"
        onBack={onBackToVerify}
      />

      <FormField
        label="New Password"
        type="password"
        icon="lock_reset"
        value={newPassword}
        onChange={(next) => {
          setNewPassword(next);
          if (error) setError(null);
        }}
        placeholder="Minimum 6 characters"
        autoComplete="new-password"
      />

      <FormField
        label="Confirm New Password"
        type="password"
        icon="verified_user"
        value={confirmPassword}
        onChange={(next) => {
          setConfirmPassword(next);
          if (error) setError(null);
        }}
        placeholder="Re-enter new password"
        autoComplete="new-password"
        error={error}
      />

      <ActionButton type="submit" variant="primary" size="lg" className="w-full mt-1">
        Update Password
      </ActionButton>
    </form>
  );
}
