import { useEffect, useState } from 'react';
import { ActionButton, FormField, MaterialIcon } from '../../../shared/components/ui';
import { resolveApiFormError } from '../../../shared/lib';
import {
  useAuthForm,
  useResendCooldown,
  useResendVerificationMutation,
} from '../hooks';
import { verifyEmailSchema, type VerifyEmailFormValues } from '../schemas';
import { verifyEmailToken } from '../services';
import { AuthFormShell } from './AuthFormShell';
import { FormAlert } from './FormAlert';

interface VerifyEmailFormProps {
  email: string;
  token: string;
  onEmailChange: (next: string) => void;
  onBackToLogin: () => void;
  onVerified: (verifiedEmail: string) => void;
}

type TokenVerificationState =
  | { status: 'idle' }
  | { status: 'verifying' }
  | { status: 'verified'; email: string; message: string }
  | { status: 'error'; message: string };

const verificationRequestCache = new Map<
  string,
  Promise<{ email: string; verified: boolean; message: string }>
>();

function verifyEmailTokenOnce(token: string) {
  const existing = verificationRequestCache.get(token);
  if (existing) return existing;

  const request = verifyEmailToken(token).catch((error) => {
    verificationRequestCache.delete(token);
    throw error;
  });
  verificationRequestCache.set(token, request);
  return request;
}

const VERIFY_RESEND_FIELDS: ReadonlySet<keyof VerifyEmailFormValues> = new Set(['email']);

export function VerifyEmailForm({
  email,
  token,
  onEmailChange,
  onBackToLogin,
  onVerified,
}: VerifyEmailFormProps) {
  const cleanToken = token.trim();
  const [tokenState, setTokenState] = useState<TokenVerificationState>(() =>
    cleanToken ? { status: 'verifying' } : { status: 'idle' },
  );
  const [resentEmail, setResentEmail] = useState<string | null>(null);
  const [resendError, setResendError] = useState<string | null>(null);
  const { secondsLeft, canResend, restart } = useResendCooldown(email.trim() ? 30 : 0);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useAuthForm<VerifyEmailFormValues>(verifyEmailSchema, {
    email,
  });

  const resendMutation = useResendVerificationMutation();

  useEffect(() => {
    if (!cleanToken) {
      setTokenState({ status: 'idle' });
      return;
    }

    let active = true;
    setTokenState({ status: 'verifying' });

    void verifyEmailTokenOnce(cleanToken)
      .then((res) => {
        if (!active) return;
        if (res.verified) {
          if (res.email) onEmailChange(res.email);
          setTokenState({
            status: 'verified',
            email: res.email,
            message: res.message || 'Email verified successfully. You can now sign in.',
          });
          return;
        }
        setTokenState({
          status: 'error',
          message: 'Email verification link is invalid or has expired. Request a new link below.',
        });
      })
      .catch((error) => {
        if (!active) return;
        setTokenState({
          status: 'error',
          message:
            error instanceof Error
              ? error.message
              : 'Email verification link is invalid or has expired. Request a new link below.',
        });
      });

    return () => {
      active = false;
    };
  }, [cleanToken, onEmailChange]);

  function triggerResend(targetEmail: string) {
    if (!canResend || resendMutation.isPending) return;
    setResendError(null);
    resendMutation.mutate(
      { email: targetEmail },
      {
        onSuccess: (res) => {
          onEmailChange(res.email);
          setResentEmail(res.email);
          restart();
        },
        onError: (err) => {
          setResendError(
            resolveApiFormError(
              err,
              VERIFY_RESEND_FIELDS,
              setError,
              'Could not send verification email. Please try again.',
            ),
          );
        },
      },
    );
  }

  if (tokenState.status === 'verifying') {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-8">
        <span className="w-6 h-6 rounded-full border-2 border-primary/25 border-t-primary animate-spin" />
        <p className="font-body font-semibold text-label-sm text-on-surface-variant">
          Verifying your email address...
        </p>
      </div>
    );
  }

  if (tokenState.status === 'verified') {
    return (
      <div className="flex flex-col gap-4">
        <FormAlert variant="success" message={tokenState.message} />

        <div className="rounded-2xl glass-tier-3 px-4 py-3.5 flex items-start gap-3">
          <MaterialIcon name="verified" className="text-[20px] text-emerald shrink-0 mt-0.5" />
          <p className="font-body font-medium text-label-sm text-on-surface-variant leading-relaxed">
            Your email <strong className="text-on-surface">{tokenState.email}</strong> is now verified. Sign in to start syncing across PatterSync.
          </p>
        </div>

        <div className="flex justify-center pt-1">
          <ActionButton
            type="button"
            variant="glow"
            size="md"
            onClick={() => onVerified(tokenState.email)}
            className="px-10 py-2.5 uppercase whitespace-nowrap"
          >
            Continue to Login
          </ActionButton>
        </div>
      </div>
    );
  }

  const displayEmail = (resentEmail ?? email).trim();
  const showDirectStatus = tokenState.status === 'idle' && displayEmail.length > 0;

  if (showDirectStatus) {
    return (
      <div className="flex flex-col gap-4">
        <FormAlert
          variant="success"
          message={`Verification link sent to ${displayEmail}. Open your email and click Verify Email to activate your account.`}
        />

        {resendError && <FormAlert variant="error" message={resendError} />}

        <div className="rounded-2xl glass-tier-3 px-4 py-3.5 flex items-start gap-3">
          <MaterialIcon name="mark_email_read" className="text-[20px] text-primary shrink-0 mt-0.5" />
          <p className="font-body font-medium text-label-sm text-on-surface-variant leading-relaxed">
            {resentEmail
              ? 'A fresh verification email was sent. Check your spam folder if you do not see it within a minute.'
              : 'Verification links remain active for 24 hours. Check your spam folder if it does not arrive shortly.'}
          </p>
        </div>

        <div className="flex justify-center pt-1">
          <ActionButton
            type="button"
            variant="glow"
            size="md"
            onClick={onBackToLogin}
            className="px-10 py-2.5 uppercase whitespace-nowrap"
          >
            Back to Login
          </ActionButton>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 font-body text-label-sm pt-1">
          <button
            type="button"
            disabled={!canResend || resendMutation.isPending}
            onClick={() => triggerResend(displayEmail)}
            className="font-bold text-on-surface hover:text-primary disabled:text-on-surface-variant/60 tabular-nums transition-colors duration-state-change"
          >
            {resendMutation.isPending
              ? 'Sending...'
              : !canResend
                ? `Resend in ${secondsLeft}s`
                : 'Resend Link'}
          </button>
          <span className="text-on-surface-variant/60" aria-hidden="true">
            &bull;
          </span>
          <button
            type="button"
            onClick={() => {
              onEmailChange('');
              setResentEmail(null);
              setResendError(null);
            }}
            className="font-bold text-on-surface-variant hover:text-primary transition-colors duration-state-change"
          >
            Use Another Email
          </button>
        </div>
      </div>
    );
  }

  return (
    <AuthFormShell
      onSubmit={handleSubmit((values) => triggerResend(values.email))}
      gapClassName="gap-4"
      errorMessage={
        tokenState.status === 'error' ? resendError ?? tokenState.message : resendError
      }
      submitLabel={
        !canResend && resendMutation.isSuccess
          ? `Resend in ${secondsLeft}s`
          : 'Send Verification Link'
      }
      pendingLabel="Sending..."
      isPending={resendMutation.isPending}
      footer={
        <p className="font-body font-medium text-label-sm text-on-surface-variant text-center pt-1">
          Already verified?{' '}
          <button
            type="button"
            onClick={onBackToLogin}
            className="font-bold text-on-surface hover:text-primary transition-colors duration-state-change"
          >
            Back to Login
          </button>
        </p>
      }
    >
      <FormField
        label="Email Address"
        hideLabel
        type="email"
        icon="mail"
        iconSide="right"
        placeholder="Registered Email Address"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email', {
          onChange: (e) => onEmailChange(e.target.value),
        })}
      />
    </AuthFormShell>
  );
}
