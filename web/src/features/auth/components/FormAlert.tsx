import { MaterialIcon } from '../../../shared/components/ui';

interface FormAlertProps {
  variant?: 'success' | 'error';
  message: string;
}

export function FormAlert({ variant = 'success', message }: FormAlertProps) {
  const toneClass =
    variant === 'success'
      ? 'bg-emerald-container text-on-emerald-container'
      : 'bg-error-container text-on-error-container';

  const iconName = variant === 'success' ? 'check_circle' : 'error';

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex items-center gap-2 px-3.5 py-2.5 rounded-2xl font-body font-bold text-label-sm ${toneClass}`}
    >
      <MaterialIcon name={iconName} className="text-[16px] shrink-0" />
      <span>{message}</span>
    </div>
  );
}
