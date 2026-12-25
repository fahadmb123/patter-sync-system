// [auth] Shared form shell unifying alerts, primary submit CTA, and footer navigation across auth forms

import type { FormEventHandler, ReactNode } from 'react';
import { ActionButton } from '../ui';
import { FormAlert } from './FormAlert';

interface FooterSwitchAction {
  prompt: string;
  actionLabel: string;
  onClick: () => void;
}

interface AuthFormShellProps {
  onSubmit: FormEventHandler<HTMLFormElement>;
  notice?: string | null;
  errorMessage?: string | null;
  submitLabel: string;
  pendingLabel: string;
  isPending: boolean;
  gapClassName?: string;
  submitWidthClassName?: string;
  footerAction?: FooterSwitchAction;
  footer?: ReactNode;
  children: ReactNode;
}

/**
 * Wraps form fields inside AuthLayout with standardized feedback alerts, submit button, and footer switch link.
 */
export function AuthFormShell({
  onSubmit,
  notice,
  errorMessage,
  submitLabel,
  pendingLabel,
  isPending,
  gapClassName = 'gap-3.5 sm:gap-4 2xl:gap-5',
  submitWidthClassName = 'px-10 sm:px-12 md:min-w-[190px] lg:min-w-[215px] xl:min-w-[240px] 2xl:min-w-[280px] min-[1920px]:min-w-[320px] 2xl:px-14',
  footerAction,
  footer,
  children,
}: AuthFormShellProps) {
  return (
    <form className={`flex flex-col ${gapClassName}`} onSubmit={onSubmit} noValidate>
      {notice && <FormAlert variant="success" message={notice} />}
      {errorMessage && <FormAlert variant="error" message={errorMessage} />}

      {children}

      <div className="flex justify-center pt-1">
        <ActionButton
          type="submit"
          variant="glow"
          size="md"
          disabled={isPending}
          className={`${submitWidthClassName} py-2.5 2xl:py-3.5 uppercase whitespace-nowrap`.trim()}
        >
          {isPending ? pendingLabel : submitLabel}
        </ActionButton>
      </div>

      {footerAction && (
        <p className="font-body font-medium text-label-sm text-on-surface-variant text-center pt-1">
          {footerAction.prompt}{' '}
          <button
            type="button"
            onClick={footerAction.onClick}
            className="font-bold text-on-surface hover:text-primary transition-colors duration-state-change"
          >
            {footerAction.actionLabel}
          </button>
        </p>
      )}

      {footer}
    </form>
  );
}
