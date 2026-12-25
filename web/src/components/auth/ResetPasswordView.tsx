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
        title="New Password"
        subtitle="Your email is verified. Choose and confirm your new password."
        backLabel="Back"
        onBack={onBackToVerify}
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
          Update Password
        </ActionButton>
      </div>
    </form>
  );
}
