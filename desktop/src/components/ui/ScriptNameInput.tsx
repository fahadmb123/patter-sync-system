import { memo } from 'react';
import { MaterialIcon } from './Icons';

interface ScriptNameInputProps {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  compact?: boolean;
}

export const ScriptNameInput = memo(function ScriptNameInput({
  value,
  onChange,
  placeholder = 'Name this script (optional)...',
  ariaLabel = 'Script name',
  className = '',
  compact = false,
}: ScriptNameInputProps) {
  return (
    <div className={`relative flex items-center ${className}`.trim()}>
      <MaterialIcon
        name="edit_note"
        className="text-[18px] text-on-surface-variant absolute left-3.5 pointer-events-none"
      />
      <input
        type="text"
        maxLength={120}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={ariaLabel}
        placeholder={placeholder}
        className={`w-full pl-9 ${value ? 'pr-8' : 'pr-3.5'} ${
          compact ? 'py-1.5 text-label-sm' : 'py-2 text-body-md'
        } rounded-full glass-tier-3 font-body text-on-surface placeholder:text-on-surface-variant/75 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-state-change`}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear script name"
          className="absolute right-2 inline-flex items-center justify-center w-6 h-6 rounded-full text-on-surface-variant hover:text-primary"
        >
          <MaterialIcon name="close" className="text-[14px]" />
        </button>
      )}
    </div>
  );
});
